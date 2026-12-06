import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { listPosts } from "../../../lib/blog-content";
import { namespaceMetadata } from "../../../lib/metadata";
import { PrintShell } from "../../../components/print-shell";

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
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio="F. 07"
      pageClass="fx-sheets"
    >
      <ul className="mt-4 divide-y divide-ink-line border-t border-ink-line">
        {posts.map((post, index) => (
          <li key={post.slug} style={{ animationDelay: `${140 + index * 70}ms` }}>
            <Link
              href={`/${locale}/blog/${post.slug}`}
              className="group block py-6"
            >
              <div className="flex items-baseline gap-4">
                <span
                  aria-hidden="true"
                  className="sheet-folio shrink-0 text-[10px] uppercase tracking-[0.3em] text-ink-soft transition-colors duration-300"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="ink-underline font-display text-2xl font-black text-ink">
                  {post.title}
                </span>
              </div>
              {post.date ? (
                <span className="mt-1 block pl-8 text-sm text-ink-soft">
                  {post.date.slice(0, 10)}
                </span>
              ) : null}
              {post.summary ? (
                <span className="mt-2 block pl-8 text-ink-soft">
                  {post.summary}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </PrintShell>
  );
}
