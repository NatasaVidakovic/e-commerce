import { readXsrfToken } from './xsrf-token';

describe('readXsrfToken', () => {
  it('reads and decodes the exact request verification cookie, preserving equals signs', () => {
    expect(readXsrfToken('session=abc;XSRF-TOKEN=token%2Bpart%3D%3D; other=1')).toBe('token+part==');
  });
  it('does not mistake a similarly named cookie for the verification token', () => {
    expect(readXsrfToken('OTHER-XSRF-TOKEN=wrong; session=abc')).toBeNull();
  });
  it('ignores a malformed cookie without breaking all outgoing requests', () => {
    expect(readXsrfToken('XSRF-TOKEN=%invalid')).toBeNull();
  });
});
