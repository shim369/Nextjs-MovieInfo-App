# Movie Info App

**English** | [日本語](README.ja.md)

**▶ Demo: https://next-movieinfo.vercel.app**

![Screenshot](docs/screenshot-en.jpg)

A movie information app built with Next.js (App Router), TypeScript and the [TMDB API](https://www.themoviedb.org/documentation/api).
It shows now-playing, trending and popular movies in Japanese, in a dark, cinema-style UI with search, details and trailers.
Movies can be saved to a watchlist that lives in the browser, with no sign-up needed.

## Features

- Featured hero slider, plus trending, new, popular and genre rows
- Movie search and details through Route Handlers, so the TMDB key stays on the server
- Movie details in a modal: overview, cast and the YouTube trailer
- Watchlist saved in the browser (`localStorage`), no account needed
- Japanese / English toggle in the top bar (UI text and TMDB data; saved in a cookie)
- Sample mode: without `TMDB_API_KEY`, the app shows fictional sample movies

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) / React 19 |
| Language | TypeScript |
| Styling | Global CSS / `next/font` / `next/image` |
| Data | TMDB API |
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

The only variable is `TMDB_API_KEY`, and it is optional: without it the app shows fictional sample movies.

## Project structure

```
app/                 pages, layout and Route Handlers (api/search, api/movies/[id])
components/          UI (hero, rows, cards, modal, top bar)
lib/tmdb.ts          TMDB access (server only) and sample data fallback
lib/i18n.ts          Japanese / English UI text
lib/localList.ts     watchlist stored in localStorage
```
