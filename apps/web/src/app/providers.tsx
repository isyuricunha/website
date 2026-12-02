'use client'

import { Toaster, TooltipProvider } from '@isyuricunha/ui'
import { mountSiteStarfield } from '@isyuricunha/ui/effects/starfield'
import { useSelectedLayoutSegments } from 'next/navigation'

import { TRPCReactProvider } from '@/trpc/react'

type ProvidesProps = {
  children: React.ReactNode
}

const SiteStarfield = () => {
  const [section, slug] = useSelectedLayoutSegments().filter((segment) => !segment.startsWith('('))

  // Keep article pages still without starting the background animation.
  if (section === 'blog' && slug) return null

  return (
    <div
      ref={mountSiteStarfield}
      className='site-starfield'
      data-testid='site-starfield'
      aria-hidden='true'
    />
  )
}

const Providers = (props: ProvidesProps) => {
  const { children } = props

  return (
    <TRPCReactProvider>
      <TooltipProvider>
        <SiteStarfield />
        {children}
        <Toaster
          toastOptions={{
            duration: 2500
          }}
          visibleToasts={5}
          expand
        />
      </TooltipProvider>
    </TRPCReactProvider>
  )
}

export default Providers
