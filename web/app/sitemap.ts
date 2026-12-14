import type { MetadataRoute } from "next";
import { getVerbs } from "@/lib/cards";
import { SITE_URL, verbPath } from "@/lib/site";

// Served at /sitemap.xml: the start page plus one URL per card. Cards are baked into the image,
// so the list is fixed per build. No lastModified: file times in a fresh checkout say nothing.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/kino` },
    ...getVerbs().map((v) => ({ url: `${SITE_URL}${verbPath(v.id)}` })),
  ];
}
