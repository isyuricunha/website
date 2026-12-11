'use client'

import { flags } from '@isyuricunha/env'
import { useTranslations } from '@isyuricunha/i18n/client'
import { useMemo } from 'react'

import NowPlaying from './now-playing'

const BrutalistFooter = () => {
  const t = useTranslations()
  const currentYear = useMemo(() => new Date().getFullYear(), [])

  return (
    <footer className='bx-footer'>
      {flags.lastfm ? <NowPlaying /> : null}
      <a className='bx-footer-cta' href='mailto:me@yuricunha.com'>
        {t('layout.lets-talk')}
      </a>
      <div className='bx-footer-row'>
        <span>&#169; {currentYear} Yuri Cunha</span>
        <div className='bx-footer-links'>
          <a href='https://github.com/isyuricunha'>GitHub</a>
          <a href='https://x.com/isyuricunha'>X</a>
          <a href='mailto:me@yuricunha.com'>Email</a>
        </div>
      </div>
    </footer>
  )
}

export default BrutalistFooter
