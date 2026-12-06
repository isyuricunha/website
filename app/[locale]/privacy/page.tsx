import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { FinePrintLoupe } from "../../../components/fine-print-loupe";
import { MdxBody } from "../../../components/mdx-body";
import { PrintShell } from "../../../components/print-shell";
import { namespaceMetadata } from "../../../lib/metadata";
import { readPageMdx } from "../../../lib/page-content";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("privacy", locale);
}

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const source = await readPageMdx(locale, "privacy");

  return (
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio="F. 02"
    >
      <FinePrintLoupe>
        <MdxBody source={source} />
      </FinePrintLoupe>
    </PrintShell>
  );
}
