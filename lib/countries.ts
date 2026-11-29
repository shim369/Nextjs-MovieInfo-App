import countries from 'i18n-iso-countries'
import ja from 'i18n-iso-countries/langs/ja.json'
import en from 'i18n-iso-countries/langs/en.json'
import type { Lang } from './i18n'

countries.registerLocale(ja)
countries.registerLocale(en)

/** 保存値は既存データとの互換のため日本語の国名。表示だけ言語に合わせる */
export function countryLabel(stored: string, lang: Lang): string {
  if (!stored) return ''
  const code = countries.getAlpha2Code(stored, 'ja') ?? countries.getAlpha2Code(stored, 'en')
  return (code && countries.getName(code, lang)) || stored
}

/** 選択肢: value は日本語名、label は表示言語の名前 */
export function countryOptions(lang: Lang) {
  const jaNames = countries.getNames('ja')
  const names = countries.getNames(lang)
  return Object.entries(jaNames)
    .map(([code, value]) => ({ value, label: names[code] ?? value }))
    .sort((a, b) => a.label.localeCompare(b.label, lang))
}
