import Image from 'next/image'
import type { Movie } from '@/lib/types'
import { IMG } from '@/lib/format'

/** 架空作品用のキーアート (CSS だけで描く) */
function SampleArt({ m, big }: { m: Movie; big?: boolean }) {
  const s = m.sample!
  const [c1, c2, c3] = s.hue
  const len = [...m.title].length
  const fs = len <= 3 ? 44 : len <= 4 ? 38 : len <= 5 ? 32 : len <= 6 ? 27 : 22
  const style = {
    '--c1': c1, '--c2': c2, '--c3': c3, '--lx': s.lx, '--fs': `${fs}px`, '--tc': s.font === 3 ? c1 : '#fff',
  } as React.CSSProperties
  return (
    <div className={`art${big ? ' big' : ''}`} style={style} aria-hidden="true">
      <span className="rays" />
      <svg viewBox="0 0 400 120" preserveAspectRatio="none">
        <path d="M0 120V70l50-28 46 30 60-46 58 40 40-18 66 34 80-26v64z" fill="#000" opacity=".45" />
        <path d="M0 120V92l70-24 60 22 70-30 60 30 70-16 70 18v28z" fill="#000" opacity=".75" />
      </svg>
      <span className={`logo-t f${s.font}`}>{m.title}</span>
      <span className="grain" />
    </div>
  )
}

/** 作品のビジュアル: TMDB の背景画像 → ポスター → 架空作品アート → タイトルのみ */
export function Backdrop({ m, big, preload, sizes }: { m: Movie; big?: boolean; preload?: boolean; sizes: string }) {
  if (m.sample) return <SampleArt m={m} big={big} />
  const path = m.backdropPath ?? m.posterPath
  if (!path) return <div className="noimg">{m.title}</div>
  return (
    <Image
      src={`${IMG}${big ? 'w1280' : 'w780'}${path}`}
      alt=""
      fill
      sizes={sizes}
      preload={preload}
    />
  )
}
