import fs from "node:fs/promises";
import path from "node:path";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type BlogPostMeta = {
  slug: string;
  title: string;
  date: string;
  summary: string;
};

function parseFrontmatter(raw: string): {
  meta: Record<string, string>;
  body: string;
} {
  const meta: Record<string, string> = {};
  let body = raw;

  if (raw.startsWith("---")) {
    const end = raw.indexOf("\n---", 3);
    if (end !== -1) {
      const fm = raw.slice(3, end);
      body = raw.slice(end + 4);
      for (const line of fm.split("\n")) {
        const m = line.match(/^(\w+):\s*(.*)$/);
        if (m) {
          let v = m[2].trim();
          if (
            (v.startsWith("'") && v.endsWith("'")) ||
            (v.startsWith('"') && v.endsWith('"'))
          ) {
            v = v.slice(1, -1);
          }
          meta[m[1]] = v;
        }
      }
    }
  }

  return { meta, body };
}

export async function listPosts(locale: string): Promise<BlogPostMeta[]> {
  const dir = path.join(BLOG_DIR, locale);

  let files: string[] = [];
  try {
    files = await fs.readdir(dir);
  } catch {
    return [];
  }

  const posts: BlogPostMeta[] = [];
  for (const file of files.filter((f) => f.endsWith(".mdx"))) {
    const raw = await fs.readFile(path.join(dir, file), "utf8");
    const { meta } = parseFrontmatter(raw);
    const slug = file.replace(/\.mdx$/, "");
    posts.push({
      slug,
      title: meta.title ?? slug,
      date: meta.date ?? "",
      summary: meta.summary ?? "",
    });
  }

  posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  return posts;
}

export async function getPost(
  locale: string,
  slug: string,
): Promise<(BlogPostMeta & { body: string }) | null> {
  const file = path.join(BLOG_DIR, locale, `${slug}.mdx`);
  try {
    const raw = await fs.readFile(file, "utf8");
    const { meta, body } = parseFrontmatter(raw);
    return {
      slug,
      title: meta.title ?? slug,
      date: meta.date ?? "",
      summary: meta.summary ?? "",
      body,
    };
  } catch {
    return null;
  }
}

export async function listSlugs(locale: string): Promise<string[]> {
  const posts = await listPosts(locale);
  return posts.map((p) => p.slug);
}
