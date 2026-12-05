import { setRequestLocale } from "next-intl/server";

import { StaticPage } from "../../../components/static-page";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function UsesPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <StaticPage locale={locale} namespace="uses" slug="uses" />;
}
