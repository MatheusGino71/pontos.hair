export interface Member { id: string; name: string; email: string; salon: string; country: string; city: string; }
export interface Purchase { id: string; memberId: string; reference: string; amount: number; currency: string; points: number; date: string; }
export type RedemptionStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export interface Redemption { id: string; memberId: string; rewardId: string; cost: number; status: RedemptionStatus; date: string; }
export interface ClubState { version: 1; members: Member[]; purchases: Purchase[]; redemptions: Redemption[]; sessionId: string | null; saved: Record<string, string[]>; }
export const demoMemberId = 'demo-member';
export const makeInitialState = (): ClubState => ({
  version: 1,
  members: [{ id: demoMemberId, name: 'Alex Morgan', email: 'alex@example.com', salon: 'Studio Alex', country: 'Poland', city: 'Warsaw' }],
  purchases: [
    { id: 'demo-p1', memberId: demoMemberId, reference: 'DEMO-001', amount: 0, currency: 'EUR', points: 3000, date: '2026-11-10T10:00:00Z' },
    { id: 'demo-p2', memberId: demoMemberId, reference: 'DEMO-002', amount: 0, currency: 'EUR', points: 1800, date: '2026-11-24T10:00:00Z' },
  ],
  redemptions: [], sessionId: null, saved: {},
});
export function wallet(state: ClubState, memberId: string) {
  const earned = state.purchases.filter(p => p.memberId === memberId).reduce((sum, p) => sum + p.points, 0);
  const reservations = state.redemptions.filter(r => r.memberId === memberId);
  const reserved = reservations.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.cost, 0);
  const used = reservations.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.cost, 0);
  return { earned, reserved, used, available: earned - reserved - used };
}
export function placesLeft(state: ClubState, rewardId: string, capacity: number) {
  return capacity - state.redemptions.filter(r => r.rewardId === rewardId && ['pending', 'approved'].includes(r.status)).length;
}
export function requestRedemption(state: ClubState, memberId: string, reward: { id: string; points?: number; capacity?: number }, id: string, date: string): ClubState {
  if (!state.members.some(m => m.id === memberId)) throw new Error('member');
  if (!reward.points || (reward.capacity !== undefined && reward.capacity < 1)) throw new Error('unavailable');
  if (state.redemptions.some(r => r.memberId === memberId && r.rewardId === reward.id && ['pending', 'approved'].includes(r.status))) throw new Error('duplicate');
  if (wallet(state, memberId).available < reward.points) throw new Error('balance');
  if (reward.capacity !== undefined && placesLeft(state, reward.id, reward.capacity) < 1) throw new Error('capacity');
  return { ...state, redemptions: [...state.redemptions, { id, memberId, rewardId: reward.id, cost: reward.points, status: 'pending', date }] };
}
export function transitionRedemption(state: ClubState, id: string, status: Exclude<RedemptionStatus, 'pending'>): ClubState {
  const current = state.redemptions.find(r => r.id === id);
  if (!current || current.status !== 'pending') throw new Error('transition');
  return { ...state, redemptions: state.redemptions.map(r => r.id === id ? { ...r, status } : r) };
}
export function addPurchase(state: ClubState, purchase: Purchase): ClubState {
  if (!state.members.some(m => m.id === purchase.memberId)) throw new Error('member');
  if (!purchase.reference.trim() || !Number.isSafeInteger(purchase.points) || purchase.points < 1 || !Number.isFinite(purchase.amount) || purchase.amount < 0) throw new Error('purchase');
  if (state.purchases.some(p => p.reference.trim().toLowerCase() === purchase.reference.trim().toLowerCase())) throw new Error('reference');
  return { ...state, purchases: [...state.purchases, { ...purchase, reference: purchase.reference.trim() }] };
}
export function registerMember(state: ClubState, member: Member): ClubState {
  if (state.members.some(m => m.email.toLowerCase() === member.email.trim().toLowerCase())) throw new Error('email');
  return { ...state, members: [...state.members, { ...member, email: member.email.trim().toLowerCase() }], sessionId: member.id };
}
