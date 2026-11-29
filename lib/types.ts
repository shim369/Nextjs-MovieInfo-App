/** UI で扱う映画データ。TMDB の実データとサンプル(架空作品)の両方をこの形に揃える */
export interface Movie {
  /** TMDB の数値 ID、またはサンプルの "demo-N" */
  id: string
  title: string
  originalTitle?: string
  overview: string
  tagline?: string
  backdropPath: string | null
  posterPath: string | null
  releaseDate: string
  /** 5点満点 */
  rating: number | null
  genre: string
  runtime?: number
  sample?: SampleArt
}

export interface SampleArt {
  hue: [string, string, string]
  font: number
  lx: string
}

export interface MovieDetail extends Movie {
  genres: string[]
  cast: string[]
  countries: string[]
  trailerKey?: string
}

export interface HomeLists {
  now: Movie[]
  popular: Movie[]
  trending: Movie[]
  isSample: boolean
}

export interface Profile {
  nickname: string
  birthdate: string
  country: string
  avatar_url: string
}
