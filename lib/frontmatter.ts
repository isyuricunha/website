export type FrontmatterValue = string | string[];
export type Frontmatter = Record<string, FrontmatterValue>;

export function parseFrontmatter(raw: string): {
  meta: Frontmatter;
  body: string;
} {
  const meta: Frontmatter = {};
  let body = raw;

  if (raw.startsWith("---")) {
    const end = raw.indexOf("\n---", 3);
    if (end !== -1) {
      const lines = raw.slice(3, end).split("\n");
      body = raw.slice(end + 4);

      let listKey: string | null = null;
      for (const line of lines) {
        const kv = line.match(/^([\w-]+):\s*(.*)$/);
        if (kv) {
          const key = kv[1];
          let value = kv[2].trim();
          if (value === "") {
            meta[key] = [];
            listKey = key;
            continue;
          }
          listKey = null;
          if (
            (value.startsWith("'") && value.endsWith("'")) ||
            (value.startsWith('"') && value.endsWith('"'))
          ) {
            value = value.slice(1, -1);
          }
          meta[key] = value;
        } else if (listKey && /^\s*-\s+/.test(line)) {
          const item = line.replace(/^\s*-\s+/, "").trim();
          const current = meta[listKey];
          if (Array.isArray(current)) {
            current.push(item);
          }
        }
      }
    }
  }

  return { meta, body };
}

export function str(meta: Frontmatter, key: string, fallback = ""): string {
  const value = meta[key];
  return typeof value === "string" ? value : fallback;
}

export function arr(meta: Frontmatter, key: string): string[] {
  const value = meta[key];
  return Array.isArray(value) ? value : [];
}
