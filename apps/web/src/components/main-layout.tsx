import { cn } from '@isyuricunha/utils'

import AnnouncementToast from './announcement-toast'
import Breadcrumbs from './breadcrumbs'
import BrutalistFooter from './layout/brutalist-footer'
import BrutalistHeader from './layout/brutalist-header'
import Footer from './layout/footer'
import Header from './layout/header'

type MainLayoutProps = {
  children: React.ReactNode
  staticPathname?: string
  // Immersive mode renders the approved brutalist shell (minimal nav,
  // full-bleed content, brutalist footer) used by the home page and the
  // redesigned index pages.
  immersive?: boolean
}

const MainLayout = (props: MainLayoutProps) => {
  const { children, staticPathname, immersive = false } = props

  return (
    <div className={cn(immersive ? 'bx-site' : 'orbita-site')}>
      {immersive ? <BrutalistHeader /> : <Header />}
      <main id='skip-nav' className={cn('flex-1', immersive ? '' : 'orbita-shell pt-24 pb-16')}>
        {immersive ? null : <Breadcrumbs staticPathname={staticPathname} />}
        {children}
      </main>
      {immersive ? <BrutalistFooter /> : <Footer />}
      <AnnouncementToast />
    </div>
  )
}

export default MainLayout
