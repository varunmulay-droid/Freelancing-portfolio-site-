import { useState } from 'react'
import Admin from './Admin.jsx'

// Client-side gate for the admin screen. Only a salted PBKDF2 hash is stored here, never the password.
// NOTE: this is a deterrent, not server security — the site is static. The admin only edits the
// visitor's own browser copy until site-data.json is committed, so nothing live can be changed from here.
const SALT = 'betelmatrix-admin-v1'
const ITER = 150000
const HASH = '794adf9c85aaa698e35feff577aed5c1730862e28f62682432985a939966bb32'
const KEY = 'bm-admin-session'

async function digest(id, pw) {
  const enc = new TextEncoder()
  const base = await crypto.subtle.importKey('raw', enc.encode(id.trim().toLowerCase() + '\u0000' + pw), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(SALT), iterations: ITER, hash: 'SHA-256' }, base, 256)
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const read = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }

export default function AdminGate(props) {
  const [ok, setOk] = useState(read)
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [fails, setFails] = useState(0)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    await new Promise((r) => setTimeout(r, Math.min(4000, fails * 700))) // slow repeated guesses
    let good = false
    try { good = (await digest(id, pw)) === HASH } catch { setErr('This browser cannot run the secure login (needs HTTPS).') }
    if (good) {
      try { sessionStorage.setItem(KEY, '1') } catch { /* session only */ }
      setOk(true)
    } else {
      setFails((n) => n + 1)
      setErr((e0) => e0 || 'Incorrect ID or password.')
      setPw('')
    }
    setBusy(false)
  }

  const logout = () => {
    try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
    setOk(false)
    setId('')
    setPw('')
  }

  if (ok) return <Admin {...props} onLogout={logout} />

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md items-center px-[5vw] py-28">
      <form onSubmit={submit} className="grad-border w-full bg-[#0b0c10] p-7 md:p-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Studio access</p>
        <h1 className="mt-3 font-display text-5xl leading-none">Admin <em className="grad-text pr-1">login</em></h1>
        <div className="mt-8 grid gap-5">
          <label className="adm-label">ID<input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoCapitalize="off" spellCheck={false} autoFocus /></label>
          <label className="adm-label">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
        </div>
        {err && <p role="alert" className="mt-5 text-sm text-[#ff8aa5]">{err}</p>}
        <div className="mt-7 flex items-center gap-4">
          <button type="submit" disabled={busy} className="btn-pill btn-solid disabled:opacity-60">{busy ? 'Checking…' : 'Log in'}</button>
          <a href="#/" className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone/60 hover:text-bone">← Back to site</a>
        </div>
      </form>
    </div>
  )
}
