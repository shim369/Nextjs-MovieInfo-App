# Movie Info App

**English** | [日本語](README.ja.md)

**▶ Demo: https://next-movieinfo.vercel.app**

![Screenshot](docs/screenshot-en.jpg)

A movie information app built with Next.js (App Router), TypeScript and the [TMDB API](https://www.themoviedb.org/documentation/api).
It shows now-playing, trending and popular movies in Japanese, in a dark, cinema-style UI with search, details and trailers.
Users can sign in with Google (Supabase Auth), keep a watchlist and edit their profile.

## Features

- Featured hero slider, plus trending, new, popular and genre rows
- Movie search and details through Route Handlers, so the TMDB key stays on the server
- Movie details in a modal: overview, cast and the YouTube trailer
- Watchlist: saved to Supabase when signed in, to `localStorage` for guests
- Google sign-in with Supabase Auth, and a profile page (nickname, birthdate, country, avatar upload)
- Japanese / English toggle in the top bar (UI text and TMDB data; saved in a cookie)
- Sample mode: without `TMDB_API_KEY`, the app shows fictional sample movies

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) / React 19 |
| Language | TypeScript |
| Styling | Global CSS / `next/font` / `next/image` |
| Data | TMDB API |
| Auth and database | Supabase (`@supabase/ssr`, Auth, Postgres, Storage) |
| Hosting | Vercel |

## Getting started

Requires Node.js 24. Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

```bash
npm install
npm run dev   # http://localhost:3000
```

Every variable is optional: without `TMDB_API_KEY` the app shows sample movies, and without the Supabase variables sign-in is disabled and the watchlist is stored in the browser.

The Supabase project needs `users`, `movies` and `likes` tables and an `avatars` storage bucket, with Google enabled as an auth provider.
Add `http://localhost:3000/auth/callback` (and the same path on your production domain) to the allowed redirect URLs.

## Project structure

```
app/                 pages, layout and Route Handlers (api/search, api/movies/[id], auth/callback)
components/          UI (hero, rows, cards, modal, top bar, profile)
lib/tmdb.ts          TMDB access (server only) and sample data fallback
lib/supabase/        Supabase clients and data helpers
proxy.ts             refreshes the Supabase session cookie
```
