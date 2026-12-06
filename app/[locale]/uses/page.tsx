import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { StaticPage } from "../../../components/static-page";
import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("uses", locale);
}

export default async function UsesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <StaticPage locale={locale} namespace="uses" slug="uses" folio="F. 04" effect="fx-cmyk" />;
}
