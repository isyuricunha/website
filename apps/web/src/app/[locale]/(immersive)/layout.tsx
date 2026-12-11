import type { Viewport } from 'next'

import MainLayout from '@/components/main-layout'

export const viewport: Viewport = { themeColor: '#101010' }

type LayoutProps = {
  children: React.ReactNode
}

const Layout = (props: LayoutProps) => {
  const { children } = props

  return <MainLayout immersive>{children}</MainLayout>
}

export default Layout
