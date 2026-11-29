'use client'

import { useEffect, useRef, useState } from 'react'
import type { Movie, MovieDetail } from '@/lib/types'
import { fmtDate, fmtRating } from '@/lib/format'
import { useApp } from './AppProvider'
import { Backdrop } from './Backdrop'
import { CloseIcon, PlayIcon } from './icons'

type Load = { status: 'loading' } | { status: 'error' } | { status: 'done'; d: MovieDetail }

function Content({ m }: { m: Movie }) {
  const { toggleList, inList, toast, lang, t } = useApp()
  const [load, setLoad] = useState<Load>({ status: 'loading' })

  useEffect(() => {
    const ac = new AbortController()
    fetch(`/api/movies/${encodeURIComponent(m.id)}`, { signal: ac.signal })
      .then((r) => (r.ok ? (r.json() as Promise<MovieDetail>) : Promise.reject(new Error(String(r.status)))))
      .then((d) => setLoad({ status: 'done', d }))
      .catch((err) => {
        if (ac.signal.aborted) return
        console.error(err)
        setLoad({ status: 'error' })
      })
    return () => ac.abort()
  }, [m.id])

  const d = load.status === 'done' ? load.d : null
  const added = inList(m.id)
  const rows: [string, string][] = d
    ? [
        [t.dl.cast, d.cast.join(t.sep) || '—'],
        [t.dl.genre, d.genres.join(t.sep) || '—'],
        [t.dl.runtime, d.runtime ? t.minutes(d.runtime) : '—'],
        [t.dl.release, fmtDate(d.releaseDate, lang)],
        [t.dl.country, d.countries.join(t.sep) || '—'],
      ]
    : []

  return (
    <>
      <div className={`m-media${d?.trailerKey ? ' has-video' : ''}`}>
        {load.status === 'loading' && <div className="m-load">LOADING</div>}
        {load.status === 'error' && <div className="m-load">ERROR</div>}
        {d && (d.trailerKey ? (
          <iframe
            src={`https://www.youtube.com/embed/${encodeURIComponent(d.trailerKey)}`}
            title={t.trailer(d.title)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <Backdrop m={d} sizes="(max-width: 960px) 100vw, 920px" />
        ))}
      </div>
      <div className="m-body">
        <div>
          <h3 className="m-title" id="mTitle">{m.title}</h3>
          <div className="m-en">
            {[d?.originalTitle ?? m.originalTitle, `★ ${fmtRating(d?.rating ?? m.rating)}`].filter(Boolean).join('  ·  ')}
          </div>
          <p className="m-over">{d ? d.overview || t.noOverview : ''}</p>
          <div className="h-btns">
            <button type="button" className="btn btn-gold" onClick={() => toast(t.toast.playDemo)}>
              <PlayIcon />{t.watchNow}
            </button>
            <button type="button" className={`btn btn-ghost${added ? ' added' : ''}`} onClick={() => toggleList(d ?? m)}>
              {added ? t.added : t.addShort}
            </button>
          </div>
        </div>
        <dl className="m-dl">
          {rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
    </>
  )
}

export function MovieModal() {
  const { current, closeMovie, lang, t } = useApp()
  // 閉じるアニメーション中も中身を残すため、最後に開いた作品を覚えておく
  const [shown, setShown] = useState<Movie | null>(null)
  if (current && current !== shown) setShown(current)
  const open = !!current
  const closeBtn = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement as HTMLElement | null
    document.body.classList.add('lock')
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMovie()
    document.addEventListener('keydown', onKey)
    const t = lastFocus
    return () => {
      document.body.classList.remove('lock')
      document.removeEventListener('keydown', onKey)
      t.current?.focus()
    }
  }, [open, closeMovie])

  useEffect(() => {
    if (open) return
    // フェードアウト後に iframe ごと破棄して動画を止める
    const t = setTimeout(() => setShown(null), 400)
    return () => clearTimeout(t)
  }, [open])

  return (
    <div className={`modal${open ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="mTitle" aria-hidden={!open} inert={!open}>
      <div className="modal-bg" onClick={closeMovie} />
      <div className="modal-box">
        <button ref={closeBtn} type="button" className="m-close" aria-label={t.close} onClick={closeMovie}>
          <CloseIcon />
        </button>
        {shown && <Content key={`${shown.id}-${lang}`} m={shown} />}
      </div>
    </div>
  )
}
