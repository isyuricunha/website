import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { listPosts } from "../../../lib/blog-content";
import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("blog", locale);
}

export default async function BlogPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");
  const posts = await listPosts(locale);

  return (
    <main className="relative z-10 mx-auto max-w-4xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href="/"
        aria-label="Home"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.35em] text-riso">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
          <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        </svg>
        {t("title")}
      </p>

      <h1 className="font-display text-4xl font-black text-ink md:text-6xl">
        {t("title")}
      </h1>

      <ul className="mt-12 divide-y divide-ink-line border-t border-ink-line">
        {posts.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/${locale}/blog/${post.slug}`}
              className="group block py-6"
            >
              <span className="font-display text-2xl font-black text-ink transition-colors group-hover:text-riso">
                {post.title}
              </span>
              {post.date ? (
                <span className="mt-1 block text-sm text-ink-soft">
                  {post.date.slice(0, 10)}
                </span>
              ) : null}
              {post.summary ? (
                <span className="mt-2 block text-ink-soft">{post.summary}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
