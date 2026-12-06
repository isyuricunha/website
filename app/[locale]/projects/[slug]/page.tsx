import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { MdxBody } from "../../../../components/mdx-body";
import { PrintShell } from "../../../../components/print-shell";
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
    <PrintShell
      eyebrow={t("title")}
      title={project.name}
      description={project.description}
      folio="F. 08"
      backHref={`/${locale}/projects`}
      backLabel={t("title")}
      pageClass="fx-stickers"
    >
      {project.techstack.length ? (
        <ul className="tech-chips mt-6 flex flex-wrap gap-2">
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

      <div className="mt-6 flex flex-wrap gap-5">
        {project.homepage ? (
          <a
            href={project.homepage}
            className="ink-underline font-display text-lg font-bold text-riso"
          >
            {t("visit-website")}
          </a>
        ) : null}
        {project.github ? (
          <a
            href={project.github}
            className="ink-underline font-display text-lg font-bold text-riso"
          >
            {t("card.github.title")}
          </a>
        ) : null}
      </div>

      <MdxBody source={project.body} />
    </PrintShell>
  );
}
