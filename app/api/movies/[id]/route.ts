import { NextResponse } from 'next/server'
import { getMovieDetail } from '@/lib/tmdb'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  try {
    const movie = await getMovieDetail(id)
    if (!movie) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(movie)
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Fetch failed' }, { status: 502 })
  }
}
