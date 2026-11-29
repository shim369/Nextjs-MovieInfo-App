'use client'

import type { Movie } from '@/lib/types'
import { fmtRating } from '@/lib/format'
import { useApp } from './AppProvider'
import { Backdrop } from './Backdrop'
import { CheckIcon, PlayIcon, PlusIcon } from './icons'

export interface CardOpts {
  rank?: number
  progress?: number
  side?: string
}

export function MovieCard({ m, rank, progress, side }: { m: Movie } & CardOpts) {
  const { openMovie, toggleList, inList, t } = useApp()
  const added = inList(m.id)
  return (
    <div
      className="card"
      role="button"
      tabIndex={0}
      aria-label={t.detailsOf(m.title)}
      onClick={() => openMovie(m)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openMovie(m)
        }
      }}
    >
      <Backdrop m={m} sizes="(max-width: 700px) 70vw, 340px" />
      {rank != null && <span className="rank">{rank}</span>}
      {progress != null && (
        <div className="c-bar"><i style={{ width: `${progress}%` }} /></div>
      )}
      <div className="c-foot">
        <span className="c-title">{m.title}</span>
        <span className="c-side">
          {side ?? (<><span className="s">★</span> {fmtRating(m.rating)}</>)}
        </span>
      </div>
      <div className="c-hover">
        <button type="button" tabIndex={-1} title={t.details} aria-hidden="true"><PlayIcon /></button>
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          title={added ? t.listRemove : t.listAdd}
          className={added ? 'added' : undefined}
          onClick={(e) => {
            e.stopPropagation()
            toggleList(m)
          }}
        >
          {added ? <CheckIcon /> : <PlusIcon />}
        </button>
      </div>
    </div>
  )
}
