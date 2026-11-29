# Movie Info App

**English** | [日本語](README.ja.md)

**▶ Demo: https://next-movieinfo.vercel.app**

![Screenshot](docs/screenshot.png)

A movie information app built with Next.js, TypeScript and the [TMDB API](https://www.themoviedb.org/documentation/api).
It shows now-playing and popular movies in Japanese, with search, details and trailers.
Users can sign in with Google (Supabase Auth), like movies and edit their profile.

## Features

- A movie carousel, plus now-playing and popular lists
- Movie search (through an API route, so the TMDB key stays on the server)
- Movie details in a modal: overview, cast and the YouTube trailer
- Google sign-in with Supabase Auth
- Likes and a profile page (nickname, avatar upload) stored in Supabase

## Tech stack

| | |
|---|---|
| Framework | Next.js 13 (Pages Router) / React 18 |
| Language | TypeScript |
| Styling | Tailwind CSS / CSS Modules / Swiper |
| Data | TMDB API |
| Auth and database | Supabase (Auth, Postgres, Storage) |
| Hosting | Vercel |

## Getting started

Create `.env.local`:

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

The Supabase project needs `users`, `movies` and `likes` tables and an `avatars` storage bucket, and Google enabled as an auth provider.
