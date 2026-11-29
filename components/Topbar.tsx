'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import type { Movie } from '@/lib/types'
import { useApp } from './AppProvider'
import { SearchIcon } from './icons'

const NAV = [
  { href: '/', id: 'home', label: 'Home' },
  { href: '/#row-trend', id: 'row-trend', label: 'Trending' },
  { href: '/#row-now', id: 'row-now', label: 'New' },
  { href: '/#row-pop', id: 'row-pop', label: 'Popular' },
  { href: '/#row-list', id: 'row-list', label: 'My List' },
]

export function Topbar() {
  const { user, profile, signIn, setSearch, toast, lang, setLang, t } = useApp()
  const pathname = usePathname()
  const router = useRouter()
  const isHome = pathname === '/'
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const reqId = useRef(0)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // スクロール位置に合わせてナビの現在地を更新
  useEffect(() => {
    if (!isHome) return
    const spy = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    const observeAll = () => NAV.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) spy.observe(el)
    })
    observeAll()
    // マイリスト行などは後から描画されるので DOM の変化も拾う
    const mo = new MutationObserver(observeAll)
    const rows = document.getElementById('rows')
    if (rows) mo.observe(rows, { childList: true })
    return () => {
      spy.disconnect()
      mo.disconnect()
    }
  }, [isHome])

  const runSearch = async (term: string) => {
    const id = ++reqId.current
    if (!term) {
      setSearch(null)
      return
    }
    if (!isHome) router.push('/')
    setSearch({ q: term, items: [], loading: true })
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`)
      if (!res.ok) throw new Error(String(res.status))
      const items = (await res.json()) as Movie[]
      if (id === reqId.current) setSearch({ q: term, items, loading: false })
    } catch (err) {
      console.error(err)
      if (id === reqId.current) {
        setSearch(null)
        toast(t.toast.searchFail)
      }
    }
  }

  const toggleSearch = () => {
    const next = !open
    setOpen(next)
    if (next) input.current?.focus()
    else {
      setQ('')
      clearTimeout(timer.current)
      runSearch('')
    }
  }

  const name = profile?.nickname || user?.user_metadata?.full_name || user?.email || t.user
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url

  return (
    <header className={`topbar${scrolled ? ' scrolled' : ''}${isHome ? '' : ' solid'}`}>
      <Link href="/" className="logo">MOVIE INFO</Link>
      <nav className="pill" aria-label={t.mainNav}>
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} className={isHome && active === n.id ? 'on' : undefined}>
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="right">
        <button
          type="button"
          className="lang"
          onClick={() => setLang(lang === 'ja' ? 'en' : 'ja')}
          aria-label={t.switchTo}
          title={t.switchTo}
        >
          <span className={lang === 'ja' ? 'on' : undefined}>JA</span>
          <span className={lang === 'en' ? 'on' : undefined}>EN</span>
        </button>
        {user ? (
          <Link href={`/user/${user.id}`} className="user" aria-label={t.mypage}>
            <span className="avatar">
              {/* eslint-disable-next-line @next/next/no-img-element -- Supabase/Google の任意ホストの画像 */}
              {avatarUrl ? <img src={avatarUrl} alt="" referrerPolicy="no-referrer" /> : [...name][0]}
            </span>
            <div><small>{t.mypage}</small><b>{name}</b></div>
          </Link>
        ) : (
          <button type="button" className="user" onClick={signIn} aria-label={t.loginGoogle}>
            <span className="avatar">G</span>
            <div><small>{t.guest}</small><b>{t.login}</b></div>
          </button>
        )}
        <form className={`search${open ? ' open' : ''}`} role="search" onSubmit={(e) => {
          e.preventDefault()
          clearTimeout(timer.current)
          runSearch(q.trim())
        }}>
          <input
            ref={input}
            type="search"
            placeholder={t.searchPh}
            aria-label={t.search}
            autoComplete="off"
            value={q}
            tabIndex={open ? 0 : -1}
            onChange={(e) => {
              const v = e.target.value
              setQ(v)
              clearTimeout(timer.current)
              timer.current = setTimeout(() => runSearch(v.trim()), 350)
            }}
          />
          <button type="button" className="search-btn" aria-label={open ? t.searchClose : t.searchOpen} aria-expanded={open} onClick={toggleSearch}>
            <SearchIcon />
          </button>
        </form>
      </div>
    </header>
  )
}
