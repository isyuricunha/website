'use client'

import { useEffect } from 'react'

// Scroll-linked parallax for the brutalist hero: the sculpture drifts slower
// than the page while the wordmark drifts slower still. Transform-only and
// gated on prefers-reduced-motion.
const HeroParallax = () => {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const object_el = document.querySelector<HTMLElement>('.bx-hero-object')
    const word_el = document.querySelector<HTMLElement>('.bx-hero-word')
    if (!object_el || !word_el) return

    let ticking = false
    const on_scroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(() => {
        const y = scrollY
        if (y < innerHeight * 1.3) {
          object_el.style.transform = `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)`
          word_el.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0)`
        }
        ticking = false
      })
    }

    addEventListener('scroll', on_scroll, { passive: true })
    return () => removeEventListener('scroll', on_scroll)
  }, [])

  return null
}

// Floating cover preview for the work index: appears near the cursor while
// hovering rows that carry a data-cover attribute. Pointer-fine and
// reduced-motion gated; viewport clamped; failed covers retry on re-hover.
const WorkPreview = () => {
  useEffect(() => {
    const preview = document.querySelector<HTMLElement>('#preview')
    const preview_img = preview?.querySelector('img')
    if (!preview || !preview_img) return
    const fine_pointer = matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine_pointer || reduced) return

    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let s = 0.92
    let ts = 0.92
    let raf: number | null = null
    let active = false

    const loop = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      s += (ts - s) * 0.18
      preview.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`
      if (active || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5 || Math.abs(ts - s) > 0.002) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = null
      }
    }

    const start = () => {
      if (raf === null) raf = requestAnimationFrame(loop)
    }

    const place = (e: MouseEvent) => {
      if (getComputedStyle(preview).display === 'none') return
      const w = preview.offsetWidth || 300
      const h = preview.offsetHeight || 225
      const vw = innerWidth
      const vh = innerHeight
      tx = e.clientX - w / 2
      ty = e.clientY - h - 28
      if (ty < 12) ty = e.clientY + 28
      if (tx < 12) tx = 12
      if (tx + w > vw - 12) tx = vw - w - 12
      if (ty + h > vh - 12) ty = vh - h - 12
      start()
    }

    const rows = Array.from(document.querySelectorAll<HTMLAnchorElement>('.bx-work-list a'))
    const cleanups: Array<() => void> = []

    for (const row of rows) {
      const on_enter = (e: MouseEvent) => {
        if (getComputedStyle(preview).display === 'none') return
        const cover = row.dataset.cover
        if (!cover) return
        active = true
        const on_img_error = () => {
          preview.classList.remove('bx-preview-visible')
          preview_img.removeAttribute('src')
          preview_img.removeEventListener('error', on_img_error)
        }
        preview_img.addEventListener('error', on_img_error)
        preview_img.src = cover
        ts = 1
        place(e)
        preview.classList.add('bx-preview-visible')
      }
      const on_move = (e: MouseEvent) => place(e)
      const on_leave = () => {
        active = false
        ts = 0.92
        preview.classList.remove('bx-preview-visible')
        start()
      }
      row.addEventListener('mouseenter', on_enter)
      row.addEventListener('mousemove', on_move)
      row.addEventListener('mouseleave', on_leave)
      cleanups.push(() => {
        row.removeEventListener('mouseenter', on_enter)
        row.removeEventListener('mousemove', on_move)
        row.removeEventListener('mouseleave', on_leave)
      })
    }

    return () => {
      if (raf !== null) cancelAnimationFrame(raf)
      for (const cleanup of cleanups) cleanup()
    }
  }, [])

  return null
}

export { HeroParallax, WorkPreview }
