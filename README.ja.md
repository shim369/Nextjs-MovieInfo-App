# Movie Info App

[English](README.md) | **日本語**

**▶ デモ: https://next-movieinfo.vercel.app**

![スクリーンショット](docs/screenshot.png)

Next.js(App Router)・TypeScript・[TMDB API](https://www.themoviedb.org/documentation/api) で作った映画情報アプリです。
上映中・トレンド・人気の映画を、映画館のようなダークな画面に日本語で表示し、検索・詳細・予告編を見られます。
Google でログイン(Supabase Auth)すると、マイリストを保存したり、プロフィールを編集したりできます。

## 機能

- 注目作品のヒーロースライダーと、トレンド・新着・人気・ジャンル別の一覧
- 映画の検索と詳細(Route Handler 経由なので、TMDB のキーはサーバー側だけで使う)
- モーダルでの映画の詳細(あらすじ・キャスト・YouTube の予告編)
- マイリスト(ログイン中は Supabase、ゲストはブラウザの `localStorage` に保存)
- Supabase Auth による Google ログインと、プロフィールページ(ニックネーム・生年月日・居住国・アバター画像)
- サンプル表示: `TMDB_API_KEY` が無いときは架空の作品を表示

## 技術構成

| | |
|---|---|
| フレームワーク | Next.js 16(App Router・Turbopack)/ React 19 |
| 言語 | TypeScript |
| スタイル | グローバル CSS / `next/font` / `next/image` |
| データ | TMDB API |
| 認証・データベース | Supabase(`@supabase/ssr`・Auth・Postgres・Storage) |
| ホスティング | Vercel |

## 起動方法

Node.js 24 が必要です。`.env.local` を作ります。

```bash
TMDB_API_KEY=your-tmdb-api-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

```bash
npm install
npm run dev   # http://localhost:3000
```

環境変数はどれも省略できます。`TMDB_API_KEY` が無ければサンプルの作品を表示し、Supabase の変数が無ければログインは使えず、マイリストはブラウザに保存されます。

Supabase のプロジェクトには、`users`・`movies`・`likes` テーブルと `avatars` ストレージバケットが必要で、認証プロバイダーとして Google を有効にしておきます。
リダイレクト先として `http://localhost:3000/auth/callback`(本番ドメインの同じパスも)を許可してください。

## ディレクトリ構成

```
app/                 ページ・レイアウト・Route Handler(api/search、api/movies/[id]、auth/callback)
components/          UI(ヒーロー・一覧・カード・モーダル・トップバー・プロフィール)
lib/tmdb.ts          TMDB の取得(サーバー専用)とサンプルデータ
lib/supabase/        Supabase のクライアントとデータ操作
proxy.ts             Supabase のセッション Cookie を更新
```
