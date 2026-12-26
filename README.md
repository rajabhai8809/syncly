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
The app uses a custom Node.js server for Socket.IO, so deploy the complete app
to an always-on Node.js web service (for example, Render or Railway):

- Build command: `npm ci && npm run build`
- Start command: `npm run start`
- Runtime: Node.js 20.9.0 or newer

Configure the variables from `.env.example` in the host dashboard. Set
`AUTH_URL` and `NEXT_PUBLIC_APP_URL` to the deployed HTTPS origin, and set
`SYNCly_ALLOWED_ORIGINS` to that origin as well (comma-separated if needed).
`NEXT_PUBLIC_APP_URL` must be set before building. Keep the service on an
always-on instance; sleeping or serverless deployments interrupt realtime
room connections. The app's Socket.IO client connects to the same origin as
the web app.

Vercel's standard Next.js deployment does not start this project's custom
`server.js`. Its Socket.IO server therefore is not available there; deploy the
whole app on the persistent Node.js service instead.
