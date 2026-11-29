# Movie Info App

[English](README.md) | **日本語**

**▶ デモ: https://next-movieinfo.vercel.app**

![スクリーンショット](docs/screenshot.png)

Next.js・TypeScript・[TMDB API](https://www.themoviedb.org/documentation/api) で作った映画情報アプリです。
上映中・人気の映画を日本語で表示し、検索・詳細・予告編を見られます。
Google でログイン(Supabase Auth)すると、映画に「いいね」を付けたり、プロフィールを編集したりできます。

## 機能

- 映画のカルーセルと、新着・人気映画の一覧
- 映画の検索(API ルート経由なので、TMDB のキーはサーバー側だけで使う)
- モーダルでの映画の詳細(あらすじ・キャスト・YouTube の予告編)
- Supabase Auth による Google ログイン
- 「いいね」とプロフィールページ(ニックネーム・アバター画像のアップロード)を Supabase に保存

## 技術構成

| | |
|---|---|
| フレームワーク | Next.js 13(Pages Router)/ React 18 |
| 言語 | TypeScript |
| スタイル | Tailwind CSS / CSS Modules / Swiper |
| データ | TMDB API |
| 認証・データベース | Supabase(Auth・Postgres・Storage) |
| ホスティング | Vercel |

## 起動方法

`.env.local` を作ります。

```bash
TMDB_API_KEY=your-tmdb-api-key
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

```bash
npm install
npm run dev   # http://localhost:3000
```

Supabase のプロジェクトには、`users`・`movies`・`likes` テーブルと `avatars` ストレージバケットが必要で、認証プロバイダーとして Google を有効にしておきます。
