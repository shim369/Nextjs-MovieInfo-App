import 'server-only'
import type { HomeLists, Movie, MovieDetail } from './types'
import { SAMPLE_NOW, SAMPLE_POPULAR, findSample, sampleTrending, searchSample } from './sample'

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
  videos?: { results: { key: string; site: string; type: string }[] }
}
type Page<T> = { results: T[] }

async function tmdb<T>(path: string, params: Record<string, string> = {}, revalidate = 3600): Promise<T> {
  const qs = new URLSearchParams({ api_key: key() ?? '', language: 'ja-JP', ...params })
  const res = await fetch(`${API}${path}?${qs}`, { next: { revalidate } })
  if (!res.ok) throw new Error(`TMDB ${path} ${res.status}`)
  return res.json() as Promise<T>
}

const rating = (v: number) => (v ? Number((v / 2).toFixed(1)) : null)

const toMovie = (m: TmdbMovie, genres: Record<number, string>): Movie => ({
  id: String(m.id),
  title: m.title,
  originalTitle: m.original_title,
  overview: m.overview,
  backdropPath: m.backdrop_path,
  posterPath: m.poster_path,
  releaseDate: m.release_date,
  rating: rating(m.vote_average),
  genre: (m.genre_ids?.[0] != null && genres[m.genre_ids[0]]) || '映画',
})

async function genreMap() {
  const g = await tmdb<{ genres: { id: number; name: string }[] }>('genre/movie/list', {}, 86400)
  return Object.fromEntries(g.genres.map((x) => [x.id, x.name])) as Record<number, string>
}

export async function getHomeLists(): Promise<HomeLists> {
  if (!hasTmdbKey()) {
    return { now: SAMPLE_NOW, popular: SAMPLE_POPULAR, trending: sampleTrending(), isSample: true }
  }
  const [now, popular, trending, genres] = await Promise.all([
    tmdb<Page<TmdbMovie>>('movie/now_playing', { page: '1' }),
    tmdb<Page<TmdbMovie>>('movie/popular', { page: '1' }),
    tmdb<Page<TmdbMovie>>('trending/movie/week'),
    genreMap(),
  ])
  const map = (list: TmdbMovie[]) => list.map((m) => toMovie(m, genres))
  return {
    now: map(now.results),
    popular: map(popular.results),
    trending: map(trending.results.slice(0, 10)),
    isSample: false,
  }
}

export async function getMovieDetail(id: string): Promise<MovieDetail | null> {
  if (id.startsWith('demo-')) return findSample(id) ?? null
  if (!hasTmdbKey() || !/^\d+$/.test(id)) return null
  const d = await tmdb<TmdbDetail>(`movie/${id}`, { append_to_response: 'videos,credits' })
  const genres = d.genres.map((g) => g.name)
  return {
    ...toMovie(d, {}),
    genre: genres[0] ?? '映画',
    tagline: d.tagline ?? undefined,
    runtime: d.runtime ?? undefined,
    genres,
    cast: (d.credits?.cast ?? []).slice(0, 10).map((c) => c.name),
    countries: d.production_countries.map((c) => c.name),
    trailerKey: d.videos?.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer')?.key,
  }
}

export async function searchMovies(q: string): Promise<Movie[]> {
  if (!hasTmdbKey()) return searchSample(q)
  const [res, genres] = await Promise.all([
    tmdb<Page<TmdbMovie>>('search/movie', { query: q, page: '1', include_adult: 'false' }, 600),
    genreMap(),
  ])
  return res.results.map((m) => toMovie(m, genres))
}
