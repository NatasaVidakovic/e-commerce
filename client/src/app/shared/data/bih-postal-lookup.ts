import { BIH_POSTAL_CODES, BihPostalCode } from './bih-postal-codes';

/** The value stored as country for Bosnia and Herzegovina addresses. */
export const BIH_COUNTRY = 'Bosna i Hercegovina';

const BIH_NAMES = ['bosna i hercegovina', 'bosna i hercegovine', 'bih', 'ba', 'bosnia and herzegovina', 'bosnia & herzegovina'];

/** Lower case without diacritics, so "cap" finds "Čapljina" and "sar" finds "Sarajevo". */
export const foldText = (value: string): string =>
  (value ?? '').trim().toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD').replace(/[̀-ͯ]/g, '');

export const isBihCountry = (country: string | null | undefined): boolean =>
  BIH_NAMES.includes(foldText(country ?? '').replace(/\s+/g, ' '));

const CITIES: readonly string[] = [...new Set(BIH_POSTAL_CODES.map(p => p.city))];

/** Places whose name starts with the query come first, then places that contain it. */
export function searchBihCities(query: string, limit = 40): string[] {
  const q = foldText(query);
  if (!q) return CITIES.slice(0, limit);
  const starts = CITIES.filter(c => foldText(c).startsWith(q));
  const contains = CITIES.filter(c => !foldText(c).startsWith(q) && foldText(c).includes(q));
  return [...starts, ...contains].slice(0, limit);
}

/** Postal codes starting with the typed digits; for a chosen place only its own codes. */
export function searchBihCodes(query: string, city?: string, limit = 40): BihPostalCode[] {
  const q = (query ?? '').replace(/\D/g, '');
  const pool = city && findBihCity(city) ? codesForBihCity(city) : BIH_POSTAL_CODES;
  return pool.filter(p => p.code.startsWith(q)).slice(0, limit);
}

/** The place exactly as listed, whatever the case or diacritics the customer typed. */
export const findBihCity = (value: string): string | undefined =>
  CITIES.find(c => foldText(c) === foldText(value));

/** The place's codes, its main code first. */
export const codesForBihCity = (city: string): BihPostalCode[] => {
  const name = findBihCity(city);
  return name ? BIH_POSTAL_CODES.filter(p => p.city === name) : [];
};

export const placesForBihCode = (code: string): BihPostalCode[] =>
  BIH_POSTAL_CODES.filter(p => p.code === (code ?? '').trim());

export const isValidBihPair = (city: string, code: string): boolean =>
  codesForBihCity(city).some(p => p.code === (code ?? '').trim());

/** "71120 · Sarajevo, Novo Sarajevo" */
export const bihCodeLabel = (p: BihPostalCode): string =>
  `${p.code} · ${p.city}${p.area ? ', ' + p.area : ''}`;
