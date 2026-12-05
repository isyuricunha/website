import { setRequestLocale } from "next-intl/server";

import { SnippetArticle } from "../../../../components/snippet-article";
import { listSlugs } from "../../../../lib/snippets-content";
import { routing } from "../../../../i18n/routing";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of routing.locales) {
    const slugs = await listSlugs(locale);
    for (const slug of slugs) {
      params.push({ locale, slug });
    }
  }
  return params;
}

export default async function SnippetPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return <SnippetArticle locale={locale} slug={slug} />;
}
