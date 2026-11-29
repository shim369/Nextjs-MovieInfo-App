import { NextResponse, type NextRequest } from 'next/server'
import { getServerSupabase } from '@/lib/supabase/server'

/** Google ログイン後の戻り先。認可コードをセッションに交換してプロフィールへ */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const supabase = await getServerSupabase()

  if (code && supabase) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error && data.user) {
      return NextResponse.redirect(`${origin}/user/${data.user.id}`)
    }
    console.error(error)
  }
  return NextResponse.redirect(`${origin}/?auth_error=1`)
}
