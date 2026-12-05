import fs from "node:fs/promises";
import path from "node:path";

import { arr, parseFrontmatter, str } from "./frontmatter";

const DIR = path.join(process.cwd(), "content", "projects");

export type ProjectMeta = {
  slug: string;
  name: string;
  description: string;
  homepage: string;
  github: string;
  techstack: string[];
  selected: boolean;
  status: string;
};

async function readLocale(locale: string): Promise<string[]> {
  try {
    return await fs.readdir(path.join(DIR, locale));
  } catch {
    return [];
  }
}

export async function listProjects(locale: string): Promise<ProjectMeta[]> {
  const files = await readLocale(locale);
  const projects: ProjectMeta[] = [];

  for (const file of files.filter((f) => f.endsWith(".mdx"))) {
    const raw = await fs.readFile(path.join(DIR, locale, file), "utf8");
    const { meta } = parseFrontmatter(raw);
    const slug = file.replace(/\.mdx$/, "");
    projects.push({
      slug,
      name: str(meta, "name", slug),
      description: str(meta, "description"),
      homepage: str(meta, "homepage"),
      github: str(meta, "github"),
      techstack: arr(meta, "techstack"),
      selected: str(meta, "selected") === "true",
      status: str(meta, "status"),
    });
  }

  return projects;
}

export async function getProject(
  locale: string,
  slug: string,
): Promise<(ProjectMeta & { body: string }) | null> {
  try {
    const raw = await fs.readFile(path.join(DIR, locale, `${slug}.mdx`), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    return {
      slug,
      name: str(meta, "name", slug),
      description: str(meta, "description"),
      homepage: str(meta, "homepage"),
      github: str(meta, "github"),
      techstack: arr(meta, "techstack"),
      selected: str(meta, "selected") === "true",
      status: str(meta, "status"),
      body,
    };
  } catch {
    return null;
  }
}

export async function listSlugs(locale: string): Promise<string[]> {
  const projects = await listProjects(locale);
  return projects.map((p) => p.slug);
}
