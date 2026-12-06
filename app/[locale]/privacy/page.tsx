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
  return namespaceMetadata("privacy", locale);
}

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <StaticPage locale={locale} namespace="privacy" slug="privacy" folio="F. 02" />;
}
