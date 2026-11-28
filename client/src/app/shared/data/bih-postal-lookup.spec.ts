import { codesForBihCity, findBihCity, isBihCountry, isValidBihPair, placesForBihCode, searchBihCities, searchBihCodes } from './bih-postal-lookup';

describe('Bosnia and Herzegovina postal lookup', () => {
  it('finds places without diacritics, names that start with the query first', () => {
    expect(searchBihCities('capl')[0]).toBe('Čapljina');
    expect(searchBihCities('cap')).toContain('Čapljina');
    expect(searchBihCities('sar')).toContain('Sarajevo');
    expect(searchBihCities('banja')[0]).toBe('Banja Luka');
  });

  it('gives the main code of a place first', () => {
    expect(codesForBihCity('Sarajevo')[0].code).toBe('71101');
    expect(codesForBihCity('mostar')[0].code).toBe('88000');
    expect(findBihCity('siroki brijeg')).toBe('Široki Brijeg');
  });

  it('turns a postal code into its place', () => {
    expect(placesForBihCode('88300')[0].city).toBe('Čapljina');
    expect(searchBihCodes('7800').map(p => p.code)).toContain('78000');
  });

  it('accepts only pairs from the list', () => {
    expect(isValidBihPair('Sarajevo', '71120')).toBeTrue();
    expect(isValidBihPair('Sarajevo', '88000')).toBeFalse();
    expect(isValidBihPair('Sarajvo', '71101')).toBeFalse();
    expect(isValidBihPair('Prijedor', '79101')).toBeTrue();
  });

  it('recognises the country however it is written', () => {
    expect(isBihCountry('Bosna i Hercegovina')).toBeTrue();
    expect(isBihCountry('BiH')).toBeTrue();
    expect(isBihCountry('Hrvatska')).toBeFalse();
  });
});
