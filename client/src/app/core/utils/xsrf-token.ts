export function readXsrfToken(cookies: string): string | null {
  const cookie = cookies.split(';').map(value => value.trim())
    .find(value => value.startsWith('XSRF-TOKEN='));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice('XSRF-TOKEN='.length));
  } catch {
    return null;
  }
}
