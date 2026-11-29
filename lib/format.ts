import type { Lang } from './i18n'

export const fmtDate = (d: string | undefined, lang: Lang = 'ja') => {
  if (!d) return '—'
  const [y, m, dd] = d.split('-').map(Number)
  if (!y || !m || !dd) return '—'
  if (lang === 'ja') return `${y}年${m}月${dd}日`
  return new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(Date.UTC(y, m - 1, dd))
}

export const fmtRating = (r: number | null) => (r == null ? '—' : r.toFixed(1))

export const IMG = 'https://image.tmdb.org/t/p/'
