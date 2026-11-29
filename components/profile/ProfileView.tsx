'use client'

import { useState } from 'react'
import type { Profile } from '@/lib/types'
import { fmtDate } from '@/lib/format'
import { countryLabel } from '@/lib/countries'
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
  const { watchlist, signOut, lang, t } = useApp()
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
          <h1 className="p-name">{t.welcome(name)}</h1>
          <div className="p-sub">
            {profile?.country && <span>{countryLabel(profile.country, lang)}</span>}
            {profile?.birthdate && <span>{t.born(fmtDate(profile.birthdate.slice(0, 10), lang))}</span>}
            <span>{t.listCount(watchlist.length)}</span>
          </div>
        </div>
        <button type="button" className="btn btn-ghost" onClick={signOut}>{t.logout}</button>
      </div>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'list'} onClick={() => setTab('list')}>{t.tabList}</button>
        <button type="button" role="tab" aria-selected={tab === 'settings'} onClick={() => setTab('settings')}>{t.tabSettings}</button>
      </div>

      {tab === 'list' ? (
        <MovieRow
          id="row-list"
          title={t.rows.list[0]}
          sub={t.rows.list[1]}
          items={watchlist}
          instant
          emptyText={t.emptyListProfile}
        />
      ) : (
        <SettingsForm userId={userId} initial={profile} fallbackAvatar={googleAvatar} />
      )}
    </>
  )
}
