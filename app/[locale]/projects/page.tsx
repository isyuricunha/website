import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Link from "next/link";

import { listProjects } from "../../../lib/projects-content";
import { namespaceMetadata } from "../../../lib/metadata";
import { PrintShell } from "../../../components/print-shell";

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
    <PrintShell
      eyebrow={t("title")}
      title={t("title")}
      description={t("description")}
      folio="F. 08"
      pageClass="fx-cyanotype"
    >
      <ul className="mt-4 grid gap-6 sm:grid-cols-2">
        {sorted.map((project, index) => (
          <li
            key={project.slug}
            className={
              project.selected
                ? "letterpress border border-ink p-5"
                : "border border-ink-line p-5"
            }
          >
            <Link
              href={`/${locale}/projects/${project.slug}`}
              className="group block"
            >
              <span className="flex items-baseline gap-2.5">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[10px] uppercase tracking-[0.3em] text-ink-soft"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="overprint font-display text-xl font-black text-ink">
                  {project.name}
                </span>
              </span>
              {project.selected ? (
                <span className="mt-2 inline-block text-[10px] uppercase tracking-widest text-riso">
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
    </PrintShell>
  );
}
