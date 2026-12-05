import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { SnippetArticle } from "../../../../components/snippet-article";
import { getSnippet } from "../../../../lib/snippets-content";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const snippet = await getSnippet(locale, slug);
  return {
    title: snippet?.title ?? "Snippets",
    description: snippet?.description,
  };
}

export default async function SnippetAliasPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return <SnippetArticle locale={locale} slug={slug} />;
}
