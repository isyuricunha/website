'use client'

import { Toaster } from '@isyuricunha/ui'

import { mountSiteStarfield } from '@isyuricunha/ui/effects/starfield'

type ProvidesProps = {
  children: React.ReactNode
}

const Providers = (props: ProvidesProps) => {
  const { children } = props

  return (
    <>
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
    </>
  )
}

export default Providers
