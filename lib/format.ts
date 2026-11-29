export const fmtDate = (d?: string) => {
  if (!d) return '—'
  const [y, m, dd] = d.split('-')
  if (!y || !m || !dd) return '—'
  return `${y}年${Number(m)}月${Number(dd)}日`
}

export const fmtRating = (r: number | null) => (r == null ? '—' : r.toFixed(1))

export const IMG = 'https://image.tmdb.org/t/p/'
