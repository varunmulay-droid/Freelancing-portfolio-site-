import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { slug } from '../lib/store.js'
import { uploadImage } from '../lib/api.js'
import { MOTIF_OPTIONS } from '../lib/posters.js'

const blank = {
  id: '', title: '', category: 'Web', year: String(new Date().getFullYear()), role: 'Design & development',
  motif: 'auto', tagline: '', description: '', tags: [], highlights: [],
  liveUrl: '', repoUrl: '', reelUrl: '', image: '',
}

function download(name, text) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

const STATUS = {
  idle: ['', 'text-bone/40'],
  pending: ['Unsaved changes…', 'text-bone/50'],
  saving: ['Saving…', 'text-bone/50'],
  saved: ['✓ Saved — live on the site', 'text-electric'],
  error: ['Could not save — check your connection and edit again', 'text-[#ff8aa5]'],
  unauth: ['Session expired', 'text-[#ff8aa5]'],
}

// Upload to the server; alert on failure instead of silently losing the photo.
async function pickImage(file, max) {
  try { return await uploadImage(file, max) } catch (e) {
    alert(e.status === 401 ? 'Your session expired — log in again.' : `Upload failed: ${e.message}`)
    return null
  }
}

export default function Admin({ data, save, reset, saveState = 'idle', onLogout }) {
  const [tab, setTab] = useState('projects')
  const [editing, setEditing] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => { if (saveState === 'unauth') onLogout?.() }, [saveState, onLogout])

  const upsert = (p) => {
    const exists = data.projects.some((x) => x.id === p.id)
    save({ ...data, projects: exists ? data.projects.map((x) => (x.id === p.id ? p : x)) : [...data.projects, p] })
    setEditing(null)
  }
  const remove = (id) => {
    if (confirm('Delete this project?')) save({ ...data, projects: data.projects.filter((p) => p.id !== id) })
  }
  const move = (i, d) => {
    const arr = [...data.projects]
    const j = i + d
    if (j < 0 || j >= arr.length) return
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    save({ ...data, projects: arr })
  }
  const updateMember = (id, patch) => save({ ...data, team: data.team.map((m) => (m.id === id ? { ...m, ...patch } : m)) })
  const addMember = () =>
    save({ ...data, team: [...data.team, { id: slug('member'), name: 'New member', role: 'Role', bio: '', photo: '', links: [] }] })
  const removeMember = (id) => confirm('Remove this team member?') && save({ ...data, team: data.team.filter((m) => m.id !== id) })

  const importFile = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const j = JSON.parse(await f.text())
      if (!j.projects || !j.team) throw new Error('bad')
      save(j)
    } catch {
      alert('That file is not a valid backup')
    }
    e.target.value = ''
  }

  const tabs = [['projects', 'Projects'], ['team', 'Team & photos'], ['brand', 'Brand & contact']]

  return (
    <div className="adm mx-auto max-w-5xl px-[5vw] pb-24 pt-32">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Studio dashboard</p>
          <h1 className="mt-3 font-display text-5xl md:text-6xl">Manage the site</h1>
          <p className="mt-3 max-w-xl text-sm text-bone/60">
            Changes save to the server automatically and go live on the site straight away.
          </p>
          <p role="status" className={'mt-2 font-mono text-[11px] uppercase tracking-[0.14em] ' + STATUS[saveState][1]}>{STATUS[saveState][0]}</p>
        </div>
        <div className="flex gap-3">
          <a href="#/" className="btn-pill">← View site</a>
          {onLogout && <button className="btn-pill" onClick={onLogout}>Log out</button>}
          <button className="btn-pill btn-solid" onClick={() => download('site-backup.json', JSON.stringify(data, null, 2))}>Export backup</button>
        </div>
      </div>

      <div className="mb-8 flex gap-1 border-b border-bone/15" role="tablist">
        {tabs.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setEditing(null) }} className={'adm-tab ' + (tab === k ? 'on' : '')}>{l}</button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab + (editing ? 'e' : '')} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          {tab === 'projects' && !editing && (
            <>
              <button className="btn-pill btn-solid mb-6" onClick={() => setEditing({ ...blank })}>＋ Add new project</button>
              <ul className="space-y-3">
                {data.projects.map((p, i) => (
                  <li key={p.id} className="adm-card flex flex-wrap items-center justify-between gap-4 p-4 md:p-5">
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs text-bone/40">{String(i + 1).padStart(2, '0')}</span>
                      <div>
                        <p className="font-medium">{p.title} <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-electric">{p.category}</span></p>
                        <p className="text-sm text-bone/50">{p.tagline}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button className="btn-mini" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
                      <button className="btn-mini" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
                      <button className="btn-mini" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn-mini danger" onClick={() => remove(p.id)}>Delete</button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {tab === 'projects' && editing && <ProjectForm initial={editing} onSave={upsert} onCancel={() => setEditing(null)} />}

          {tab === 'team' && (
            <div className="space-y-6">
              {data.team.map((m) => (
                <div key={m.id} className="adm-card grid gap-6 p-6 md:grid-cols-[180px_1fr]">
                  <div className="flex flex-col items-center gap-3">
                    <div className="grid aspect-[4/5] w-full place-items-center overflow-hidden bg-graphite-700">
                      {m.photo ? <img src={m.photo} alt={m.name} className="h-full w-full object-cover" /> : <span className="font-display text-7xl italic">{m.name[0]}</span>}
                    </div>
                    <label className="btn-mini cursor-pointer">
                      Upload photo
                      <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const u = await pickImage(f, 900); if (u) updateMember(m.id, { photo: u }); e.target.value = '' }} />
                    </label>
                    {m.photo && <button className="btn-mini danger" onClick={() => updateMember(m.id, { photo: '' })}>Remove photo</button>}
                  </div>
                  <div className="grid gap-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="adm-label">Name<input value={m.name} onChange={(e) => updateMember(m.id, { name: e.target.value })} /></label>
                      <label className="adm-label">Role<input value={m.role} onChange={(e) => updateMember(m.id, { role: e.target.value })} /></label>
                    </div>
                    <label className="adm-label">Bio<textarea rows={4} value={m.bio} onChange={(e) => updateMember(m.id, { bio: e.target.value })} /></label>
                    <label className="adm-label">Links — one per line: Label | URL
                      <textarea rows={3} defaultValue={m.links.map((l) => `${l.label} | ${l.url}`).join('\n')}
                        onBlur={(e) => updateMember(m.id, { links: e.target.value.split('\n').map((s) => s.split('|').map((x) => x.trim())).filter((a) => a[0] && a[1]).map(([label, url]) => ({ label, url })) })} />
                    </label>
                    {data.team.length > 1 && <button className="btn-mini danger justify-self-start" onClick={() => removeMember(m.id)}>Remove member</button>}
                  </div>
                </div>
              ))}
              <button className="btn-pill" onClick={addMember}>＋ Add team member</button>
            </div>
          )}

          {tab === 'brand' && (
            <div className="adm-card grid gap-4 p-6">
              {[['name', 'Studio name'], ['tagline', 'Tagline'], ['credit', 'Credit line'], ['email', 'Contact email (powers “Start a project”)'], ['whatsapp', 'WhatsApp number (optional, with country code)'], ['instagram', 'Instagram URL'], ['github', 'GitHub URL'], ['huggingface', 'Hugging Face URL']].map(([k, label]) => (
                <label key={k} className="adm-label">{label}
                  <input value={data.brand[k] || ''} onChange={(e) => save({ ...data, brand: { ...data.brand, [k]: e.target.value } })} />
                </label>
              ))}
              <div className="mt-2 flex flex-wrap gap-3">
                <button className="btn-pill" onClick={() => fileRef.current.click()}>Import backup</button>
                <input ref={fileRef} type="file" accept="application/json" hidden onChange={importFile} />
                <button className="btn-mini danger" onClick={() => confirm('Reset every edit in this browser to the original content?') && reset()}>Reset to defaults</button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function ProjectForm({ initial, onSave, onCancel }) {
  const [p, setP] = useState({
    ...initial,
    tagsText: (initial.tags || []).join(', '),
    highlightsText: (initial.highlights || []).join('\n'),
  })
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    if (!p.title.trim()) return alert('Please add a title')
    const { tagsText, highlightsText, ...rest } = p
    onSave({
      ...rest,
      id: p.id || slug(p.title),
      tags: tagsText.split(',').map((s) => s.trim()).filter(Boolean),
      highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean),
    })
  }

  return (
    <form className="adm-card grid gap-4 p-6" onSubmit={submit}>
      <h2 className="font-display text-4xl">{initial.id ? 'Edit project' : 'New project'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="adm-label">Title *<input value={p.title} onChange={set('title')} placeholder="e.g. Dental Clinic Website" /></label>
        <label className="adm-label">Category
          <select value={p.category} onChange={set('category')}><option>Web</option><option>AI/ML</option><option>Other</option></select>
        </label>
        <label className="adm-label">Year<input value={p.year} onChange={set('year')} /></label>
        <label className="adm-label">Your role<input value={p.role} onChange={set('role')} /></label>
      </div>
      <label className="adm-label">One-line tagline<input value={p.tagline} onChange={set('tagline')} /></label>
      <label className="adm-label">Description<textarea rows={5} value={p.description} onChange={set('description')} /></label>
      <label className="adm-label">Tech tags (comma separated)<input value={p.tagsText} onChange={set('tagsText')} placeholder="React, Three.js, QLoRA" /></label>
      <label className="adm-label">Highlights (one per line)<textarea rows={4} value={p.highlightsText} onChange={set('highlightsText')} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="adm-label">Live / model URL<input value={p.liveUrl} onChange={set('liveUrl')} placeholder="https://…" /></label>
        <label className="adm-label">GitHub repo URL<input value={p.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/…" /></label>
      </div>
      <label className="adm-label">Instagram reel / demo video URL<input value={p.reelUrl} onChange={set('reelUrl')} /></label>

      <div className="grid gap-4 border-t border-bone/15 pt-4 sm:grid-cols-2">
        <label className="adm-label">Visual style (used when there is no screenshot)
          <select value={p.motif} onChange={set('motif')}>{MOTIF_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <div className="flex flex-wrap items-end gap-3">
          {p.image && <img className="h-14 w-20 object-cover" src={p.image} alt="" />}
          <label className="btn-mini cursor-pointer">
            {p.image ? 'Change screenshot' : 'Upload screenshot'}
            <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const u = await pickImage(f, 1600); if (u) setP((cur) => ({ ...cur, image: u })); e.target.value = '' }} />
          </label>
          {p.image && <button type="button" className="btn-mini danger" onClick={() => setP({ ...p, image: '' })}>Remove</button>}
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <button className="btn-pill btn-solid" type="submit">Save project</button>
        <button className="btn-pill" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
