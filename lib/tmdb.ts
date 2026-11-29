import 'server-only'
import type { HomeLists, Movie, MovieDetail } from './types'
import { tmdbLanguage, type Lang } from './i18n'
import { findSample, sampleLists, searchSample } from './sample'

const API = 'https://api.themoviedb.org/3/'
const key = () => process.env.TMDB_API_KEY

export const hasTmdbKey = () => Boolean(key())

/* ---------- TMDB レスポンス型 (使う項目のみ) ---------- */
interface TmdbMovie {
  id: number
  title: string
  original_title: string
  overview: string
  backdrop_path: string | null
  poster_path: string | null
  release_date: string
  vote_average: number
  genre_ids?: number[]
}
interface TmdbDetail extends TmdbMovie {
  tagline: string | null
  runtime: number | null
  genres: { id: number; name: string }[]
  production_countries: { name: string }[]
  credits?: { cast: { name: string }[] }
  videos?: { results: { key: string; site: string; type: string; iso_639_1?: string }[] }
}
type Page<T> = { results: T[] }

async function tmdb<T>(path: string, lang: Lang, params: Record<string, string> = {}, revalidate = 3600): Promise<T> {
  const qs = new URLSearchParams({ api_key: key() ?? '', language: tmdbLanguage(lang), ...params })
  const res = await fetch(`${API}${path}?${qs}`, { next: { revalidate } })
  if (!res.ok) throw new Error(`TMDB ${path} ${res.status}`)
  return res.json() as Promise<T>
}

const rating = (v: number) => (v ? Number((v / 2).toFixed(1)) : null)
const fallbackGenre = (lang: Lang) => (lang === 'en' ? 'Movie' : '映画')

const toMovie = (m: TmdbMovie, genres: Record<number, string>, lang: Lang): Movie => ({
  id: String(m.id),
  title: m.title,
  originalTitle: m.original_title,
  overview: m.overview,
  backdropPath: m.backdrop_path,
  posterPath: m.poster_path,
  releaseDate: m.release_date,
  rating: rating(m.vote_average),
  genre: (m.genre_ids?.[0] != null && genres[m.genre_ids[0]]) || fallbackGenre(lang),
})

async function genreMap(lang: Lang) {
  const g = await tmdb<{ genres: { id: number; name: string }[] }>('genre/movie/list', lang, {}, 86400)
  return Object.fromEntries(g.genres.map((x) => [x.id, x.name])) as Record<number, string>
}

export async function getHomeLists(lang: Lang): Promise<HomeLists> {
  if (!hasTmdbKey()) return { ...sampleLists(lang), isSample: true }
  const [now, popular, trending, genres] = await Promise.all([
    tmdb<Page<TmdbMovie>>('movie/now_playing', lang, { page: '1' }),
    tmdb<Page<TmdbMovie>>('movie/popular', lang, { page: '1' }),
    tmdb<Page<TmdbMovie>>('trending/movie/week', lang),
    genreMap(lang),
  ])
  const map = (list: TmdbMovie[]) => list.map((m) => toMovie(m, genres, lang))
  return {
    now: map(now.results),
    popular: map(popular.results),
    trending: map(trending.results.slice(0, 10)),
    isSample: false,
  }
}

export async function getMovieDetail(id: string, lang: Lang): Promise<MovieDetail | null> {
  if (id.startsWith('demo-')) return findSample(id, lang) ?? null
  if (!hasTmdbKey() || !/^\d+$/.test(id)) return null
  // 予告編は表示言語のものを優先し、無ければ英語のものを使う
  const d = await tmdb<TmdbDetail>(`movie/${id}`, lang, {
    append_to_response: 'videos,credits',
    include_video_language: lang === 'en' ? 'en,null' : 'ja,en,null',
  })
  const genres = d.genres.map((g) => g.name)
  const trailers = (d.videos?.results ?? []).filter((v) => v.site === 'YouTube' && v.type === 'Trailer')
  const trailer = trailers.find((v) => v.iso_639_1 === lang) ?? trailers[0]
  return {
    ...toMovie(d, {}, lang),
    genre: genres[0] ?? fallbackGenre(lang),
    tagline: d.tagline || undefined,
    runtime: d.runtime ?? undefined,
    genres,
    cast: (d.credits?.cast ?? []).slice(0, 10).map((c) => c.name),
    countries: d.production_countries.map((c) => c.name),
    trailerKey: trailer?.key,
  }
}

export async function searchMovies(q: string, lang: Lang): Promise<Movie[]> {
  if (!hasTmdbKey()) return searchSample(q, lang)
  const [res, genres] = await Promise.all([
    tmdb<Page<TmdbMovie>>('search/movie', lang, { query: q, page: '1', include_adult: 'false' }, 600),
    genreMap(lang),
  ])
  return res.results.map((m) => toMovie(m, genres, lang))
}
