'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import Link from '@/components/link'

import { startOrbita } from './orbita-geometry'

export type OrbitaScene = {
  key: string
  title: string
  label: string
  description: string
  href: string
  action: string
}

type OrbitaProps = {
  scenes: [OrbitaScene, OrbitaScene, OrbitaScene]
  pauseLabel: string
  resumeLabel: string
  galleryLabel: string
}

const tones = ['orbita-intro', 'orbita-yupomo', 'orbita-gitflect']
const reducedMotionQuery = '(prefers-reduced-motion: reduce)'
const sceneEvent = 'orbita-scene-change'
const subscribeMotion = (listener: () => void) => {
  const media = matchMedia(reducedMotionQuery)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}
const subscribeScene = (listener: () => void) => {
  addEventListener('hashchange', listener)
  addEventListener(sceneEvent, listener)
  return () => {
    removeEventListener('hashchange', listener)
    removeEventListener(sceneEvent, listener)
  }
}
const getHash = () => location.hash
const getServerHash = () => ''
const getReducedMotion = () => matchMedia(reducedMotionQuery).matches
const getServerReducedMotion = () => true

export default function Orbita({ scenes, pauseLabel, resumeLabel, galleryLabel }: OrbitaProps) {
  const hash = useSyncExternalStore(subscribeScene, getHash, getServerHash)
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    getReducedMotion,
    getServerReducedMotion
  )
  const [motionOverride, setMotionOverride] = useState<boolean | null>(null)
  const [canvasAvailable, setCanvasAvailable] = useState(false)
  const paused = motionOverride ?? reducedMotion
  const active = Math.max(
    0,
    scenes.findIndex(({ key }) => '#' + key === hash)
  )
  const stageRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<ReturnType<typeof startOrbita>>(undefined)
  const firstTouchRef = useRef<[number, number] | null>(null)
  const scene = scenes[active] ?? scenes[0]

  useEffect(() => {
    if (!canvasRef.current) return
    const instance = startOrbita(canvasRef.current)
    engineRef.current = instance
    setCanvasAvailable(Boolean(instance))
    return () => {
      instance?.dispose()
      engineRef.current = undefined
    }
  }, [])

  useEffect(() => {
    engineRef.current?.scene(active, paused)
  }, [active, paused])

  const pick = (i: number) => {
    const next = scenes[i]
    if (!next || i === active) return
    history.pushState(null, '', '#' + next.key)
    dispatchEvent(new Event(sceneEvent))
  }

  return (
    <section className={`orbita-gallery ${tones[active]}`} aria-label={galleryLabel}>
      <section
        ref={stageRef}
        className='orbita-stage'
        onPointerMove={(event) => {
          if (paused || event.pointerType !== 'mouse' || !stageRef.current) return
          const bounds = stageRef.current.getBoundingClientRect()
          engineRef.current?.pointer(
            (event.clientX - bounds.left) / bounds.width - 0.5,
            (event.clientY - bounds.top) / bounds.height - 0.5
          )
        }}
        onPointerLeave={() => engineRef.current?.pointer(0, 0)}
        onTouchStart={(event) => {
          const touch = event.touches[0]
          firstTouchRef.current =
            touch && event.touches.length === 1 ? [touch.clientX, touch.clientY] : null
        }}
        onTouchCancel={() => {
          firstTouchRef.current = null
        }}
        onTouchEnd={(event) => {
          const touch = event.changedTouches[0]
          if (!touch || !firstTouchRef.current) return
          const dx = touch.clientX - firstTouchRef.current[0]
          const dy = touch.clientY - firstTouchRef.current[1]
          firstTouchRef.current = null
          if (Math.abs(dx) > 54 && Math.abs(dx) > 1.55 * Math.abs(dy))
            pick((active + (dx < 0 ? 1 : 2)) % 3)
        }}
      >
        <div className='orbita-art' aria-hidden='true'>
          <canvas ref={canvasRef} />
        </div>
        <div key={scene.key} className='orbita-copy' data-paused={paused}>
          <span className='orbita-kicker'>{scene.label}</span>
          <h1>
            {active === 0 ? (
              <>
                Yuri <span>Cunha</span>
              </>
            ) : (
              scene.title
            )}
          </h1>
          <p>{scene.description}</p>
          <Link
            href={scene.href}
            className='orbita-action'
            onClick={(event) => {
              if (active !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                return
              event.preventDefault()
              pick(1)
            }}
          >
            {scene.action}
          </Link>
        </div>
      </section>
      <div className='orbita-rail' role='group' aria-label={galleryLabel}>
        {scenes.map((item, index) => (
          <button
            type='button'
            key={item.key}
            data-orbita-scene
            className='orbita-pane'
            aria-pressed={active === index}
            onClick={() => pick(index)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              event.preventDefault()
              const next = (index + (event.key === 'ArrowRight' ? 1 : 2)) % scenes.length
              pick(next)
              const controls =
                event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                  '[data-orbita-scene]'
                )
              controls?.[next]?.focus({ preventScroll: true })
            }}
          >
            <span>
              <small>{item.label}</small>
              {item.title}
            </span>
            <span className='orbita-index' aria-hidden='true'>
              0{index + 1}
            </span>
          </button>
        ))}
        <button
          className='orbita-motion'
          type='button'
          disabled={!canvasAvailable}
          aria-label={paused ? resumeLabel : pauseLabel}
          onClick={() => setMotionOverride(!paused)}
        >
          <svg viewBox='0 0 24 24' fill='none' aria-hidden='true' width='22' height='22'>
            <path
              d={paused ? 'M9 5l10 7-10 7z' : 'M9 5v14m6-14v14'}
              stroke='currentColor'
              strokeWidth='1.5'
              strokeLinecap='round'
            />
          </svg>
        </button>
      </div>
      <span role='status' className='sr-only'>
        {active ? scene.title : ''}
      </span>
    </section>
  )
}
