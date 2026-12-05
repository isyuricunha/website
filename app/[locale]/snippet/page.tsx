import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { SnippetsList } from "../../../components/snippets-list";
import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("snippets", locale);
}

export default async function SnippetAliasPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <SnippetsList locale={locale} />;
}
