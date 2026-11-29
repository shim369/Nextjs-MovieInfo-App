'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import countries from 'i18n-iso-countries'
import ja from 'i18n-iso-countries/langs/ja.json'
import type { Profile } from '@/lib/types'
import { getBrowserSupabase } from '@/lib/supabase/client'
import { saveProfile, uploadAvatar } from '@/lib/supabase/data'
import { useApp } from '../AppProvider'

countries.registerLocale(ja)

const pad = (n: number) => String(n).padStart(2, '0')

interface Props {
  userId: string
  initial: Profile | null
  fallbackAvatar: string
}

export function SettingsForm({ userId, initial, fallbackAvatar }: Props) {
  const router = useRouter()
  const { reloadProfile, toast } = useApp()
  const [nickname, setNickname] = useState(initial?.nickname ?? '')
  const [country, setCountry] = useState(initial?.country ?? '')
  const [avatarUrl, setAvatarUrl] = useState(initial?.avatar_url || fallbackAvatar)
  const [birth, setBirth] = useState(() => {
    const [y = '', m = '', d = ''] = (initial?.birthdate ?? '').slice(0, 10).split('-')
    return { y, m, d }
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ text: string; err?: boolean } | null>(null)

  const countryNames = useMemo(
    () => Object.values(countries.getNames('ja')).sort((a, b) => a.localeCompare(b, 'ja')),
    [],
  )
  const thisYear = new Date().getFullYear()
  // 18 歳以上のみ選択できる (旧版と同じ仕様)
  const years = Array.from({ length: thisYear - 18 - 1900 + 1 }, (_, i) => thisYear - 18 - i)
  const birthdate = birth.y && birth.m && birth.d ? `${birth.y}-${birth.m}-${birth.d}` : ''

  const onAvatar = async (file: File | undefined) => {
    const sb = getBrowserSupabase()
    if (!file || !sb) return
    if (!file.type.startsWith('image/')) return setMsg({ text: '画像ファイルを選んでください', err: true })
    setBusy(true)
    try {
      setAvatarUrl(await uploadAvatar(sb, userId, file))
      setMsg({ text: '画像をアップロードしました。「保存する」で反映されます。' })
    } catch (err) {
      console.error(err)
      setMsg({ text: '画像をアップロードできませんでした', err: true })
    } finally {
      setBusy(false)
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const sb = getBrowserSupabase()
    if (!sb) return
    if (!nickname.trim()) return setMsg({ text: 'ニックネームを入力してください', err: true })
    setBusy(true)
    try {
      await saveProfile(sb, userId, { nickname: nickname.trim(), birthdate, country, avatar_url: avatarUrl })
      await reloadProfile()
      router.refresh()
      setMsg({ text: 'プロフィールを保存しました' })
      toast('プロフィールを保存しました')
    } catch (err) {
      console.error(err)
      setMsg({ text: '保存できませんでした', err: true })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="avatar-pick">
        <span className="avatar p-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element -- Supabase Storage の署名付き URL */}
          {avatarUrl ? <img src={avatarUrl} alt="アバター" referrerPolicy="no-referrer" /> : 'No'}
        </span>
        <label className="btn btn-ghost">
          画像を選択
          <input type="file" accept="image/*" disabled={busy} onChange={(e) => onAvatar(e.target.files?.[0])} />
        </label>
      </div>

      <label className="field">
        <span>ニックネーム</span>
        <input className="input" value={nickname} maxLength={40} onChange={(e) => setNickname(e.target.value)} />
      </label>

      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <span>生年月日</span>
        <div className="inline">
          <select className="input" aria-label="年" value={birth.y} onChange={(e) => setBirth({ ...birth, y: e.target.value })}>
            <option value="">----</option>
            {years.map((y) => <option key={y} value={String(y)}>{y}</option>)}
          </select>
          <select className="input" aria-label="月" value={birth.m} onChange={(e) => setBirth({ ...birth, m: e.target.value })}>
            <option value="">--</option>
            {Array.from({ length: 12 }, (_, i) => pad(i + 1)).map((m) => <option key={m} value={m}>{Number(m)}</option>)}
          </select>
          <select className="input" aria-label="日" value={birth.d} onChange={(e) => setBirth({ ...birth, d: e.target.value })}>
            <option value="">--</option>
            {Array.from({ length: 31 }, (_, i) => pad(i + 1)).map((d) => <option key={d} value={d}>{Number(d)}</option>)}
          </select>
        </div>
      </fieldset>

      <label className="field">
        <span>居住国</span>
        <select className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">--</option>
          {countryNames.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </label>

      <div className="h-btns">
        <button type="submit" className="btn btn-gold" disabled={busy}>{busy ? '処理中…' : '保存する'}</button>
      </div>
      {msg && <p className={`form-msg${msg.err ? ' err' : ''}`} role="status">{msg.text}</p>}
    </form>
  )
}
