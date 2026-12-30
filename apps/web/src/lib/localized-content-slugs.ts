import { readdirSync } from 'node:fs'
import path from 'node:path'

const CONTENT_FAMILIES = ['blog', 'projects', 'snippet'] as const

export type LocalizedContentSlugs = Record<string, Record<string, string[]>>

// These three routes generate their params exclusively from repository MDX.
// Do not guess for legacy aliases, user profiles, arbitrary route families,
// nested content or symlinks. Missing/ambiguous discovery keeps the normal
// Next.js routing fallback instead of hiding a valid page.
export function discoverLocalizedContentSlugs(
  contentDirectory: string,
  routeFamiliesDirectory: string
): LocalizedContentSlugs {
  const result: LocalizedContentSlugs = {}
  for (const family of CONTENT_FAMILIES) {
    try {
      // Only apply the shortcut when the route family has exclusively a
      // single dynamic slug directory. A new static sibling or route group
      // must keep normal routing until its behavior is reviewed.
      const routeEntries = readdirSync(path.join(routeFamiliesDirectory, family), {
        withFileTypes: true
      })
      if (
        routeEntries.some((entry) => entry.isSymbolicLink()) ||
        routeEntries.filter((entry) => entry.isDirectory()).length !== 1 ||
        routeEntries.every((entry) => !entry.isDirectory() || entry.name !== '[slug]')
      ) {
        continue
      }

      const familyPath = path.join(contentDirectory, family)
      const locales = readdirSync(familyPath, { withFileTypes: true })
      for (const locale of locales) {
        if (!locale.isDirectory() || locale.isSymbolicLink()) continue
        const entries = readdirSync(path.join(familyPath, locale.name), { withFileTypes: true })
        if (entries.some((entry) => entry.isDirectory() || entry.isSymbolicLink())) continue
        const slugs = entries
          .filter((entry) => entry.isFile() && entry.name.endsWith('.mdx'))
          .map((entry) => entry.name.slice(0, -4))
        if (slugs.length === 0) continue
        const localeSlugs = (result[locale.name] ??= {})
        localeSlugs[family] = slugs.toSorted((a, b) => a.localeCompare(b))
      }
    } catch {
      // A missing or unreadable family is not proof of missing routes.
    }
  }
  return result
}
