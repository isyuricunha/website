import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MdxBody } from "./mdx-body";
import { PrintShell } from "./print-shell";
import { getSnippet } from "../lib/snippets-content";

export async function SnippetArticle({
  locale,
  slug,
}: {
  locale: string;
  slug: string;
}) {
  setRequestLocale(locale);
  const t = await getTranslations("snippets");
  const snippet = await getSnippet(locale, slug);
  if (!snippet) {
    notFound();
  }

  return (
    <PrintShell
      eyebrow={t("title")}
      title={snippet.title}
      folio="F. 09"
      backHref={`/${locale}/snippets`}
      backLabel={t("title")}
      pageClass="fx-carbon"
    >
      {snippet.date ? (
        <p className="mt-4 text-sm text-ink-soft">{snippet.date.slice(0, 10)}</p>
      ) : null}
      {snippet.author ? (
        <p className="mt-1 text-sm text-ink-soft">{snippet.author}</p>
      ) : null}
      {snippet.tags.length ? (
        <ul className="mt-6 flex flex-wrap gap-2">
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
    </PrintShell>
  );
}
