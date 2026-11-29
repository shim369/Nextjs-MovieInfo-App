'use client'

import { useState } from 'react'
import type { Profile } from '@/lib/types'
import { fmtDate } from '@/lib/format'
import { useApp } from '../AppProvider'
import { MovieRow } from '../MovieRow'
import { SettingsForm } from './SettingsForm'

interface Props {
  userId: string
  email: string
  googleName: string
  googleAvatar: string
  profile: Profile | null
}

export function ProfileView({ userId, email, googleName, googleAvatar, profile }: Props) {
  const { watchlist, signOut } = useApp()
  const [tab, setTab] = useState<'list' | 'settings'>(profile ? 'list' : 'settings')
  const name = profile?.nickname || googleName || email
  const avatar = profile?.avatar_url || googleAvatar

  return (
    <>
      <div className="p-head">
        <span className="avatar p-avatar">
          {/* eslint-disable-next-line @next/next/no-img-element -- Supabase/Google の任意ホストの画像 */}
          {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : [...name][0]}
        </span>
        <div>
          <h1 className="p-name">ようこそ、{name} さん</h1>
          <div className="p-sub">
            {profile?.country && <span>{profile.country}</span>}
            {profile?.birthdate && <span>{fmtDate(profile.birthdate.slice(0, 10))} 生まれ</span>}
            <span>マイリスト {watchlist.length} 作品</span>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={signOut}>ログアウト</button>
      </div>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'list'} onClick={() => setTab('list')}>マイリスト</button>
        <button type="button" role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')}>プロフィール設定</button>
      </div>

      {tab === 'list' ? (
        <MovieRow
          id="row-list"
          title="マイリスト"
          sub="My List"
          items={watchlist}
          instant
          emptyText="まだ作品がありません。ホームのカードの ＋ で追加できます。"
        />
      ) : (
        <SettingsForm userId={userId} initial={profile} fallbackAvatar={googleAvatar} />
      )}
    </>
  )
}
