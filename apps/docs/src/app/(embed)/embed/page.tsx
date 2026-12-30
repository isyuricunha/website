import { readdirSync } from 'node:fs'
import path from 'node:path'
import { Suspense } from 'react'

import EmbedPreview from './embed-preview'

// These are public demo entry points, not arbitrary modules selected by a request.
const demoRoot = path.join(process.cwd(), 'src/components/demos')

const getDemoNames = () =>
  readdirSync(demoRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap((entry) =>
      readdirSync(path.join(demoRoot, entry.name), { withFileTypes: true })
        .filter((demo) => demo.isFile() && demo.name.endsWith('.tsx'))
        .map((demo) => `${entry.name}/${demo.name.slice(0, -4)}`)
    )

const Page = () => (
  <Suspense fallback={<div role='status'>Loading preview…</div>}>
    <EmbedPreview demoNames={getDemoNames()} />
  </Suspense>
)

export default Page
