import type { Metadata } from 'next'
import { getLang } from '@/lib/lang'
import { DICT } from '@/lib/i18n'
import { redirect } from 'next/navigation'
import { getServerSupabase } from '@/lib/supabase/server'
import { getProfile } from '@/lib/supabase/data'
import { LoginPrompt } from '@/components/profile/LoginPrompt'
import { ProfileView } from '@/components/profile/ProfileView'

export async function generateMetadata(): Promise<Metadata> {
  return { title: DICT[await getLang()].mypage }
}

export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await getServerSupabase()
  const t = DICT[await getLang()]

  if (!supabase) {
    return (
      <main className="page">
        <div className="center"><p>{t.supabaseOff}</p></div>
      </main>
    )
  }

  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims.sub
  if (!userId) {
    return <main className="page"><LoginPrompt /></main>
  }
  // 他人のページは見せずに自分のページへ
  if (userId !== id) redirect(`/user/${userId}`)

  const [{ data: userData }, profile] = await Promise.all([
    supabase.auth.getUser(),
    getProfile(supabase, userId).catch((err) => {
      console.error(err)
      return null
    }),
  ])
  const meta = userData.user?.user_metadata ?? {}

  return (
    <main className="page">
      <ProfileView
        userId={userId}
        email={userData.user?.email ?? ''}
        googleName={typeof meta.full_name === 'string' ? meta.full_name : ''}
        googleAvatar={typeof meta.avatar_url === 'string' ? meta.avatar_url : ''}
        profile={profile}
      />
    </main>
  )
}
