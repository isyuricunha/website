import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { MdxBody } from "../../../../components/mdx-body";
import { getProject, listSlugs } from "../../../../lib/projects-content";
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
  const project = await getProject(locale, slug);
  return {
    title: project?.name ?? "Projects",
    description: project?.description,
  };
}

export default async function ProjectPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("projects");

  const project = await getProject(locale, slug);
  if (!project) {
    notFound();
  }

  return (
    <main className="relative z-10 mx-auto max-w-3xl px-6 pb-24 pt-20 md:px-12 md:pb-32 md:pt-28">
      <Link
        href={`/${locale}/projects`}
        aria-label="Projects"
        className="mb-12 inline-block text-2xl text-ink-soft transition-colors hover:text-riso"
      >
        ←
      </Link>

      <h1 className="font-display text-4xl font-black text-ink md:text-5xl">
        {project.name}
      </h1>
      <p className="mt-4 text-lg text-ink-soft">{project.description}</p>

      {project.techstack.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.techstack.map((tech) => (
            <li
              key={tech}
              className="border border-ink-line px-2 py-1 text-xs text-ink-soft"
            >
              {tech}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-4">
        {project.homepage ? (
          <a
            href={project.homepage}
            className="text-riso underline-offset-4 hover:underline"
          >
            {t("visit-website")}
          </a>
        ) : null}
        {project.github ? (
          <a
            href={project.github}
            className="text-riso underline-offset-4 hover:underline"
          >
            {t("card.github.title")}
          </a>
        ) : null}
      </div>

      <MdxBody source={project.body} />
    </main>
  );
}
