import { useCallback, useEffect, useRef, useState } from 'react'
import { seed } from '../data/seed.js'
import { api } from './api.js'

export const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6)

const merge = (j) => ({ ...seed, ...j, brand: { ...seed.brand, ...j.brand } })

// Site content lives on the server (GET /api/site). Falls back to seed.js if the
// server has nothing saved yet — or isn't reachable (e.g. plain `vite` dev).
// Admin edits autosave (debounced) to PUT /api/site.
export function useSiteData() {
  const [data, setData] = useState(seed)
  const [ready, setReady] = useState(false)
  const [saveState, setSaveState] = useState('idle') // idle | pending | saving | saved | error | unauth
  const latest = useRef(seed)
  const timer = useRef(null)

  useEffect(() => {
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), 2500)
    fetch('/api/site', { signal: ac.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.data?.projects && j.data.team) {
          const m = merge(j.data)
          latest.current = m
          setData(m)
        }
      })
      .catch(() => {})
      .finally(() => { clearTimeout(t); setReady(true) })
    return () => { clearTimeout(t); ac.abort() }
  }, [])

  const flush = useCallback(async () => {
    setSaveState('saving')
    try {
      await api('/api/site', { method: 'PUT', json: latest.current })
      setSaveState('saved')
    } catch (e) {
      setSaveState(e.status === 401 ? 'unauth' : 'error')
    }
  }, [])

  const save = useCallback((next) => {
    latest.current = next
    setData(next)
    setSaveState('pending')
    clearTimeout(timer.current)
    timer.current = setTimeout(flush, 700)
  }, [flush])

  const reset = useCallback(async () => {
    clearTimeout(timer.current)
    try {
      await api('/api/site', { method: 'DELETE' })
      setSaveState('saved')
    } catch (e) {
      setSaveState(e.status === 401 ? 'unauth' : 'error')
    }
    latest.current = seed
    setData(seed)
  }, [])

  return { data, ready, save, reset, saveState }
}
