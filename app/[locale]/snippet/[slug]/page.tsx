import { setRequestLocale } from "next-intl/server";

import { SnippetArticle } from "../../../../components/snippet-article";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function SnippetAliasPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return <SnippetArticle locale={locale} slug={slug} />;
}
