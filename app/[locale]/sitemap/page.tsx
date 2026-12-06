import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { namespaceMetadata } from "../../../lib/metadata";
import { PrintShell } from "../../../components/print-shell";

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
    <PrintShell
      eyebrow={tSitemap("title")}
      title={tSitemap("title")}
      description={tSitemap("description")}
      folio="F. 10"
      pageClass="fx-route"
    >
      <ul className="route-rail mt-6">
        {SECTIONS.map((section, index) => (
          <li
            key={section.key}
            className="route-station"
            style={{ "--station-i": index } as CSSProperties}
          >
            <Link
              href={section.href}
              className="overprint block border-b border-ink-line py-3.5 pr-4 text-sm uppercase tracking-[0.2em] text-ink transition-colors hover:text-riso"
            >
              {tLayout(section.key)}
            </Link>
          </li>
        ))}
      </ul>
    </PrintShell>
  );
}
