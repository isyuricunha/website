import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("contact", locale);
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");

  const faqs = [
    { q: t("faq.freelance.question"), a: t("faq.freelance.answer") },
    { q: t("faq.collaborations.question"), a: t("faq.collaborations.answer") },
    { q: t("faq.speaking.question"), a: t("faq.speaking.answer") },
  ];

  return (
    <main className="relative z-10 mx-auto max-w-4xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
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
        {t("title")}
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("page-title")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">
        {t("page-description")}
      </p>

      <section className="mt-16 border-t border-ink-line pt-10">
        <h2 className="font-display text-2xl font-black text-ink md:text-3xl">
          {t("direct.title")}
        </h2>
        <p className="mt-3 text-ink-soft">{t("direct.description")}</p>
        <a
          href="mailto:me@yuricunha.com"
          className="mt-4 inline-block font-display text-xl font-bold text-riso underline-offset-4 hover:underline"
        >
          me@yuricunha.com
        </a>
        <p className="mt-3 text-sm text-ink-soft">{t("direct.response-time")}</p>
      </section>

      <section className="mt-16 border-t border-ink-line pt-10">
        <h2 className="font-display text-2xl font-black text-ink md:text-3xl">
          {t("faq.title")}
        </h2>
        <dl className="mt-6 space-y-6">
          {faqs.map((f) => (
            <div key={f.q}>
              <dt className="font-display text-lg font-bold text-ink">{f.q}</dt>
              <dd className="mt-2 text-ink-soft">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
