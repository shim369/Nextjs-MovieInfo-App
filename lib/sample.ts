import type { Movie, MovieDetail } from './types'
import type { Lang } from './i18n'

/** TMDB_API_KEY が未設定のときに表示する架空作品 */
type Row = [title: string, en: string, genre: string, overview: string, tagline: string]

const NOW: Row[] = [
  ['月影の港', 'Harbor of Moonlight', 'ドラマ', '港町に戻った写真家が、失われた家族の記憶を一枚ずつ取り戻していく。', '記憶をめぐる、静かな再生の物語'],
  ['紙飛行機と夏', 'Paper Planes in Summer', '青春', '廃校寸前の分校で、四人の生徒が最後の夏に空を目指す。', '最後の夏、空へ'],
  ['最後の茶会', 'The Last Tea Ceremony', '時代劇', '戦国の世、ひとりの茶人が命を賭けて一碗の茶を点てる。', '一碗に懸けた、茶人の覚悟'],
  ['雪解けの駅', 'Station of Thaw', 'ロマンス', '雪国の無人駅で毎年同じ日に出会う、二人の十年間の物語。', '十年越しの、約束の日'],
  ['鬼灯の灯', 'Lantern of Hozuki', 'ファンタジー', 'お盆の夜、鬼灯の灯りに導かれた少女は死者の町へ迷い込む。', '灯りの先は、死者の町'],
  ['遠い汽笛', 'Distant Whistle', 'ミステリー', '終点のない夜行列車で、乗客がひとりずつ姿を消していく。', '終点のない夜行列車'],
  ['白い縁側', 'The White Veranda', 'ドラマ', '祖母の家を片付けにきた三姉妹が、縁側で過ごす七日間。', '三姉妹の七日間'],
  ['硝子の金魚', 'Glass Goldfish', 'サスペンス', '金魚すくいの屋台に隠された、二十年前の失踪事件の真相。', '二十年目の真相'],
  ['夜明けの鍛冶屋', 'Smith at Dawn', 'アクション', '最後の刀匠が、村を守るためにもう一度だけ槌を振るう。', '最後の刀匠、最後の一振り'],
  ['風待ちの島', 'Island Waiting for Wind', 'アドベンチャー', '船を失った少年たちが、島の伝説に残る風を探しに出る。', '伝説の風を探して'],
  ['藍染めの手紙', 'Indigo Letters', 'ロマンス', '藍染め職人のもとに届く、差出人不明の青い手紙。', '差出人不明の、青い手紙'],
  ['星を継ぐ庭', 'Garden of Inherited Stars', 'SF', '亡き天文学者が遺した庭には、星の地図が隠されていた。', '庭に隠された星の地図'],
]

const POPULAR: Row[] = [
  ['千の灯籠', 'A Thousand Lanterns', 'ファンタジー', '灯籠流しの夜、千の願いがひとつの奇跡を呼び起こす。', '千の願いが起こす奇跡'],
  ['狐の嫁入り', 'The Fox Wedding', 'ファンタジー', '晴れた日の雨の中、少年は狐の花嫁行列を目撃してしまう。', '見てはいけない行列'],
  ['墨と剣', 'Ink and Blade', '時代劇', '書家と剣客。筆と刀で同じ敵に立ち向かう二人の宿命。', '筆と刀、ふたつの宿命'],
  ['霧の宿場町', 'Post Town in the Mist', 'ミステリー', '霧が晴れない宿場町で、旅人だけが知る秘密の掟。', '霧の町の、秘密の掟'],
  ['琥珀色の約束', 'Amber Promise', 'ドラマ', '古い喫茶店を継いだ青年が、亡き父の常連客を訪ね歩く。', '父が遺した一杯'],
  ['雷鳴の峠', 'Thunder Pass', 'アクション', '嵐の峠を越えて密書を届ける、命懸けの三日間。', '嵐の峠、命懸けの三日間'],
  ['竹林に消えた声', 'Voice Lost in Bamboo', 'ホラー', '竹林の奥から毎晩聞こえる歌声。その主を探した者は戻らない。', 'その歌声を、追ってはいけない'],
  ['花火の終わりに', 'After the Fireworks', '青春', '最後の花火が上がる前に、伝えなければならない言葉がある。', '最後の花火の前に'],
  ['潮騒ラジオ', 'Shiosai Radio', 'コメディ', '漁村の小さなラジオ局が、町おこしのため無謀な企画に挑む。', '電波に乗せた町おこし'],
  ['黒猫と古書店', 'Black Cat Bookshop', 'ミステリー', '黒猫が選んだ本を手にした客には、必ず不思議なことが起こる。', '黒猫が選ぶ一冊'],
  ['朱の鳥居', 'Vermilion Gate', 'サスペンス', '千本鳥居を抜けた先で、彼女は昨日の自分と出会う。', '鳥居の先の、昨日の自分'],
  ['春を待つ鬼', 'The Oni Who Waits for Spring', 'アニメーション', '山奥で独り暮らす鬼と、迷い込んだ子どもの冬の友情。', '鬼と子どもの、冬の友情'],
]

const CASTS = ['佐倉 遥', '高峰 蒼', '三島 灯', '白石 律', '藤堂 凛', '柏木 湊', '早瀬 紬', '神谷 陸', '水城 葵', '宮内 玄']
const COUNTRIES = ['日本', '日本, フランス', '日本, 台湾', '日本, アメリカ']
const HUES: [string, string, string][] = [
  ['#f0a14a', '#7a1f0e', '#2a120a'], ['#4fb3d9', '#163a6b', '#0a1424'], ['#e45a5a', '#5a0f1a', '#1c0709'],
  ['#d9c27a', '#3c4a1e', '#141808'], ['#b78cf0', '#3a1d66', '#120a20'], ['#5fd0b0', '#0f4a46', '#081615'],
  ['#f2d07a', '#7a4a10', '#1d1206'], ['#ff7aa8', '#6a1440', '#1a0710'],
]
const LX = ['70%', '30%', '55%', '80%', '45%']

const build = (rows: Row[], off: number): MovieDetail[] =>
  rows.map(([title, en, genre, overview, tagline], i) => {
    const k = i + off
    return {
      id: `demo-${k}`,
      title,
      originalTitle: en,
      overview,
      tagline,
      genre,
      genres: [genre],
      backdropPath: null,
      posterPath: null,
      runtime: 92 + ((k * 7) % 48),
      releaseDate: `2026-${String(1 + (k % 11)).padStart(2, '0')}-${String(3 + ((k * 5) % 25)).padStart(2, '0')}`,
      rating: Number((3.8 + ((k * 37) % 12) / 10).toFixed(1)),
      cast: [0, 1, 2, 3].map((j) => CASTS[(k + j * 3) % CASTS.length]),
      countries: [COUNTRIES[k % COUNTRIES.length]],
      sample: { hue: HUES[k % HUES.length], font: k % 4, lx: LX[k % LX.length] },
    }
  })

const SAMPLE_NOW = build(NOW, 0)
const SAMPLE_POPULAR = build(POPULAR, NOW.length)
const SAMPLE_ALL: MovieDetail[] = [...SAMPLE_NOW, ...SAMPLE_POPULAR]

const GENRE_EN: Record<string, string> = {
  ドラマ: 'Drama', 青春: 'Coming of Age', 時代劇: 'Period Drama', ロマンス: 'Romance', ファンタジー: 'Fantasy',
  ミステリー: 'Mystery', サスペンス: 'Thriller', アクション: 'Action', アドベンチャー: 'Adventure', SF: 'Sci-Fi',
  ホラー: 'Horror', コメディ: 'Comedy', アニメーション: 'Animation',
}
const COUNTRY_EN: Record<string, string> = { 日本: 'Japan', フランス: 'France', 台湾: 'Taiwan', アメリカ: 'United States' }

/** 英語表示ではタイトル・ジャンル・国名を英語に (あらすじは日本語のまま) */
function localize(m: MovieDetail, lang: Lang): MovieDetail {
  if (lang === 'ja') return m
  const genre = GENRE_EN[m.genre] ?? m.genre
  return {
    ...m,
    title: m.originalTitle ?? m.title,
    originalTitle: m.title,
    genre,
    genres: [genre],
    countries: m.countries.map((c) => c.split(', ').map((x) => COUNTRY_EN[x] ?? x).join(', ')),
  }
}

export const sampleLists = (lang: Lang) => {
  const now = SAMPLE_NOW.map((m) => localize(m, lang))
  const popular = SAMPLE_POPULAR.map((m) => localize(m, lang))
  const trending: Movie[] = [...popular].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 10)
  return { now, popular, trending }
}

export const findSample = (id: string, lang: Lang) => {
  const m = SAMPLE_ALL.find((x) => x.id === id)
  return m && localize(m, lang)
}

export const searchSample = (q: string, lang: Lang): Movie[] => {
  const needle = q.toLowerCase()
  return SAMPLE_ALL.filter((m) =>
    [m.title, m.originalTitle, m.overview, m.genre, GENRE_EN[m.genre], ...m.cast].join(' ').toLowerCase().includes(needle),
  ).map((m) => localize(m, lang))
}
