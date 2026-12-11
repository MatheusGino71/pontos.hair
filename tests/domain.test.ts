import test from 'node:test';
import assert from 'node:assert/strict';
import { addPurchase, demoMemberId, makeInitialState, placesLeft, registerMember, requestRedemption, transitionRedemption, wallet } from '../src/domain.ts';

const reward = { id: 'hair-trendy', points: 2400, capacity: 3 };
test('requests reserve balance and a place; rejection releases both', () => {
  const pending = requestRedemption(makeInitialState(), demoMemberId, reward, 'r1', '2026-12-02');
  assert.equal(wallet(pending, demoMemberId).available, 2400);
  assert.equal(wallet(pending, demoMemberId).reserved, 2400);
  assert.equal(placesLeft(pending, reward.id, 3), 2);
  const rejected = transitionRedemption(pending, 'r1', 'rejected');
  assert.equal(wallet(rejected, demoMemberId).available, 4800);
  assert.equal(placesLeft(rejected, reward.id, 3), 3);
});
test('approval spends the reservation once, without a second deduction', () => {
  const pending = requestRedemption(makeInitialState(), demoMemberId, reward, 'r1', '2026-12-02');
  const approved = transitionRedemption(pending, 'r1', 'approved');
  assert.deepEqual(wallet(approved, demoMemberId), { earned: 4800, available: 2400, reserved: 0, used: 2400 });
  assert.throws(() => transitionRedemption(approved, 'r1', 'approved'), /transition/);
  assert.throws(() => requestRedemption(approved, demoMemberId, reward, 'r2', '2026-12-02'), /duplicate/);
});
test('no overspending, undefined costs or oversubscription', () => {
  const state = makeInitialState();
  assert.throws(() => requestRedemption(state, demoMemberId, { ...reward, points: 5000 }, 'r', ''), /balance/);
  assert.throws(() => requestRedemption(state, demoMemberId, { id: 'draft' }, 'r', ''), /unavailable/);
  state.redemptions = [1, 2, 3].map(i => ({ id: String(i), memberId: 'other', rewardId: reward.id, cost: 2400, status: 'pending', date: '' }));
  assert.throws(() => requestRedemption(state, demoMemberId, reward, 'r', ''), /capacity/);
});
test('manual purchase credits explicit points; duplicate references and invalid numbers are rejected', () => {
  const purchase = { id: 'p', memberId: demoMemberId, reference: 'INV-01', amount: 100, currency: 'PLN', points: 25, date: '' };
  const state = addPurchase(makeInitialState(), purchase);
  assert.equal(wallet(state, demoMemberId).available, 4825);
  assert.throws(() => addPurchase(state, { ...purchase, reference: ' inv-01 ' }), /reference/);
  for (const points of [-1, 0, 0.5, NaN, Infinity]) assert.throws(() => addPurchase(state, { ...purchase, points }), /purchase/);
});
test('mentoring rewards reserve 10,000 points without inventing a place limit', () => {
  const mentoring = { id: 'yulia', points: 10000 };
  assert.throws(() => requestRedemption(makeInitialState(), demoMemberId, mentoring, 'r', ''), /balance/);
  const funded = addPurchase(makeInitialState(), { id: 'mentoring-credit', memberId: demoMemberId, reference: 'MENTORING', amount: 0, currency: 'EUR', points: 15200, date: '' });
  const pending = requestRedemption(funded, demoMemberId, mentoring, 'yulia-request', '2026-12-11');
  assert.equal(wallet(pending, demoMemberId).reserved, 10000);
  assert.equal(wallet(pending, demoMemberId).available, 10000);
  assert.throws(() => requestRedemption(pending, demoMemberId, mentoring, 'duplicate', ''), /duplicate/);
  const both = requestRedemption(pending, demoMemberId, { id: 'jose', points: 10000 }, 'jose-request', '2026-12-11');
  assert.equal(wallet(both, demoMemberId).available, 0);
  const approved = transitionRedemption(both, 'jose-request', 'approved');
  const cancelled = transitionRedemption(approved, 'yulia-request', 'cancelled');
  assert.deepEqual(wallet(cancelled, demoMemberId), { earned: 20000, reserved: 0, used: 10000, available: 10000 });
  assert.throws(() => requestRedemption(funded, demoMemberId, { ...mentoring, capacity: 0 }, 'closed', ''), /unavailable/);
});
test('new individual accounts have zero points; email duplicates are case insensitive', () => {
  const member = { id: 'new', name: 'New Member', email: 'hello@example.com', salon: 'Salon', country: 'Poland', city: 'Warsaw' };
  const state = registerMember(makeInitialState(), member);
  assert.equal(wallet(state, member.id).available, 0);
  assert.equal(state.sessionId, member.id);
  assert.throws(() => registerMember(state, { ...member, email: 'HELLO@example.com' }), /email/);
});
