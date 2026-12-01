'use client'

import { createContext, use, useCallback, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import type { Movie } from '@/lib/types'
import { localList, slim } from '@/lib/localList'
import { DICT, LANG_COOKIE, type Dict, type Lang } from '@/lib/i18n'

export interface SearchState {
  q: string
  items: Movie[]
  loading: boolean
}

interface AppState {
  lang: Lang
  t: Dict
  setLang: (l: Lang) => void
  watchlist: Movie[]
  inList: (id: string) => boolean
  toggleList: (m: Movie) => void
  current: Movie | null
  openMovie: (m: Movie) => void
  closeMovie: () => void
  toast: (msg: string) => void
  toastMsg: string | null
  search: SearchState | null
  setSearch: (s: SearchState | null) => void
}

const Ctx = createContext<AppState | null>(null)

export function useApp() {
  const v = use(Ctx)
  if (!v) throw new Error('useApp must be used within <AppProvider>')
  return v
}

export function AppProvider({ children, initialLang }: { children: React.ReactNode; initialLang: Lang }) {
  const router = useRouter()
  const [lang, setLangState] = useState<Lang>(initialLang)
  const t = DICT[lang]

  /* ---------- toast ---------- */
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400)
  }, [])

  /* ---------- watchlist (ブラウザの localStorage に保存) ---------- */
  const watchlist = useSyncExternalStore(localList.subscribe, localList.getSnapshot, localList.getServerSnapshot)
  const ids = useMemo(() => new Set(watchlist.map((m) => m.id)), [watchlist])
  const inList = useCallback((id: string) => ids.has(id), [ids])

  const toggleList = useCallback(
    (m: Movie) => {
      const adding = !ids.has(m.id)
      const cur = localList.getSnapshot()
      localList.set(adding ? [...cur, slim(m)] : cur.filter((x) => x.id !== m.id))
      toast(adding ? t.toast.added(m.title) : t.toast.removed(m.title))
    },
    [ids, toast, t],
  )

  /* ---------- modal / search ---------- */
  const [current, setCurrent] = useState<Movie | null>(null)
  const openMovie = useCallback((m: Movie) => setCurrent(m), [])
  const closeMovie = useCallback(() => setCurrent(null), [])
  const [search, setSearch] = useState<SearchState | null>(null)

  /* ---------- language ---------- */
  const setLang = useCallback(
    (l: Lang) => {
      document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`
      document.documentElement.lang = l
      setLangState(l)
      setSearch(null) // 検索結果は前の言語のままなので捨てる
      router.refresh() // サーバー側で TMDB を新しい言語で取り直す
    },
    [router],
  )

  const value: AppState = {
    lang, t, setLang,
    watchlist, inList, toggleList,
    current, openMovie, closeMovie,
    toast, toastMsg,
    search, setSearch,
  }
  return <Ctx value={value}>{children}</Ctx>
}
