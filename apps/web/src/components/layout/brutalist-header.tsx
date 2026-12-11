'use client'

import { useTranslations } from '@isyuricunha/i18n/client'
import { LayoutDashboard } from 'lucide-react'
import { useRouter } from '@isyuricunha/i18n/routing'

import { useSession } from '@/lib/auth-client'

import CommandMenu from '@/components/command-menu'
import SiteSearch from '@/components/site-search'

import Link from '../link'

import AccountDropdown from './account-dropdown'
import LocaleSwitcher from './locale-switcher'
import MobileNav from './mobile-nav'
import NotificationsDropdown from './notifications-dropdown'

const BRUTALIST_NAV_LINKS = [
  { href: '/projects', key: 'projects' },
  { href: '/about', key: 'about' },
  { href: '/blog', key: 'blog' }
] as const

const BrutalistHeader = () => {
  const t = useTranslations()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const is_admin = !isPending && session?.user.role === 'admin'

  return (
    <header className='bx-header fixed inset-x-0 top-0 z-40'>
      <div className='flex items-center justify-between gap-3 px-[var(--bx-pad)] py-[22px]'>
        <a href='#skip-nav' className='bx-skip-link'>
          <span>{t('layout.skip-to-main-content')}</span>
        </a>
        <Link href='/' className='bx-nav-mark' aria-label={t('layout.home')}>
          YC{' '}
          <span className='bx-dia' aria-hidden='true'>
            &#9670;
          </span>
        </Link>
        <nav
          className='bx-nav-links hidden items-center gap-6 sm:flex'
          aria-label={t('layout.navigation')}
        >
          {BRUTALIST_NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className='bx-nav-link'>
              {t(`layout.${link.key}`)}
            </Link>
          ))}
        </nav>
        <div className='flex min-w-0 flex-1 items-center justify-end gap-1 sm:gap-2'>
          <div className='hidden w-56 shrink-0 md:block'>
            <SiteSearch />
          </div>
          {is_admin ? (
            <button
              type='button'
              className='bx-icon-button'
              aria-label={t('layout.admin')}
              title={t('layout.admin')}
              onClick={() => router.push('/admin')}
            >
              <LayoutDashboard className='size-4' />
            </button>
          ) : null}
          <NotificationsDropdown />
          <LocaleSwitcher />
          <AccountDropdown />
          <CommandMenu />
          <a className='bx-nav-link hidden md:inline-flex' href='mailto:me@yuricunha.com'>
            {t('layout.lets-chat')}
          </a>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}

export default BrutalistHeader
