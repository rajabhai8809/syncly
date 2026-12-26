# Syncly

Syncly is a shared listening app built with Next.js, MongoDB, Supabase, and
Socket.IO.

## Run locally

Use Node.js 20.9.0 or newer.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The landing page and production build can run without service credentials.
For database-backed accounts, rooms, and music uploads, copy `.env.example` to
`.env.local` and fill in your MongoDB and Supabase values. Google sign-in is
optional; set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to enable it. Keep
real credentials out of source control and client-side variables.

Create a private Supabase Storage bucket named `music` for audio uploads.

MP3 uploads use a bundled `ffprobe` binary; no separate system installation is
needed.

## Production

```bash
npm run build
npm run start
```

The production start command works on Windows as well as Unix-like systems.
