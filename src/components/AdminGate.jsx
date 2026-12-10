import { useEffect, useState } from 'react'
import Admin from './Admin.jsx'
import { api } from '../lib/api.js'

// Login is verified by the server, which sets an HttpOnly session cookie.
// Nothing secret lives in this bundle.
export default function AdminGate(props) {
  const [state, setState] = useState('checking') // checking | out | in | offline
  const [loginEnabled, setLoginEnabled] = useState(true)
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/api/me')
      .then((r) => { setLoginEnabled(r.loginEnabled); setState(r.admin ? 'in' : 'out') })
      .catch(() => setState('offline'))
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setErr('')
    try {
      await api('/api/login', { method: 'POST', json: { id, password: pw } })
      setPw('')
      setState('in')
    } catch (ex) {
      setPw('')
      setErr(ex.status ? ex.message : 'Cannot reach the server.')
    }
    setBusy(false)
  }

  const logout = async () => {
    try { await api('/api/logout', { method: 'POST' }) } catch { /* ignore */ }
    setState('out')
  }

  if (state === 'in') return <Admin {...props} onLogout={logout} />

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md items-center px-[5vw] py-28">
      <form onSubmit={submit} className="grad-border w-full bg-[#0b0c10] p-7 md:p-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Studio access</p>
        <h1 className="mt-3 font-display text-5xl leading-none">Admin <em className="grad-text pr-1">login</em></h1>

        {state === 'checking' && <p className="mt-8 text-sm text-bone/60">Checking session…</p>}
        {state === 'offline' && (
          <p role="alert" className="mt-8 text-sm text-[#ff8aa5]">
            The backend isn’t reachable. Start it with <code>npm start</code> (or deploy the Node service), then reload.
          </p>
        )}
        {state === 'out' && (
          <>
            {!loginEnabled && (
              <p role="alert" className="mt-8 text-sm text-[#ff8aa5]">
                Admin login isn’t configured on the server. Set <code>ADMIN_ID</code> and <code>ADMIN_PASSWORD</code>.
              </p>
            )}
            <div className="mt-8 grid gap-5">
              <label className="adm-label">ID<input value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" autoCapitalize="off" spellCheck={false} autoFocus /></label>
              <label className="adm-label">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></label>
            </div>
            {err && <p role="alert" className="mt-5 text-sm text-[#ff8aa5]">{err}</p>}
            <div className="mt-7 flex items-center gap-4">
              <button type="submit" disabled={busy || !loginEnabled} className="btn-pill btn-solid disabled:opacity-60">{busy ? 'Checking…' : 'Log in'}</button>
              <a href="#/" className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone/60 hover:text-bone">← Back to site</a>
            </div>
          </>
        )}
      </form>
    </div>
  )
}
