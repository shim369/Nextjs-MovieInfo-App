import Link from 'next/link'
import { getLang } from '@/lib/lang'
import { DICT } from '@/lib/i18n'

export default async function NotFound() {
  const t = DICT[await getLang()]
  return (
    <main className="page">
      <div className="center">
        <p>{t.pageNotFound}</p>
        <Link href="/" className="btn btn-ghost">{t.backHome}</Link>
      </div>
    </main>
  )
}
