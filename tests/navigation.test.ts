import test from 'node:test';
import assert from 'node:assert/strict';
import { createRouteNavigation, type PageTransition } from '../src/navigation.ts';

function fakeTransition(): PageTransition {
  return { skipTransition() {}, finished: Promise.resolve(), ready: Promise.resolve(), updateCallbackDone: Promise.resolve() };
}

test('hash navigation still works without View Transitions support', () => {
  const updates: string[] = [];
  const navigation = createRouteNavigation({ initialRoute: '/', readRoute: () => '/experiences', commit: (route, mode) => updates.push(`${route}:${mode}`), reducedMotion: () => false });
  navigation.navigate();
  navigation.navigate();
  assert.deepEqual(updates, ['/experiences:fallback']);
});

test('reduced motion commits immediately and never captures a transition', () => {
  let animated = false;
  let committed = '';
  const navigation = createRouteNavigation({ initialRoute: '/', readRoute: () => '/benefits', reducedMotion: () => true, commit: route => { committed = route; }, startTransition: () => { animated = true; return fakeTransition(); } });
  navigation.navigate();
  assert.equal(committed, '/benefits');
  assert.equal(animated, false);
});

test('rapid clicks cannot let an older transition overwrite the latest destination', () => {
  let route = '/experiences';
  let skipped = 0;
  const callbacks: (() => void)[] = [];
  const committed: string[] = [];
  const navigation = createRouteNavigation({ initialRoute: '/', readRoute: () => route, reducedMotion: () => false, commit: route => committed.push(route), startTransition: callback => { callbacks.push(callback); return { ...fakeTransition(), skipTransition: () => { skipped++; } }; } });
  navigation.navigate();
  route = '/about';
  navigation.navigate();
  callbacks[1]();
  callbacks[0]();
  assert.deepEqual(committed, ['/about']);
  assert.equal(skipped, 1);
});

test('same-page anchors are left to normal navigation and a failed browser API falls back', () => {
  let route = '/about#team';
  let animated = 0;
  const commits: string[] = [];
  const navigation = createRouteNavigation({ initialRoute: '/about', readRoute: () => route, reducedMotion: () => false, commit: value => commits.push(value), startTransition: () => { animated++; throw new Error('unsupported capture'); } });
  navigation.navigate();
  assert.equal(animated, 0);
  route = '/benefits';
  navigation.navigate();
  assert.equal(animated, 1);
  assert.deepEqual(commits, ['/about#team', '/benefits']);
});

test('unmount cancels an in-flight visual update without committing stale content', () => {
  let callback = () => {};
  let committed = false;
  const navigation = createRouteNavigation({ initialRoute: '/', readRoute: () => '/about', reducedMotion: () => false, commit: () => { committed = true; }, startTransition: update => { callback = update; return fakeTransition(); } });
  navigation.navigate();
  navigation.dispose();
  callback();
  assert.equal(committed, false);
});
