'use client'

import { useApp } from '../AppProvider'

export function LoginPrompt() {
  const { signIn } = useApp()
  return (
    <div className="center">
      <p>マイページを見るにはログインしてください。</p>
      <button type="button" className="btn btn-gold" onClick={signIn}>Googleでログイン</button>
    </div>
  )
}
