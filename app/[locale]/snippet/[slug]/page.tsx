import { redirect } from "next/navigation";

import { routing } from "../../../../i18n/routing";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function SnippetAliasPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  redirect(`${prefix}/snippets/${slug}`);
}
