import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { MdxBody } from "../../../../components/mdx-body";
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

  const post = await getPost(locale, slug);
  if (!post) {
    notFound();
  }

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href={`/${locale}/blog`}
        aria-label="Blog"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <h1 className="font-display text-4xl font-black text-ink md:text-5xl">
        {post.title}
      </h1>
      {post.date ? (
        <p className="mt-3 text-sm text-ink-soft">{post.date.slice(0, 10)}</p>
      ) : null}

      <MdxBody source={post.body} />
    </main>
  );
}
