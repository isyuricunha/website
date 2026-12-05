import type { MetadataRoute } from "next";

import { routing } from "../i18n/routing";
import { listSlugs as listBlogSlugs } from "../lib/blog-content";
import { listSlugs as listProjectSlugs } from "../lib/projects-content";
import { listSlugs as listSnippetSlugs } from "../lib/snippets-content";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://yuricunha.com";

const STATIC_SEGMENTS = [
  "",
  "/about",
  "/privacy",
  "/now",
  "/uses",
  "/contact",
  "/blog",
  "/projects",
  "/snippets",
  "/sitemap",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;

    for (const segment of STATIC_SEGMENTS) {
      entries.push({ url: `${BASE}${prefix}${segment}` });
    }

    for (const slug of await listBlogSlugs(locale)) {
      entries.push({ url: `${BASE}${prefix}/blog/${slug}` });
    }
    for (const slug of await listProjectSlugs(locale)) {
      entries.push({ url: `${BASE}${prefix}/projects/${slug}` });
    }
    for (const slug of await listSnippetSlugs(locale)) {
      entries.push({ url: `${BASE}${prefix}/snippets/${slug}` });
    }
  }

  return entries;
}
