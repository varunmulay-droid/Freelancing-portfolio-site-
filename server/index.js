// Betelmatrix backend — Express.
//   • serves the built site (dist/) and uploaded images
//   • GET  /api/site        public site content
//   • PUT  /api/site        save content           (admin)
//   • DELETE /api/site      reset to defaults      (admin)
//   • POST /api/upload      upload a JPEG image    (admin)
//   • POST /api/login | /api/logout, GET /api/me   session auth (HttpOnly cookie)
//
// Config (environment):
//   ADMIN_ID, ADMIN_PASSWORD | ADMIN_PASSWORD_HASH   admin credentials (login is disabled if unset)
//   SESSION_SECRET   signs session cookies (set a long random value in production)
//   DATA_DIR         where site.json and uploads/ live   (default ./data)
//   PORT             default 3000

import express from 'express'
import crypto from 'node:crypto'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const scrypt = promisify(crypto.scrypt)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DIST = path.join(ROOT, 'dist')
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'))
const UPLOADS = path.join(DATA_DIR, 'uploads')
const SITE_FILE = path.join(DATA_DIR, 'site.json')
const PORT = Number(process.env.PORT || 3000)
const PROD = process.env.NODE_ENV === 'production'
const SESSION_MS = 12 * 60 * 60 * 1000

fs.mkdirSync(UPLOADS, { recursive: true })

// ───────── credentials ─────────
const ADMIN_ID = (process.env.ADMIN_ID || '').trim().toLowerCase()
let pwSalt, pwHash
if (process.env.ADMIN_PASSWORD_HASH) {
  const [scheme, s, h] = process.env.ADMIN_PASSWORD_HASH.split('$')
  if (scheme === 'scrypt' && s && h) { pwSalt = Buffer.from(s, 'hex'); pwHash = Buffer.from(h, 'hex') }
} else if (process.env.ADMIN_PASSWORD) {
  pwSalt = crypto.randomBytes(16)
  pwHash = crypto.scryptSync(process.env.ADMIN_PASSWORD, pwSalt, 32)
}
const loginEnabled = Boolean(ADMIN_ID && pwSalt && pwHash)
if (!loginEnabled) console.warn('[auth] ADMIN_ID / ADMIN_PASSWORD not set — admin login is DISABLED')

let SECRET = process.env.SESSION_SECRET
if (!SECRET) {
  SECRET = crypto.randomBytes(32).toString('hex')
  console.warn('[auth] SESSION_SECRET not set — using a random one; logins reset on every restart')
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest()
const safeEq = (a, b) => crypto.timingSafeEqual(sha(a), sha(b))

async function checkCredentials(id, pw) {
  const idOk = safeEq(String(id || '').trim().toLowerCase(), ADMIN_ID)
  const derived = await scrypt(String(pw || ''), pwSalt, pwHash.length)
  const pwOk = crypto.timingSafeEqual(derived, pwHash)
  return idOk && pwOk // both always computed
}

// ───────── sessions (signed, stateless) ─────────
const b64 = (b) => Buffer.from(b).toString('base64url')
const sign = (payload) => crypto.createHmac('sha256', SECRET).update(payload).digest('base64url')

function makeToken() {
  const payload = b64(JSON.stringify({ sub: 'admin', exp: Date.now() + SESSION_MS }))
  return `${payload}.${sign(payload)}`
}
function readToken(token) {
  if (!token || typeof token !== 'string') return null
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const want = sign(payload)
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null
  try {
    const p = JSON.parse(Buffer.from(payload, 'base64url').toString())
    return p.exp > Date.now() ? p : null
  } catch { return null }
}
function cookies(req) {
  const out = {}
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}
const COOKIE = 'bm_session'
function setSession(req, res, token, maxAgeMs) {
  const secure = req.secure || PROD
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(maxAgeMs / 1000)}${secure ? '; Secure' : ''}`)
}
const isAdmin = (req) => Boolean(readToken(cookies(req)[COOKIE]))
const requireAdmin = (req, res, next) => (isAdmin(req) ? next() : res.status(401).json({ error: 'Not logged in' }))

// ───────── login rate limit ─────────
const attempts = new Map() // ip -> { n, first }
const WINDOW = 15 * 60 * 1000, MAX_FAILS = 5
setInterval(() => { const now = Date.now(); for (const [k, v] of attempts) if (now - v.first > WINDOW) attempts.delete(k) }, 60_000).unref()
function blockedFor(ip) {
  const a = attempts.get(ip)
  if (!a) return 0
  if (Date.now() - a.first > WINDOW) { attempts.delete(ip); return 0 }
  return a.n >= MAX_FAILS ? WINDOW - (Date.now() - a.first) : 0
}
const fail = (ip) => {
  const a = attempts.get(ip)
  if (!a || Date.now() - a.first > WINDOW) attempts.set(ip, { n: 1, first: Date.now() })
  else a.n++
}

// ───────── validation (never trust the client) ─────────
const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const longText = (v, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const list = (v, n, max) => (Array.isArray(v) ? v.slice(0, n).map((x) => str(x, max)).filter(Boolean) : [])
// only http(s) links or our own uploads — blocks javascript:/data: URLs
const url = (v) => { const s = str(v, 600); return /^(https?:\/\/[^\s"'<>]+|\/uploads\/[A-Za-z0-9_.-]+)?$/.test(s) ? s : '' }
const link = (v) => { const s = url(v); return s.startsWith('/uploads/') ? '' : s }
const slugId = (v) => str(v, 60).replace(/[^A-Za-z0-9_-]/g, '-') || crypto.randomBytes(5).toString('hex')
const MOTIFS = ['auto', 'matrix', 'car', 'gym', 'icecream', 'civil', 'ai']
const CATS = ['Web', 'AI/ML', 'Other']

function uniqueIds(items) {
  const seen = new Set()
  return items.map((it) => {
    let id = it.id
    while (seen.has(id)) id = `${it.id}-${crypto.randomBytes(2).toString('hex')}`
    seen.add(id)
    return { ...it, id }
  })
}

function sanitizeSite(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.projects) || !Array.isArray(d.team)) return null
  const b = d.brand && typeof d.brand === 'object' ? d.brand : {}
  return {
    brand: {
      name: str(b.name, 60) || 'Betelmatrix',
      tagline: str(b.tagline, 60),
      credit: str(b.credit, 80),
      email: str(b.email, 120),
      whatsapp: str(b.whatsapp, 25).replace(/\D/g, ''),
      instagram: link(b.instagram),
      github: link(b.github),
      huggingface: link(b.huggingface),
    },
    capabilities: (Array.isArray(d.capabilities) ? d.capabilities : []).slice(0, 8).map((c, i) => ({
      n: str(c?.n, 4) || String(i + 1).padStart(2, '0'),
      title: str(c?.title, 80),
      text: longText(c?.text, 600),
      tags: list(c?.tags, 8, 30),
    })),
    team: uniqueIds(d.team.slice(0, 12).map((m) => ({
      id: slugId(m?.id),
      name: str(m?.name, 80),
      role: str(m?.role, 80),
      bio: longText(m?.bio, 800),
      photo: url(m?.photo),
      links: (Array.isArray(m?.links) ? m.links : []).slice(0, 8)
        .map((l) => ({ label: str(l?.label, 40), url: link(l?.url) })).filter((l) => l.label && l.url),
    }))),
    projects: uniqueIds(d.projects.slice(0, 60).map((p) => ({
      id: slugId(p?.id),
      title: str(p?.title, 100) || 'Untitled',
      category: CATS.includes(p?.category) ? p.category : 'Web',
      year: str(p?.year, 8),
      role: str(p?.role, 80),
      motif: MOTIFS.includes(p?.motif) ? p.motif : 'auto',
      tagline: str(p?.tagline, 200),
      description: longText(p?.description, 1500),
      tags: list(p?.tags, 12, 30),
      highlights: list(p?.highlights, 10, 200),
      liveUrl: link(p?.liveUrl),
      repoUrl: link(p?.repoUrl),
      reelUrl: link(p?.reelUrl),
      image: url(p?.image),
    }))),
  }
}

// ───────── storage ─────────
async function readSite() {
  for (const file of [SITE_FILE, path.join(DIST, 'site-data.json')]) {
    try { return JSON.parse(await fsp.readFile(file, 'utf8')) } catch { /* try next */ }
  }
  return null
}
async function writeSite(data) {
  const tmp = `${SITE_FILE}.${process.pid}.tmp`
  try { await fsp.copyFile(SITE_FILE, `${SITE_FILE}.bak`) } catch { /* first save */ }
  await fsp.writeFile(tmp, JSON.stringify(data, null, 2))
  await fsp.rename(tmp, SITE_FILE) // atomic
}
// delete uploaded images that nothing references (and are older than 10 min)
async function gcUploads(data) {
  const used = new Set(JSON.stringify(data || {}).match(/\/uploads\/[A-Za-z0-9_.-]+/g)?.map((u) => u.slice(9)) || [])
  for (const f of await fsp.readdir(UPLOADS).catch(() => [])) {
    if (used.has(f)) continue
    const st = await fsp.stat(path.join(UPLOADS, f)).catch(() => null)
    if (st && Date.now() - st.mtimeMs > 10 * 60 * 1000) fsp.unlink(path.join(UPLOADS, f)).catch(() => {})
  }
}

// ───────── app ─────────
const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

app.use((req, res, next) => {
  res.setHeader('Content-Security-Policy', CSP)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  if (req.secure) res.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains')
  next()
})

// state-changing API calls must come from our own origin
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store')
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.origin
    if (origin) {
      let host = ''
      try { host = new URL(origin).host } catch { /* bad origin */ }
      if (host !== req.headers.host) return res.status(403).json({ error: 'Cross-origin request blocked' })
    }
  }
  next()
})

app.get('/healthz', (_req, res) => res.type('text').send('ok'))

app.get('/api/me', (req, res) => res.json({ admin: isAdmin(req), loginEnabled }))

app.post('/api/login', express.json({ limit: '2kb' }), async (req, res) => {
  if (!loginEnabled) return res.status(503).json({ error: 'Admin login is not configured on the server.' })
  const wait = blockedFor(req.ip)
  if (wait) {
    res.setHeader('Retry-After', Math.ceil(wait / 1000))
    return res.status(429).json({ error: `Too many attempts. Try again in ${Math.ceil(wait / 60000)} min.` })
  }
  const ok = await checkCredentials(req.body?.id, req.body?.password).catch(() => false)
  if (!ok) {
    fail(req.ip)
    await new Promise((r) => setTimeout(r, 400))
    return res.status(401).json({ error: 'Incorrect ID or password.' })
  }
  attempts.delete(req.ip)
  setSession(req, res, makeToken(), SESSION_MS)
  res.json({ ok: true })
})

app.post('/api/logout', (req, res) => {
  setSession(req, res, '', 0)
  res.json({ ok: true })
})

app.get('/api/site', async (_req, res) => res.json({ data: await readSite() }))

app.put('/api/site', requireAdmin, express.json({ limit: '1mb' }), async (req, res) => {
  const clean = sanitizeSite(req.body)
  if (!clean) return res.status(400).json({ error: 'Invalid site data' })
  await writeSite(clean)
  gcUploads(clean)
  res.json({ ok: true, data: clean })
})

app.delete('/api/site', requireAdmin, async (_req, res) => {
  await fsp.unlink(SITE_FILE).catch(() => {})
  gcUploads(null)
  res.json({ ok: true })
})

app.post('/api/upload', requireAdmin, express.raw({ type: 'image/jpeg', limit: '4mb' }), async (req, res) => {
  const buf = req.body
  const isJpeg = Buffer.isBuffer(buf) && buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  if (!isJpeg) return res.status(400).json({ error: 'Upload a JPEG image (max 4 MB).' })
  const name = `${crypto.randomBytes(12).toString('hex')}.jpg`
  await fsp.writeFile(path.join(UPLOADS, name), buf)
  res.json({ url: `/uploads/${name}` })
})

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }))

app.use('/uploads', express.static(UPLOADS, {
  index: false, dotfiles: 'deny', maxAge: '30d', immutable: true,
  setHeaders: (res) => res.setHeader('Content-Type', 'image/jpeg'),
}))

app.use(express.static(DIST, {
  index: false,
  setHeaders: (res, file) => {
    if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  },
}))

app.get('*', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache')
  res.sendFile(path.join(DIST, 'index.html'), (err) => err && next())
})

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Too large' })
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Bad JSON' })
  console.error(err)
  res.status(500).json({ error: 'Server error' })
})

app.listen(PORT, () => console.log(`Betelmatrix server on :${PORT}  (data: ${DATA_DIR})`))
