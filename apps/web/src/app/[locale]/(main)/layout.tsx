import type { Viewport } from 'next'

import MainLayout from '@/components/main-layout'

export const viewport: Viewport = { themeColor: '#08090c' }

type LayoutProps = {
  children: React.ReactNode
}

const Layout = (props: LayoutProps) => {
  const { children } = props

  return <MainLayout>{children}</MainLayout>
}

export default Layout
