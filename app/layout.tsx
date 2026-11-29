import type { Metadata, Viewport } from 'next'
import { Bebas_Neue, Inter, Noto_Sans_JP, Noto_Serif_JP, Oswald, Zen_Antique } from 'next/font/google'
import { AppProvider } from '@/components/AppProvider'
import { Topbar } from '@/components/Topbar'
import { MovieModal } from '@/components/MovieModal'
import { Toast } from '@/components/Toast'
import { getLang } from '@/lib/lang'
import { DICT } from '@/lib/i18n'
import './globals.css'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' })
const oswald = Oswald({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-oswald', display: 'swap' })
const inter = Inter({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-inter', display: 'swap' })
// 日本語フォントはサイズが大きいのでプリロードしない
const notoSans = Noto_Sans_JP({ weight: ['400', '500', '700', '900'], variable: '--font-noto-sans', display: 'swap', preload: false })
const notoSerif = Noto_Serif_JP({ weight: '900', variable: '--font-noto-serif', display: 'swap', preload: false })
const zen = Zen_Antique({ weight: '400', variable: '--font-zen-antique', display: 'swap', preload: false })

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang()
  return {
    title: { default: 'MOVIE INFO', template: '%s | MOVIE INFO' },
    description: DICT[lang].metaDesc,
  }
}

export const viewport: Viewport = {
  themeColor: '#0b0b0d',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang()
  const fonts = [bebas, oswald, inter, notoSans, notoSerif, zen].map((f) => f.variable).join(' ')
  return (
    <html lang={lang} className={fonts}>
      <body>
        <AppProvider initialLang={lang}>
          <Topbar />
          {children}
          <footer className="site">
            <span className="logo">MOVIE INFO</span>
            <span>This product uses the TMDB API but is not endorsed or certified by TMDB. © 2023 Movie Info App</span>
          </footer>
          <MovieModal />
          <Toast />
        </AppProvider>
      </body>
    </html>
  )
}
