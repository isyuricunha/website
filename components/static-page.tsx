import { getTranslations } from "next-intl/server";
import Link from "next/link";

import { MdxBody } from "./mdx-body";
import { readPageMdx } from "../lib/page-content";

export async function StaticPage({
  locale,
  namespace,
  slug,
}: {
  locale: string;
  namespace: string;
  slug: string;
}) {
  const t = await getTranslations(namespace);
  const source = await readPageMdx(locale, slug);

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href="/"
        aria-label="Home"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <p className="mb-6 flex items-center gap-3 text-riso">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        </svg>
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("title")}
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">
        {t("description")}
      </p>

      <MdxBody source={source} />
    </main>
  );
}
