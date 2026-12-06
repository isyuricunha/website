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
  return namespaceMetadata("now", locale);
}

export default async function NowPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <StaticPage locale={locale} namespace="now" slug="now" folio="F. 03" />;
}
