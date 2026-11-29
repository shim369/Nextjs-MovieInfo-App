'use client'

import { useEffect, useMemo, useRef } from 'react'
import type { HomeLists, Movie } from '@/lib/types'
import { useApp } from './AppProvider'
import { Hero } from './Hero'
import { MovieRow } from './MovieRow'

/** 「視聴を続ける」のデモ用進捗 */
const PROGRESS = [62, 25, 80, 40]

export function HomeClient({ lists }: { lists: HomeLists }) {
  const { now, popular, trending, isSample } = lists
  const { watchlist, search, t } = useApp()
  const rowsRef = useRef<HTMLElement>(null)

  const cont = useMemo(() => [...now.slice(3, 5), ...popular.slice(4, 6)], [now, popular])

  const genreRows = useMemo(() => {
    const g = new Map<string, Movie[]>()
    const seen = new Set<string>()
    for (const m of [...now, ...popular]) {
      if (seen.has(m.id)) continue
      seen.add(m.id)
      g.set(m.genre, [...(g.get(m.genre) ?? []), m])
    }
    return [...g.entries()].filter(([, v]) => v.length >= 3).slice(0, 2)
  }, [now, popular])

  // 検索したら結果の行までスクロール
  const q = search?.q
  useEffect(() => {
    if (!q || !rowsRef.current) return
    window.scrollTo({ top: rowsRef.current.offsetTop - 90, behavior: 'smooth' })
  }, [q])

  return (
    <>
      <Hero items={now.slice(0, 5)} />
      <main className="rows" id="rows" ref={rowsRef}>
        {search && (
          <MovieRow
            id="row-search"
            title={t.searchTitle(search.q)}
            sub={search.loading ? t.searching : t.count(search.items.length)}
            items={search.items}
            instant
            emptyText={search.loading ? t.searching : t.notFoundSearch}
          />
        )}
        {isSample && (
          <p className="notice">{t.sampleNotice}</p>
        )}
        {cont.length > 0 && (
          <MovieRow
            id="row-cont"
            title={t.rows.cont[0]}
            sub={t.rows.cont[1]}
            items={cont}
            opts={(m, i) => {
              const p = PROGRESS[i]
              return { progress: p, side: p >= 50 ? t.watched(p) : t.left(Math.round((m.runtime ?? 110) * (1 - p / 100))) }
            }}
          />
        )}
        <MovieRow id="row-trend" title={t.rows.trend[0]} sub={t.rows.trend[1]} items={trending} opts={(_, i) => ({ rank: i + 1 })} />
        <MovieRow id="row-now" title={t.rows.now[0]} sub={t.rows.now[1]} items={now} />
        <MovieRow id="row-pop" title={t.rows.pop[0]} sub={t.rows.pop[1]} items={popular} />
        <MovieRow
          id="row-list"
          title={t.rows.list[0]}
          sub={t.rows.list[1]}
          items={watchlist}
          instant
          emptyText={t.emptyList}
        />
        {genreRows.map(([genre, items]) => (
          <MovieRow key={genre} id={`row-g-${genre}`} title={genre} sub={t.rows.genre} items={items} />
        ))}
      </main>
    </>
  )
}
