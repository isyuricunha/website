'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState, type ComponentType } from 'react'

const DemoPreview = ({ name }: { name: string }) => {
  type PreviewState = { component: ComponentType } | { error: true } | null
  const [preview, setPreview] = useState<PreviewState>(null)

  useEffect(() => {
    let active = true

    // The build-time allowlist has already resolved this to a public demo.
    const loadPreview = async () => {
      try {
        const demoModule: { default: ComponentType } = await import(`@/components/demos/${name}`)
        if (active) setPreview({ component: demoModule.default })
      } catch {
        if (active) setPreview({ error: true })
      }
    }

    void loadPreview()

    return () => {
      active = false
    }
  }, [name])

  if (!preview) return <div role='status'>Loading preview…</div>
  if ('error' in preview) return <div role='alert'>Error: Preview unavailable</div>

  const Component = preview.component

  return <Component />
}

const EmbedPreview = ({ demoNames }: { demoNames: string[] }) => {
  const searchParams = useSearchParams()
  const names = searchParams.getAll('component')
  const name = names[0]

  if (!name || names.length !== 1 || !demoNames.includes(name)) {
    return <div role='alert'>Error: Invalid component name</div>
  }

  return <DemoPreview key={name} name={name} />
}

export default EmbedPreview
