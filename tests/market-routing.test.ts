import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogueCountryFromRoute, graceMarkets, marketExperiencesRoute } from '../src/market-routing.ts';
import { createRouteNavigation, routePath, type PageTransition } from '../src/navigation.ts';

test('each market links to a catalogue filter that round-trips to the selected country', () => {
  const countries = graceMarkets.map(market => market.country);
  for (const market of graceMarkets) {
    const route = marketExperiencesRoute(market.country);
    assert.equal(routePath(route), '/experiences');
    assert.equal(catalogueCountryFromRoute(route, countries), market.country);
  }
});

test('unknown filters are ignored; encoded destinations and anchors are handled', () => {
  const allowed = ['Poland', 'United Kingdom'];
  assert.equal(catalogueCountryFromRoute('/experiences?country=United+Kingdom#collection', allowed), 'United Kingdom');
  assert.equal(catalogueCountryFromRoute('/experiences?country=invalid', allowed), 'all');
  assert.equal(catalogueCountryFromRoute('/experiences', allowed), 'all');
  assert.equal(routePath('/about#team'), '/about');
});

test('changing or revisiting a country filter keeps the catalogue page mounted', () => {
  let route = '/experiences?country=Poland';
  let captures = 0;
  const committed: string[] = [];
  const navigation = createRouteNavigation({
    initialRoute: '/experiences', readRoute: () => route, reducedMotion: () => false,
    commit: next => committed.push(next),
    startTransition: update => {
      captures++; update();
      return { skipTransition() {}, ready: Promise.resolve(), finished: Promise.resolve(), updateCallbackDone: Promise.resolve() } satisfies PageTransition;
    },
  });
  navigation.navigate();
  route = '/experiences?country=Estonia'; navigation.navigate();
  route = '/experiences?country=Poland'; navigation.navigate();
  assert.equal(captures, 0);
  assert.deepEqual(committed, ['/experiences?country=Poland', '/experiences?country=Estonia', '/experiences?country=Poland']);
});
