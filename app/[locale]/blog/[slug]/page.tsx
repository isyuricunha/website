import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MdxBody } from "../../../../components/mdx-body";
import { PrintShell } from "../../../../components/print-shell";
import { getPost, listSlugs } from "../../../../lib/blog-content";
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

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  return { title: post?.title ?? "Blog", description: post?.summary };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("blog");

  const post = await getPost(locale, slug);
  if (!post) {
    notFound();
  }

  return (
    <PrintShell
      eyebrow={t("title")}
      title={post.title}
      description={post.summary}
      folio="F. 07"
      backHref={`/${locale}/blog`}
      backLabel={t("title")}
    >
      {post.date ? (
        <p className="mt-4 text-sm text-ink-soft">{post.date.slice(0, 10)}</p>
      ) : null}

      <div className="page-turn">
        <MdxBody source={post.body} />
      </div>
    </PrintShell>
  );
}
