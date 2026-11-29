'use client'

import { useRef, useState } from 'react'
import type { Movie } from '@/lib/types'
import { fmtDate, fmtRating } from '@/lib/format'
import { useApp } from './AppProvider'
import { Backdrop } from './Backdrop'
import { PlayIcon } from './icons'

export function Hero({ items }: { items: Movie[] }) {
  const { openMovie, toggleList, inList } = useApp()
  const [index, setIndex] = useState(0) // 表示中のスライド
  const [textIndex, setTextIndex] = useState(0) // テキストは少し遅れて切り替える
  const [out, setOut] = useState(false)
  const [cycle, setCycle] = useState(0) // プログレスバーのアニメーションを最初から流し直す
  const hover = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  if (!items.length) return null

  const go = (n: number) => {
    const next = (n + items.length) % items.length
    setIndex(next)
    setCycle((c) => c + 1)
    setOut(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setTextIndex(next)
      setOut(false)
    }, 350)
  }

  const m = items[textIndex]
  const useEn = !!m.sample && !!m.originalTitle
  const added = inList(m.id)

  return (
    <section
      className="hero"
      id="home"
      aria-label="注目作品"
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
    >
      {items.map((it, k) => (
        <div key={it.id} className={`h-slide${k === index ? ' on' : ''}`} aria-hidden={k !== index}>
          <div className="h-bg">
            <Backdrop m={it} big preload={k === 0} sizes="(max-width: 700px) 100vw, 78vw" />
          </div>
        </div>
      ))}

      <div className="h-copy">
        <div className={`h-swap${out ? ' out' : ''}`} aria-live="polite">
          <div className="h-kick"><i /><span>{useEn ? m.title : 'Featured'}</span></div>
          <h1 className={`h-title${useEn ? '' : ' jp'}`}>{useEn ? m.originalTitle : m.title}</h1>
          <p className="h-tag">{m.tagline || m.overview.slice(0, 46)}</p>
          <div className="h-meta">
            <span className="star">★ {fmtRating(m.rating)}</span>
            <span className="dot" />
            <span>{m.genre}</span>
            <span className="dot" />
            <span>{fmtDate(m.releaseDate)}</span>
            {m.runtime ? (<><span className="dot" /><span>{m.runtime}分</span></>) : null}
          </div>
        </div>
        <div className="h-btns">
          <button type="button" className="btn btn-gold" onClick={() => openMovie(items[index])}>
            <PlayIcon />Watch Now
          </button>
          <button type="button" className={`btn btn-ghost${added ? ' added' : ''}`} onClick={() => toggleList(m)}>
            {added ? '✓ マイリスト追加済み' : '＋ Add to Watchlist'}
          </button>
        </div>
      </div>

      <div className="h-dots">
        {items.map((it, k) => (
          <button
            key={it.id}
            type="button"
            className={k === index ? 'on' : undefined}
            aria-label={`注目作品 ${k + 1}`}
            aria-current={k === index}
            onClick={() => go(k)}
          >
            <i
              key={k === index ? cycle : undefined}
              onAnimationEnd={() => {
                if (!hover.current) go(index + 1)
              }}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
