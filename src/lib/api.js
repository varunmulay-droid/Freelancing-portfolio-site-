// Thin fetch wrapper for the Betelmatrix backend (same-origin, cookie session).
export async function api(path, { method = 'GET', json, body, headers } = {}) {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: { ...(json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : body,
  })
  let data = null
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) throw Object.assign(new Error(data?.error || res.statusText), { status: res.status, data })
  return data
}

// Resize in the browser to JPEG, then upload. Returns a server URL like /uploads/abc.jpg
export async function uploadImage(file, max = 1400, quality = 0.85) {
  const src = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = reject
      i.src = src
    })
    const scale = Math.min(1, max / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * scale)
    c.height = Math.round(img.height * scale)
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', quality))
    const out = await api('/api/upload', { method: 'POST', body: blob, headers: { 'Content-Type': 'image/jpeg' } })
    return out.url
  } finally {
    URL.revokeObjectURL(src)
  }
}
