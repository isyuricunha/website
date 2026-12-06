import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Postmark } from "../../../components/postmark";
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
  const hook = await getTranslations("hook");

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
      pageClass="fx-mail"
    >
      <section className="envelope-card px-6 py-8 md:px-8">
        <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-ink-line pb-3">
          <span className="text-[10px] uppercase tracking-[0.3em] text-ink-soft">
            São Bernardo do Campo · Brasil
          </span>
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 border border-riso"
          />
        </div>
        <h2 className="overprint font-display text-2xl font-black text-ink md:text-3xl">
          {t("direct.title")}
        </h2>
        <p className="mt-3 text-ink-soft">{t("direct.description")}</p>
        <Postmark
          email="me@yuricunha.com"
          copyLabel={t("copy")}
          copiedMessage={hook("copy-to-clipboard.copied")}
          errorMessage={hook("copy-to-clipboard.error")}
        />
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
