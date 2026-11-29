'use client'

import { useEffect, useRef } from 'react'
import type { Movie } from '@/lib/types'
import { MovieCard, type CardOpts } from './MovieCard'
import { ChevronIcon } from './icons'
import { useApp } from './AppProvider'

interface Props {
  id: string
  title: string
  sub?: string
  items: Movie[]
  opts?: (m: Movie, i: number) => CardOpts
  /** スクロールでのフェードインを使わず最初から表示 */
  instant?: boolean
  emptyText?: string
}

export function MovieRow({ id, title, sub, items, opts, instant, emptyText }: Props) {
  const { t } = useApp()
  const sec = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sec.current
    if (!el || instant) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      }),
      { rootMargin: '0px 0px -5% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [instant])

  const scroll = (d: -1 | 1) => {
    const t = track.current
    t?.scrollBy({ left: t.clientWidth * 0.9 * d, behavior: 'smooth' })
  }

  return (
    <section ref={sec} className={`row${instant ? ' in' : ''}`} id={id} aria-labelledby={`${id}-h`}>
      <div className="row-head">
        <h2 id={`${id}-h`}>{title}{sub && <small>{sub}</small>}</h2>
        {items.length > 0 && (
          <div className="row-nav">
            <button type="button" aria-label={t.prev} onClick={() => scroll(-1)}><ChevronIcon dir={-1} /></button>
            <button type="button" aria-label={t.next} onClick={() => scroll(1)}><ChevronIcon dir={1} /></button>
          </div>
        )}
      </div>
      {items.length ? (
        <div className="track" ref={track}>
          {items.map((m, i) => <MovieCard key={m.id} m={m} {...opts?.(m, i)} />)}
        </div>
      ) : (
        <div className="empty">{emptyText ?? t.empty}</div>
      )}
    </section>
  )
}
