import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { discoverLocalizedContentSlugs } from '@/lib/localized-content-slugs'

describe('build-time content route inventory', () => {
  it('indexes canonical MDX slugs per locale and fails conservatively on nested content', () => {
    const directory = mkdtempSync(path.join(tmpdir(), 'content-slugs-'))
    try {
      const routes = path.join(directory, 'routes')
      for (const family of ['blog', 'projects', 'snippet']) {
        mkdirSync(path.join(routes, family, '[slug]'), { recursive: true })
      }

      for (const dir of ['blog/en', 'blog/pt', 'projects/en', 'snippet/en/nested']) {
        mkdirSync(path.join(directory, dir), { recursive: true })
      }
      for (const file of [
        'blog/en/example.mdx',
        'blog/en/notes.txt',
        'blog/pt/exemplo.mdx',
        'projects/en/demo.mdx',
        'snippet/en/visible.mdx',
        'snippet/en/nested/ambiguous.mdx'
      ]) {
        writeFileSync(path.join(directory, file), '')
      }

      expect(discoverLocalizedContentSlugs(directory, routes)).toEqual({
        en: { blog: ['example'], projects: ['demo'] },
        pt: { blog: ['exemplo'] }
      })

      mkdirSync(path.join(routes, 'blog', 'archive'))
      expect(discoverLocalizedContentSlugs(directory, routes)).toEqual({
        en: { projects: ['demo'] }
      })
    } finally {
      rmSync(directory, { recursive: true, force: true })
    }
  })
})
