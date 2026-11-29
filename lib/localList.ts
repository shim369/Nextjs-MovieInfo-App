import type { Movie } from './types'

/** ゲスト用マイリスト (localStorage) を useSyncExternalStore で読むための小さなストア */
const KEY = 'mi_watchlist_v2'
const EMPTY: Movie[] = []
const listeners = new Set<() => void>()
let cacheRaw: string | null = null
let cache: Movie[] = EMPTY

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export const localList = {
  subscribe(fn: () => void) {
    listeners.add(fn)
    const onStorage = (e: StorageEvent) => e.key === KEY && fn()
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(fn)
      window.removeEventListener('storage', onStorage)
    }
  },
  getSnapshot(): Movie[] {
    const raw = read()
    if (raw !== cacheRaw) {
      cacheRaw = raw
      try {
        cache = raw ? (JSON.parse(raw) as Movie[]) : EMPTY
      } catch {
        cache = EMPTY
      }
    }
    return cache
  },
  getServerSnapshot: () => EMPTY,
  set(list: Movie[]) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list))
    } catch {
      // 保存できない環境 (プライベートモード等) ではメモリ上だけで扱う
      cacheRaw = JSON.stringify(list)
      cache = list
    }
    listeners.forEach((fn) => fn())
  },
}

/** localStorage に保存する分だけに絞る */
export const slim = (m: Movie): Movie => ({
  id: m.id,
  title: m.title,
  originalTitle: m.originalTitle,
  overview: m.overview,
  tagline: m.tagline,
  backdropPath: m.backdropPath,
  posterPath: m.posterPath,
  releaseDate: m.releaseDate,
  rating: m.rating,
  genre: m.genre,
  runtime: m.runtime,
  sample: m.sample,
})
