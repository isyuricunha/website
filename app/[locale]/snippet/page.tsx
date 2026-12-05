import { setRequestLocale } from "next-intl/server";

import { SnippetsList } from "../../../components/snippets-list";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SnippetAliasPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SnippetsList locale={locale} />;
}
