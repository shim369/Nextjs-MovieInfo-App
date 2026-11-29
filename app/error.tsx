'use client'

import { useApp } from '@/components/AppProvider'

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useApp()
  return (
    <main className="page">
      <div className="center">
        <p>{t.loadError}</p>
        <button type="button" className="btn btn-ghost" onClick={reset}>{t.reload}</button>
      </div>
    </main>
  )
}
