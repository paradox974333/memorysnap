# MemorySnap

Full-stack Next.js app — same scrapbook UI as the prototype, with photo uploads, auth, albums, circles, PIN-locked vault, and PWA install (Add to Home Screen on iOS + Android).

## Tech

- Next.js 15.5 App Router + React 19 + TypeScript
- Tailwind CSS (Material 3 theme)
- **Neon Postgres** (via `@neondatabase/serverless`) — managed DB
- **Vercel Blob** (via `@vercel/blob`) — photo storage
- JWT cookie sessions (`jose`) + bcrypt password hashing
- PWA: web manifest, generated icons, service worker

## Deploy to Vercel — step by step

You need accounts on **Vercel** (free) and **GitHub** (free). Total time: ~10 minutes.

### 1. Push code to GitHub
```bash
cd memorysnap
git init
git add .
git commit -m "MemorySnap initial commit"
# create a new private repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/memorysnap.git
git branch -M main
git push -u origin main
```

### 2. Import the project on Vercel
1. Go to https://vercel.com/new
2. Click **Import** next to your `memorysnap` repo
3. Leave all defaults. Don't deploy yet — click **"Environment Variables"** first

### 3. Provision the database (Neon)
1. In the Vercel dashboard → your project → **Storage** tab → **Create Database** → **Neon Postgres** → **Continue** → **Create**
2. Vercel automatically adds `DATABASE_URL` to your project's env vars. ✅

### 4. Provision blob storage
1. Same **Storage** tab → **Create** → **Blob** → **Continue** → **Create**
2. Vercel automatically adds `BLOB_READ_WRITE_TOKEN` to your project's env vars. ✅

### 5. Add your auth secret
1. Generate one locally: `openssl rand -hex 32` (or any long random string)
2. Vercel → Project → **Settings** → **Environment Variables** → add:
   - Name: `AUTH_SECRET`
   - Value: the string from above
3. Apply to: **Production**, **Preview**, **Development** (all three)

### 6. Deploy
1. Go to **Deployments** tab → **Redeploy** (or just push a new commit)
2. Wait ~1 minute. Click the deployment URL when it's ready.
3. Open the URL on your phone → tap browser menu → **Add to Home Screen** / **Install App** → done.

### 7. Share with friends
Send the production URL (something like `https://memorysnap.vercel.app` or `https://memorysnap-yourname.vercel.app`). They can register their own accounts and add it to their home screen too.

## What works in production

- Register / login / sign out (JWT cookie session)
- Upload photos (10 MB cap, JPEG/PNG/WebP/GIF) → stored in Vercel Blob, CDN-served
- Feed: your memories + memories from any circle you're a member of
- Albums: create with optional cover photo, item counts
- Circles: create with optional cover + description, member/memory counts
- Vault: set 4-8 digit PIN, unlock with PIN, store private memories (excluded from feed)
- PWA: installs as an app on iOS Safari ("Add to Home Screen") and Android Chrome ("Install app")

## Free tier limits (Vercel + Neon + Blob)

- Neon Postgres: 0.5 GB storage, plenty for thousands of memories
- Vercel Blob: 1 GB storage, 10 GB bandwidth/month
- Vercel hosting: 100 GB bandwidth/month
- All free, no credit card required

## Local development

```bash
cd memorysnap
npm install
cp .env.example .env.local
# Fill in DATABASE_URL + BLOB_READ_WRITE_TOKEN from Vercel (Storage → ... → .env.local)
# Set AUTH_SECRET to any string
npm run dev    # http://localhost:3000
```

You'll connect to the same Neon/Blob backing services in dev — there's no separate local DB.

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
    upload              POST -> Vercel Blob
  manifest.ts          -> PWA manifest
  icon.tsx             -> auto-generated 512x512 app icon
  apple-icon.tsx       -> auto-generated 180x180 iOS icon
components/             -> UI building blocks
lib/db.ts              -> Neon Postgres schema + types
lib/auth.ts            -> JWT + bcrypt helpers
public/sw.js           -> service worker
```
