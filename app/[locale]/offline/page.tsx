import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { ReloadButton } from "../../../components/reload-button";
import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("offline", locale);
}

export default async function OfflinePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("offline");

  const available = [
    t("available.cached-pages"),
    t("available.loaded-content"),
    t("available.search"),
  ];

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        </svg>
        {t("metadata.title")}
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("title")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">{t("description")}</p>

      <section className="mt-12 border-t border-ink-line pt-10">
        <h2 className="font-display text-2xl font-black text-ink">
          {t("available.title")}
        </h2>
        <ul className="mt-4 list-inside list-disc space-y-2 text-ink-soft">
          {available.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-4">
        <ReloadButton label={t("try-again")} />
        <Link
          href="/"
          className="font-display text-lg font-bold text-riso underline-offset-4 hover:underline"
        >
          {t("go-home")}
        </Link>
      </div>
    </main>
  );
}
