'use client'

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import type { Movie, Profile } from '@/lib/types'
import { getBrowserSupabase } from '@/lib/supabase/client'
import { fetchLikedMovies, getProfile, likeMovie, unlikeMovie } from '@/lib/supabase/data'
import { localList, slim } from '@/lib/localList'

export interface SearchState {
  q: string
  items: Movie[]
  loading: boolean
}

interface AppState {
  user: User | null
  profile: Profile | null
  authEnabled: boolean
  signIn: () => Promise<void>
  signOut: () => Promise<void>
  reloadProfile: () => Promise<void>
  watchlist: Movie[]
  inList: (id: string) => boolean
  toggleList: (m: Movie) => Promise<void>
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

/** サーバー (Supabase) に保存できるのは TMDB の実作品だけ */
const isRemote = (id: string) => /^\d+$/.test(id)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const supabase = getBrowserSupabase()

  /* ---------- toast ---------- */
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToastMsg(null), 2400)
  }, [])

  /* ---------- auth ---------- */
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [remoteList, setRemoteList] = useState<Movie[]>([])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser((prev) => (prev?.id === u?.id ? prev : u))
      if (!u) {
        setProfile(null)
        setRemoteList([])
        return
      }
      // onAuthStateChange の中で Supabase を await すると詰まるので次のタスクに回す
      setTimeout(() => {
        getProfile(supabase, u.id).then(setProfile).catch(console.error)
        fetchLikedMovies(supabase, u.id).then(setRemoteList).catch(console.error)
      }, 0)
    })
    return () => data.subscription.unsubscribe()
  }, [supabase])

  const signIn = useCallback(async () => {
    if (!supabase) {
      toast('ログインは Supabase の環境変数を設定すると利用できます')
      return
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${location.origin}/auth/callback` },
    })
    if (error) toast('ログインに失敗しました')
  }, [supabase, toast])

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut()
    toast('ログアウトしました')
    router.push('/')
    router.refresh()
  }, [supabase, router, toast])

  const reloadProfile = useCallback(async () => {
    if (supabase && user) setProfile(await getProfile(supabase, user.id))
  }, [supabase, user])

  /* ---------- watchlist ---------- */
  const local = useSyncExternalStore(localList.subscribe, localList.getSnapshot, localList.getServerSnapshot)
  // ログイン中: 実作品は Supabase、サンプル作品はローカル
  const watchlist = useMemo(
    () => (user ? [...remoteList, ...local.filter((m) => !isRemote(m.id))] : local),
    [user, remoteList, local],
  )
  const ids = useMemo(() => new Set(watchlist.map((m) => m.id)), [watchlist])
  const inList = useCallback((id: string) => ids.has(id), [ids])

  const toggleList = useCallback(
    async (m: Movie) => {
      const adding = !ids.has(m.id)
      const msg = adding ? `「${m.title}」をマイリストに追加しました` : `「${m.title}」をマイリストから外しました`
      if (user && supabase && isRemote(m.id)) {
        const prev = remoteList
        setRemoteList(adding ? [...prev, slim(m)] : prev.filter((x) => x.id !== m.id))
        try {
          await (adding ? likeMovie(supabase, user.id, m) : unlikeMovie(supabase, user.id, m))
          toast(msg)
        } catch (err) {
          console.error(err)
          setRemoteList(prev)
          toast('マイリストを更新できませんでした')
        }
        return
      }
      const cur = localList.getSnapshot()
      localList.set(adding ? [...cur, slim(m)] : cur.filter((x) => x.id !== m.id))
      toast(msg)
    },
    [ids, user, supabase, remoteList, toast],
  )

  /* ---------- modal / search ---------- */
  const [current, setCurrent] = useState<Movie | null>(null)
  const openMovie = useCallback((m: Movie) => setCurrent(m), [])
  const closeMovie = useCallback(() => setCurrent(null), [])
  const [search, setSearch] = useState<SearchState | null>(null)

  const value: AppState = {
    user, profile, authEnabled: !!supabase, signIn, signOut, reloadProfile,
    watchlist, inList, toggleList,
    current, openMovie, closeMovie,
    toast, toastMsg,
    search, setSearch,
  }
  return <Ctx value={value}>{children}</Ctx>
}
