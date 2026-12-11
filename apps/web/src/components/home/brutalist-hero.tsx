import Image from 'next/image'

import { HeroParallax } from '@/components/brutalist-effects'

type BrutalistHeroProps = {
  role: string
}

const BrutalistHero = ({ role }: BrutalistHeroProps) => {
  return (
    <header className='bx-hero'>
      <div className='bx-hero-object' aria-hidden='true'>
        <Image
          src='/images/home/hero-tux.webp'
          alt=''
          width={1600}
          height={1600}
          priority
          sizes='(max-width: 720px) 100vw, 820px'
        />
      </div>
      <h1 className='bx-hero-word' aria-label='Yuri'>
        <span>Y</span>
        <span>U</span>
        <span>R</span>
        <span>I</span>
      </h1>
      <p className='bx-hero-role'>({role})</p>
      <div className='bx-scroll-hint' aria-hidden='true' />
      <HeroParallax />
    </header>
  )
}

export default BrutalistHero
