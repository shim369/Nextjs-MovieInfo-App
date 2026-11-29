import { getHomeLists } from '@/lib/tmdb'
import { HomeClient } from '@/components/HomeClient'

// TMDB のリストは 1 時間ごとに再取得 (ISR)
export const revalidate = 3600

export default async function Home() {
  const lists = await getHomeLists()
  return <HomeClient lists={lists} />
}
