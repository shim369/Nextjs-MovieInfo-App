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
  const { watchlist, search } = useApp()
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
            title={`「${search.q}」の検索結果`}
            sub={search.loading ? '検索中…' : `${search.items.length}件`}
            items={search.items}
            instant
            emptyText={search.loading ? '検索中…' : '該当する作品が見つかりませんでした。'}
          />
        )}
        {isSample && (
          <p className="notice">TMDB_API_KEY が未設定のため、架空作品のサンプルを表示しています。</p>
        )}
        {cont.length > 0 && (
          <MovieRow
            id="row-cont"
            title="視聴を続ける"
            sub="Continue Watching"
            items={cont}
            opts={(m, i) => {
              const p = PROGRESS[i]
              return { progress: p, side: p >= 50 ? `${p}% 視聴済み` : `残り${Math.round((m.runtime ?? 110) * (1 - p / 100))}分` }
            }}
          />
        )}
        <MovieRow id="row-trend" title="今週のトレンド" sub="Trending This Week" items={trending} opts={(_, i) => ({ rank: i + 1 })} />
        <MovieRow id="row-now" title="新着映画" sub="New Releases" items={now} />
        <MovieRow id="row-pop" title="人気映画" sub="Popular" items={popular} />
        <MovieRow
          id="row-list"
          title="マイリスト"
          sub="My List"
          items={watchlist}
          instant
          emptyText="まだ作品がありません。カードの ＋ で追加できます。"
        />
        {genreRows.map(([genre, items]) => (
          <MovieRow key={genre} id={`row-g-${genre}`} title={genre} sub="Genre Picks" items={items} />
        ))}
      </main>
    </>
  )
}
