import { useCallback, useEffect, useState } from 'react'
import { seed } from './data/seed.js'

const KEY = 'portfolio-data-v1'

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Priority: this browser's edits (admin) > /site-data.json (published) > seed.js
export function useSiteData() {
  const [data, setData] = useState(() => readLocal() || seed)

  useEffect(() => {
    if (readLocal()) return
    fetch('/site-data.json', { cache: 'no-store' })
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((j) => j && j.projects && setData(j))
      .catch(() => {})
  }, [])

  const save = useCallback((next) => {
    setData(next)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      alert('Browser storage is full. Use smaller photos or export your data.')
    }
  }, [])

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY) } catch {}
    setData(seed)
  }, [])

  return { data, save, reset }
}

// Resize uploaded images so they stay small enough to store.
export function fileToDataUrl(file, max = 900, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * scale)
        c.height = Math.round(img.height * scale)
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export const slug = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Math.random().toString(36).slice(2, 6)

export const hueFrom = (str) => {
  let h = 0
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 360
  return h
}
