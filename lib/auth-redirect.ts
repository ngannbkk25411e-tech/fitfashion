export const FITFASHION_SITE_URL = 'https://fitfashion-phi.vercel.app';

export function getAuthRedirectUrl(path: string) {
  const normalizedPath = path.startsWith('/') ? path : '/' + path;
  return new URL(normalizedPath, FITFASHION_SITE_URL).toString();
}
