import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { listSnippets } from "../lib/snippets-content";
import { PrintShell } from "./print-shell";

export async function SnippetsList({ locale }: { locale: string }) {
  const t = await getTranslations("snippets");
  const snippets = await listSnippets(locale);

  return (
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio="F. 09"
      pageClass="fx-drawer"
    >
      {snippets.length === 0 ? (
        <p className="mt-8 text-ink-soft">{t("empty")}</p>
      ) : (
        <>
          <div aria-hidden="true" className="drawer-lip mt-6" />
          <ul className="divide-y divide-ink-line border-t border-ink-line">
          {snippets.map((snippet, index) => (
            <li
              key={snippet.slug}
              style={{ animationDelay: `${120 + index * 60}ms` }}
            >
              <Link
                href={`/${locale}/snippets/${snippet.slug}`}
                className="group block py-6"
              >
                <div className="flex items-baseline gap-4">
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[10px] uppercase tracking-[0.3em] text-ink-soft"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="ink-underline font-display text-xl font-black text-ink">
                    {snippet.title}
                  </span>
                  {snippet.date ? (
                    <span className="text-sm text-ink-soft">
                      {snippet.date.slice(0, 10)}
                    </span>
                  ) : null}
                </div>
                <span className="mt-2 block pl-8 text-ink-soft">
                  {snippet.description}
                </span>
                {snippet.tags.length ? (
                  <span className="mt-2 flex flex-wrap gap-2 pl-8">
                    {snippet.tags.map((tag) => (
                      <span
                        key={tag}
                        className="letterpress border border-ink-line px-2 py-0.5 text-xs text-ink-soft"
                      >
                        {tag}
                      </span>
                    ))}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
          </ul>
        </>
      )}
    </PrintShell>
  );
}
