# Freelancing Portfolio Site — Varun × Shravani

Premium agency website: React + Vite, Three.js shader hero, Lenis smooth scroll, Framer Motion transitions, fully responsive.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs /dist
```

## Deploy (one touch)
1. Push this repo to GitHub.
2. Render Dashboard → **New → Blueprint** → select the repo. `render.yaml` does the rest (static site, SPA rewrite, caching).

## Adding projects and photos (no code)
Open **`/#/admin`** on the site.
- **Projects → Add new project**: title, category (Web / AI/ML / Other), description, tags, highlights, live URL, GitHub URL, Instagram reel URL, cover image.
- **Team & Photos**: upload your photo and Shravani's, edit bio, role and links.
- **Brand & Links**: headline, contact email, GitHub / Hugging Face.

Edits save in your browser instantly. To make them live for every visitor:
1. Admin → **Publish / Export** (downloads `site-data.json`).
2. Put that file in `public/site-data.json`, commit and push. Render redeploys automatically.

> Note: `/#/admin` is not password-protected (the site is static). It only changes your own browser's copy until you publish the JSON, so visitors can't alter the live site.

## Permanent content
Edit `src/data/seed.js` for the default content shipped with the site.
