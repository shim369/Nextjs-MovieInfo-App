import 'server-only'
import { cookies } from 'next/headers'
import { LANG_COOKIE, isLang, type Lang } from './i18n'

/** Cookie の言語設定 (未設定なら日本語) */
export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value
  return isLang(v) ? v : 'ja'
}
