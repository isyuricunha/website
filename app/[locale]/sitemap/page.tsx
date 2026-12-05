import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { namespaceMetadata } from "../../../lib/metadata";

const SECTIONS = [
  { href: "/", key: "home" },
  { href: "/blog", key: "blog" },
  { href: "/projects", key: "projects" },
  { href: "/snippets", key: "snippets" },
  { href: "/about", key: "about" },
  { href: "/now", key: "now" },
  { href: "/uses", key: "uses" },
  { href: "/contact", key: "contact" },
] as const;

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("sitemap", locale);
}

export default async function SitemapPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tLayout = await getTranslations("layout");
  const tSitemap = await getTranslations("sitemap");

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href="/"
        aria-label="Home"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        </svg>
        {tSitemap("title")}
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {tSitemap("title")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">
        {tSitemap("description")}
      </p>

      <ul className="mt-12 grid gap-3 sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <li key={section.key}>
            <Link
              href={section.href}
              className="block border border-ink-line px-4 py-3 text-sm uppercase tracking-[0.2em] text-ink transition-colors hover:border-riso hover:text-riso"
            >
              {tLayout(section.key)}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
