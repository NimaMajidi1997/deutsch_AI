/** Canonical origin. robots.ts, sitemap.ts and page canonicals all build on it. */
export const SITE_URL = "https://deutschai.nimadevops.de";

/** URL path of a verb page; ids keep their umlauts, so they are percent-encoded. */
export const verbPath = (id: string) => `/verb/${encodeURIComponent(id)}`;
