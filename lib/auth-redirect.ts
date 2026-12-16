export const FITFASHION_SITE_URL = 'https://fitfashion-phi.vercel.app';

function getSafeAuthSiteUrl() {
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configuredSiteUrl) return FITFASHION_SITE_URL;

  try {
    const configured = new URL(configuredSiteUrl);
    const canonical = new URL(FITFASHION_SITE_URL);

    // Auth confirmation links must never point to localhost or an untrusted host.
    // Use the verified Vercel domain even when sign-up starts from a local dev server.
    if (configured.protocol !== 'https:' || configured.origin !== canonical.origin) {
      return FITFASHION_SITE_URL;
    }

    return canonical.origin;
  } catch {
    return FITFASHION_SITE_URL;
  }
}

export function getAuthRedirectUrl(path: string) {
  const normalizedPath = path.startsWith('/') && !path.startsWith('//') ? path : `/${path}`;
  return new URL(normalizedPath, `${getSafeAuthSiteUrl()}/`).toString();
}
