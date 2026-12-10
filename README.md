# Betelmatrix — Freelancing · Varun × Shravani

Cinematic agency site. React + Vite, React Three Fiber + custom GLSL, GSAP ScrollTrigger, Lenis, Motion, Tailwind.
A small Node/Express backend serves the site, stores content, handles uploads and protects the admin.

## Run locally

```bash
npm install
cp .env.example .env          # then fill in ADMIN_ID / ADMIN_PASSWORD
npm run build && npm start    # http://localhost:3000
```

Frontend dev with hot reload: run `npm start` in one terminal and `npm run dev` in another
(Vite proxies `/api` and `/uploads` to port 3000).

## Admin

Open `/#/admin` and log in. Changes autosave to the server and go live immediately:
add / edit / reorder projects, upload screenshots and team photos, edit bios, brand and contact details.
"Export backup" downloads a JSON copy; "Import backup" restores one.

Credentials come **only from environment variables** — never from the repo:

| Variable | Purpose |
| --- | --- |
| `ADMIN_ID` | admin username (case-insensitive) |
| `ADMIN_PASSWORD` | admin password, **or** use `ADMIN_PASSWORD_HASH` (`npm run hash -- "password"`) |
| `SESSION_SECRET` | signs the session cookie (Render generates one) |
| `DATA_DIR` | where `site.json` and `uploads/` live |

Security: salted scrypt verification, HttpOnly + SameSite=Strict signed session cookie, login rate limit
(5 failures / 15 min / IP), same-origin check on writes, strict server-side validation of all saved content,
JPEG-only uploads checked by magic bytes, CSP and security headers.

## Deploy on Render

1. Render → **New → Blueprint** → pick this repo (uses `render.yaml`).
2. When prompted, set `ADMIN_ID` and `ADMIN_PASSWORD`.
3. Deploy.

**Data persistence:** the free plan's disk is ephemeral — admin edits and uploads are lost on redeploy/restart.
For a permanent site use a paid plan with a disk: uncomment the `disk` block in `render.yaml` and set `DATA_DIR=/var/data`.
Until then, use "Export backup" regularly, or commit seed changes to `src/data/seed.js`.

## Structure

```
server/      Express API, auth, uploads, sanitising
src/webgl/   hero scene, showcase transition shader, GLSL, fallbacks
src/components/  sections, admin, brief form (WhatsApp)
src/lib/     gsap/lenis setup, quality tiers, data store, api client
src/data/seed.js  default content
```
