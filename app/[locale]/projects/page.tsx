import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { listProjects } from "../../../lib/projects-content";
import { namespaceMetadata } from "../../../lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata("projects", locale);
}

export default async function ProjectsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("projects");
  const projects = await listProjects(locale);

  const sorted = [...projects].sort(
    (a, b) =>
      (b.selected ? 1 : 0) - (a.selected ? 1 : 0) ||
      a.name.localeCompare(b.name),
  );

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
      <p className="mt-6 max-w-2xl text-lg text-ink-soft">
        {t("description")}
      </p>

      <ul className="mt-12 grid gap-6 sm:grid-cols-2">
        {sorted.map((project) => (
          <li key={project.slug} className="border border-ink-line p-5">
            <Link href={`/${locale}/projects/${project.slug}`} className="group block">
              <span className="font-display text-xl font-black text-ink transition-colors group-hover:text-riso">
                {project.name}
              </span>
              {project.selected ? (
                <span className="ml-2 text-[10px] uppercase tracking-widest text-riso">
                  {t("card.featured")}
                </span>
              ) : null}
              <span className="mt-2 block text-sm text-ink-soft">
                {project.description}
              </span>
              {project.techstack.length ? (
                <span className="mt-3 block text-xs text-ink-soft">
                  {project.techstack.join(" · ")}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
