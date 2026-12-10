# Betelmatrix Freelancing — Varun × Shravani

Cinematic studio site. React + Vite, React Three Fiber with custom GLSL, GSAP ScrollTrigger, Lenis, Tailwind + custom CSS, Motion.

## Run
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # -> dist/
```

## Deploy (one touch)
Render Dashboard → **New → Blueprint** → pick this repo. `render.yaml` configures a static site with SPA rewrite and asset caching.

## Add projects, photos, contact (no code)
Open **`/#/admin`**.
- **Projects** — add / edit / reorder / delete. Fields: title, category, year, role, tagline, description, tags, highlights, live / GitHub / reel URLs, and a screenshot.
- **Team & photos** — upload each person's photo, edit bio, role and links; add more members.
- **Brand & contact** — set the contact email (powers the "Start a project" button), WhatsApp, Instagram, GitHub, Hugging Face.

Edits save in your browser. To make them live for everyone: **Publish / Export** → put the downloaded `site-data.json` in `public/` → commit and push.
`/#/admin` sits behind a login. Because the site is static, this is a browser-side gate (only a salted PBKDF2 hash is in the code), not server security. The admin only changes your own browser's copy until you publish the JSON, so visitors cannot alter the live site. To change the login, recompute `HASH` in `src/components/AdminGate.jsx` (see the comment there).

Projects without a screenshot get a procedurally drawn editorial poster (pick its style in Admin). Upload a real screenshot to replace it — it feeds the same WebGL showcase.

## Architecture
```
src/
  webgl/    HeroScene (liquid-metal blob), Showcase (transition plane), glsl.js, Adaptive (dynamic DPR), fallbacks
  components/  Hero, Statement, Capabilities, Work (pinned desktop / stacked mobile), Process, Team, Contact, Admin, Nav, Cursor, Magnetic, Reveal
  hooks/    useSmoothScroll (Lenis on GSAP ticker), useMedia
  lib/      gsap, lenis, quality tiers, posters, store
  data/     seed.js (default content)
```
- **Hero shader:** simplex-noise vertex displacement with re-derived normals; fragment shades from a procedural studio environment (soft boxes + teal strip), thin-film iridescence and Fresnel. No textures.
- **Showcase shader:** one canvas for all projects; noise-edged liquid wipe, chromatic split, pointer lens.
- **Performance:** three/R3F are lazy-loaded chunks; canvases pause off-screen; quality tiers (vertex count, DPR ceiling, texture size) by device; frame-time-driven DPR adaptation.
- **Fallbacks:** no WebGL / context loss → static matrix graphic (hero) and 2D posters (work). Mobile, tablet, short screens and `prefers-reduced-motion` use a calm stacked layout with no pinning, no Lenis, and a still hero frame.
