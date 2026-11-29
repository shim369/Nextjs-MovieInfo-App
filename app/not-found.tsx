import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page">
      <div className="center">
        <p>ページが見つかりませんでした。</p>
        <Link href="/" className="btn btn-ghost">ホームへ戻る</Link>
      </div>
    </main>
  )
}
