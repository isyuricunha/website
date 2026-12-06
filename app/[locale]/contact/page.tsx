import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { PrintShell } from "../../../components/print-shell";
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
    <PrintShell
      eyebrow={t("title")}
      title={t("page-title")}
      description={t("page-description")}
      folio="F. 05"
    >
      <section className="mt-14 border-t border-ink-line pt-10">
        <h2 className="overprint font-display text-2xl font-black text-ink md:text-3xl">
          {t("direct.title")}
        </h2>
        <p className="mt-3 text-ink-soft">{t("direct.description")}</p>
        <a
          href="mailto:me@yuricunha.com"
          className="ink-underline mt-4 inline-block font-display text-xl font-bold text-riso"
        >
          me@yuricunha.com
        </a>
        <p className="mt-3 text-sm text-ink-soft">{t("direct.response-time")}</p>
      </section>

      <section className="mt-14 border-t border-ink-line pt-10">
        <h2 className="overprint font-display text-2xl font-black text-ink md:text-3xl">
          {t("faq.title")}
        </h2>
        <dl className="mt-6 space-y-4">
          {faqs.map((f) => (
            <div key={f.q} className="letterpress border border-ink-line p-4">
              <dt className="font-display text-lg font-bold text-ink">{f.q}</dt>
              <dd className="mt-2 text-ink-soft">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </PrintShell>
  );
}
