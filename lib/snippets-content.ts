import fs from "node:fs/promises";
import path from "node:path";

import { arr, parseFrontmatter, str } from "./frontmatter";

const DIR = path.join(process.cwd(), "content", "snippet");

export type SnippetMeta = {
  slug: string;
  title: string;
  date: string;
  author: string;
  description: string;
  tags: string[];
};

async function readLocale(locale: string): Promise<string[]> {
  try {
    return await fs.readdir(path.join(DIR, locale));
  } catch {
    return [];
  }
}

export async function listSnippets(locale: string): Promise<SnippetMeta[]> {
  const files = await readLocale(locale);
  const snippets: SnippetMeta[] = [];

  for (const file of files.filter((f) => f.endsWith(".mdx"))) {
    const raw = await fs.readFile(path.join(DIR, locale, file), "utf8");
    const { meta } = parseFrontmatter(raw);
    const slug = file.replace(/\.mdx$/, "");
    snippets.push({
      slug,
      title: str(meta, "title", slug),
      date: str(meta, "date"),
      author: str(meta, "author"),
      description: str(meta, "description"),
      tags: arr(meta, "tags"),
    });
  }

  snippets.sort((a, b) => (a.date < b.date ? 1 : -1));
  return snippets;
}

export async function getSnippet(
  locale: string,
  slug: string,
): Promise<(SnippetMeta & { body: string }) | null> {
  try {
    const raw = await fs.readFile(path.join(DIR, locale, `${slug}.mdx`), "utf8");
    const { meta, body } = parseFrontmatter(raw);
    return {
      slug,
      title: str(meta, "title", slug),
      date: str(meta, "date"),
      author: str(meta, "author"),
      description: str(meta, "description"),
      tags: arr(meta, "tags"),
      body,
    };
  } catch {
    return null;
  }
}

export async function listSlugs(locale: string): Promise<string[]> {
  const snippets = await listSnippets(locale);
  return snippets.map((s) => s.slug);
}
