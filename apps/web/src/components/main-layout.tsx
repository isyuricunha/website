import Footer from './layout/footer'
import Header from './layout/header'
import Breadcrumbs from './breadcrumbs'
import AnnouncementToast from './announcement-toast'

type MainLayoutProps = {
  children: React.ReactNode
  staticPathname?: string
}

const MainLayout = (props: MainLayoutProps) => {
  const { children, staticPathname } = props

  return (
    <div className='orbita-site'>
      <Header />
      <main id='skip-nav' className='orbita-shell flex-1 pt-24 pb-16'>
        <Breadcrumbs staticPathname={staticPathname} />
        {children}
      </main>
      <Footer />
      <AnnouncementToast />
    </div>
  )
}

export default MainLayout
