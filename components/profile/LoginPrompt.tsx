'use client'

import { useApp } from '../AppProvider'

export function LoginPrompt() {
  const { signIn, t } = useApp()
  return (
    <div className="center">
      <p>{t.loginPrompt}</p>
      <button type="button" className="btn btn-gold" onClick={signIn}>{t.loginGoogle}</button>
    </div>
  )
}
