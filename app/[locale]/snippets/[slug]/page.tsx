import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { MdxBody } from "../../../../components/mdx-body";
import { getSnippet, listSlugs } from "../../../../lib/snippets-content";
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

  const snippet = await getSnippet(locale, slug);
  if (!snippet) {
    notFound();
  }

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href={`/${locale}/snippets`}
        aria-label="Snippets"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <h1 className="font-display text-4xl font-black text-ink md:text-5xl">
        {snippet.title}
      </h1>
      {snippet.date ? (
        <p className="mt-3 text-sm text-ink-soft">{snippet.date.slice(0, 10)}</p>
      ) : null}
      {snippet.author ? (
        <p className="mt-1 text-sm text-ink-soft">{snippet.author}</p>
      ) : null}
      {snippet.tags.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {snippet.tags.map((tag) => (
            <li
              key={tag}
              className="border border-ink-line px-2 py-1 text-xs text-ink-soft"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}

      <MdxBody source={snippet.body} />
    </main>
  );
}
