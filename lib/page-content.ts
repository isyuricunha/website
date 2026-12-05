import fs from "node:fs/promises";
import path from "node:path";

const CONTENT_DIR = path.join(process.cwd(), "content", "pages");

export async function readPageMdx(
  locale: string,
  slug: string,
): Promise<string> {
  const file = path.join(CONTENT_DIR, locale, `${slug}.mdx`);
  const raw = await fs.readFile(file, "utf8");

  let body = raw;
  if (body.startsWith("---")) {
    const end = body.indexOf("\n---", 3);
    if (end !== -1) {
      body = body.slice(end + 4);
    }
  }

  return body;
}
