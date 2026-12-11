import AnnouncementToast from './announcement-toast'
import BrutalistFooter from './layout/brutalist-footer'
import BrutalistHeader from './layout/brutalist-header'

type MainLayoutProps = {
  children: React.ReactNode
}

const MainLayout = (props: MainLayoutProps) => {
  const { children } = props

  return (
    <div className='bx-site'>
      <BrutalistHeader />
      <main id='skip-nav' className='flex-1'>
        {children}
      </main>
      <BrutalistFooter />
      <AnnouncementToast />
    </div>
  )
}

export default MainLayout
