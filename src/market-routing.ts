export const graceMarkets = [
  { code: 'PL', country: 'Poland' },
  { code: 'CZ', country: 'Czechia' },
  { code: 'SK', country: 'Slovakia' },
  { code: 'LT', country: 'Lithuania' },
  { code: 'LV', country: 'Latvia' },
  { code: 'EE', country: 'Estonia' },
] as const;

export type MarketCode = typeof graceMarkets[number]['code'];
export type MarketCountry = typeof graceMarkets[number]['country'];

export function marketExperiencesRoute(country: MarketCountry) {
  return `/experiences?${new URLSearchParams({ country }).toString()}`;
}

export function catalogueCountryFromRoute(route: string, allowed: readonly string[]) {
  const query = route.split('?')[1]?.split('#')[0] || '';
  const country = new URLSearchParams(query).get('country');
  return country && allowed.includes(country) ? country : 'all';
}
