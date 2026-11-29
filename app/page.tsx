import { getHomeLists } from '@/lib/tmdb'
import { getLang } from '@/lib/lang'
import { HomeClient } from '@/components/HomeClient'

// 言語を Cookie から読むので動的レンダリング。TMDB への fetch 自体は lib/tmdb.ts で 1 時間キャッシュ
export default async function Home() {
  const lists = await getHomeLists(await getLang())
  return <HomeClient lists={lists} />
}
