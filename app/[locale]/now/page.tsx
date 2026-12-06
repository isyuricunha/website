import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MdxBody } from "../../../components/mdx-body";
import { PrintShell } from "../../../components/print-shell";
import { StampReveal } from "../../../components/stamp-reveal";
import { namespaceMetadata } from "../../../lib/metadata";
import { readPageMdx } from "../../../lib/page-content";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("now", locale);
}

export default async function NowPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("now");
  const source = await readPageMdx(locale, "now");

  return (
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio="F. 03"
      pageClass="fx-stamp"
    >
      <StampReveal>
        <MdxBody source={source} />
      </StampReveal>
    </PrintShell>
  );
}
