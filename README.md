# MemorySnap

Full-stack Next.js app — scrapbook UI with photo uploads, auth, albums, circles, PIN-locked vault, and PWA install (Add to Home Screen on iOS + Android).

## Tech

- Next.js 15.5 App Router + React 19 + TypeScript
- Tailwind CSS (Material 3 theme)
- **Postgres** (via `@neondatabase/serverless` — works against any Postgres incl. Neon)
- **Hybrid file storage** — Vercel Blob if `BLOB_READ_WRITE_TOKEN` is set, else local disk
- JWT cookie sessions (`jose`) + bcrypt password hashing
- PWA: web manifest, generated icons, service worker

## Deploy — pick one

### A. Self-host on your own VM with Docker (recommended for you)

Prereqs on the VM: Docker + Docker Compose.

```bash
# On your VM
git clone <your-repo-url> memorysnap && cd memorysnap
cp .env.example .env
# Edit .env: set AUTH_SECRET (random string) and POSTGRES_PASSWORD (anything strong)
docker compose up -d --build
```

That's it. App is on **port 3000**.

- Open in browser: `http://<your-vm-public-ip>:3000`
- Make sure the VM's firewall / security group allows inbound TCP 3000.
- Photos are saved in a Docker volume named `uploads` (survives restarts).
- DB is in a Docker volume named `pgdata` (survives restarts).

**Logs / restart:**
```bash
docker compose logs -f app   # live logs
docker compose restart app   # restart after env change
docker compose down          # stop everything (volumes persist)
docker compose pull && docker compose up -d --build   # update + redeploy
```

### B. Self-host + HTTPS (needed for "Install App" / "Add to Home Screen")

PWA install only works over HTTPS. Easiest way: free Let's Encrypt cert via Caddy.

1. Point a domain's DNS A record at your VM's public IP (e.g. `memorysnap.example.com → 1.2.3.4`)
2. In `.env`, set: `DOMAIN=memorysnap.example.com`
3. Open ports 80 + 443 in the VM firewall
4. Start with the `https` profile:
   ```bash
   docker compose --profile https up -d --build
   ```
5. Wait ~30 seconds — Caddy auto-fetches the TLS cert. Open `https://your-domain` and "Add to Home Screen" works.

### C. Deploy to Vercel (no VM needed, free tier)

Same code, just different env vars. See README in repo history for the click-by-click Vercel guide.

Summary:
1. Push to GitHub → import on vercel.com → Deploy
2. In Vercel **Storage** tab → Create Database (Neon Postgres) → Create Blob — both auto-fill their env vars
3. Add `AUTH_SECRET` env var
4. Redeploy

## What works in production

- Register / login / sign out (JWT cookie session)
- Upload photos (10 MB cap, JPEG/PNG/WebP/GIF)
- Feed: your memories + memories from circles you're a member of
- Albums: create with optional cover, item counts
- Circles: create with cover + description, member/memory counts
- Vault: set 4-8 digit PIN, unlock with PIN, store private memories (excluded from feed)
- PWA install on iOS Safari ("Add to Home Screen") and Android Chrome ("Install app")

## Local dev

```bash
npm install
# Start a local Postgres (or use Docker: `docker compose up -d db`)
cp .env.example .env.local
# Set AUTH_SECRET and DATABASE_URL=postgres://memorysnap:<pwd>@localhost:5432/memorysnap?sslmode=disable
npm run dev   # http://localhost:3000
```

## Layout

```
app/
  (main)/              -> protected pages
    page.tsx           -> Feed
    albums/page.tsx
    vault/page.tsx
    circles/page.tsx
  login/page.tsx       -> sign in / register
  api/
    auth/{login,register,logout,me}
    memories            GET (feed/vault), POST
    albums              GET, POST
    circles             GET, POST
    vault               POST set-pin, PUT verify
    upload              POST (Vercel Blob if token else local disk)
  manifest.ts          -> PWA manifest
  icon.tsx             -> auto-generated 512x512 app icon
  apple-icon.tsx       -> auto-generated 180x180 iOS icon
components/             -> UI building blocks
lib/db.ts              -> Postgres schema + types
lib/auth.ts            -> JWT + bcrypt helpers
public/sw.js           -> service worker
Dockerfile             -> multi-stage build, ~150 MB image
docker-compose.yml     -> app + Postgres + optional Caddy
Caddyfile              -> auto-HTTPS reverse proxy
```
