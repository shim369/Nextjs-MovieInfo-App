'use client'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page">
      <div className="center">
        <p>作品情報を取得できませんでした。TMDB の API キーや通信状況をご確認ください。</p>
        <button type="button" className="btn btn-ghost" onClick={reset}>再読み込み</button>
      </div>
    </main>
  )
}
