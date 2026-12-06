import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { TearReload } from "../../../components/tear-reload";
import { PrintShell } from "../../../components/print-shell";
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
    <PrintShell
      eyebrow={t("metadata.title")}
      title={t("title")}
      description={t("description")}
      folio="F. 06"
      pageClass="fx-tear"
    >
      <section className="mt-12 border-t border-ink-line pt-10">
        <h2 className="overprint font-display text-2xl font-black text-ink">
          {t("available.title")}
        </h2>
        <ul className="mt-4 space-y-2 text-ink-soft">
          {available.map((a) => (
            <li key={a} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 h-1.5 w-1.5 shrink-0 bg-riso"
              />
              {a}
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 flex flex-wrap items-center gap-4">
        <TearReload label={t("try-again")} />
        <Link
          href="/"
          className="ink-underline font-display text-lg font-bold text-riso"
        >
          {t("go-home")}
        </Link>
      </div>
    </PrintShell>
  );
}
