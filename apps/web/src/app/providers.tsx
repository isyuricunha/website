'use client'

import { Toaster, TooltipProvider } from '@isyuricunha/ui'

import { TRPCReactProvider } from '@/trpc/react'

import { mountSiteStarfield } from '@isyuricunha/ui/effects/starfield'

type ProvidesProps = {
  children: React.ReactNode
}

const Providers = (props: ProvidesProps) => {
  const { children } = props

  return (
    <TRPCReactProvider>
      <TooltipProvider>
        <div
          ref={mountSiteStarfield}
          className='site-starfield'
          data-testid='site-starfield'
          aria-hidden='true'
        />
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
