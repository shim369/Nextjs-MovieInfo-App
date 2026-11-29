import { NextResponse, type NextRequest } from 'next/server'
import { searchMovies } from '@/lib/tmdb'
import { getLang } from '@/lib/lang'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()
  if (!q) return NextResponse.json({ error: 'Missing query' }, { status: 400 })
  if (q.length > 100) return NextResponse.json({ error: 'Query too long' }, { status: 400 })
  try {
    return NextResponse.json(await searchMovies(q, await getLang()))
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Search failed' }, { status: 502 })
  }
}
