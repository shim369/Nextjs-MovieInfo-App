import type { SupabaseClient } from '@supabase/supabase-js'
import type { Movie, Profile } from '../types'

/* ---------- いいね (= マイリスト) ---------- */
interface MovieRow {
  id: number
  title: string
  poster_path: string | null
  overview: string | null
  release_date: string | null
}

export async function fetchLikedMovies(sb: SupabaseClient, userId: string): Promise<Movie[]> {
  const { data: likes, error } = await sb.from('likes').select('movie_id').eq('user_id', userId)
  if (error) throw error
  const ids = (likes ?? []).map((l) => l.movie_id as number)
  if (!ids.length) return []
  const { data: rows, error: e2 } = await sb.from('movies').select('*').in('id', ids)
  if (e2) throw e2
  const byId = new Map((rows as MovieRow[]).map((r) => [r.id, r]))
  return ids
    .map((id) => byId.get(id))
    .filter((r): r is MovieRow => !!r)
    .map((r) => ({
      id: String(r.id),
      title: r.title,
      overview: r.overview ?? '',
      posterPath: r.poster_path,
      backdropPath: null,
      releaseDate: r.release_date ?? '',
      rating: null,
      genre: '映画',
    }))
}

export async function likeMovie(sb: SupabaseClient, userId: string, m: Movie) {
  const id = Number(m.id)
  const { error } = await sb.from('movies').upsert(
    { id, title: m.title, poster_path: m.posterPath, overview: m.overview, release_date: m.releaseDate || null },
    { onConflict: 'id', ignoreDuplicates: true },
  )
  if (error) throw error
  const { error: e2 } = await sb.from('likes').insert({ user_id: userId, movie_id: id })
  if (e2) throw e2
}

export async function unlikeMovie(sb: SupabaseClient, userId: string, m: Movie) {
  const { error } = await sb.from('likes').delete().match({ user_id: userId, movie_id: Number(m.id) })
  if (error) throw error
}

/* ---------- プロフィール ---------- */
export async function getProfile(sb: SupabaseClient, userId: string): Promise<Profile | null> {
  const { data, error } = await sb.from('users').select('nickname,birthdate,country,avatar_url').eq('id', userId).maybeSingle()
  if (error) throw error
  return (data as Profile | null) ?? null
}

export async function saveProfile(sb: SupabaseClient, userId: string, p: Profile) {
  const { error } = await sb.from('users').upsert({ id: userId, ...p }, { onConflict: 'id' })
  if (error) throw error
}

/** アバターを Storage に上げて署名付き URL (7日) を返す */
export async function uploadAvatar(sb: SupabaseClient, userId: string, file: File): Promise<string> {
  const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
  const { error } = await sb.storage.from('avatars').upload(path, file)
  if (error) throw error
  const { data, error: e2 } = await sb.storage.from('avatars').createSignedUrl(path, 60 * 60 * 24 * 7)
  if (e2 || !data) throw e2 ?? new Error('signed url')
  return data.signedUrl
}
