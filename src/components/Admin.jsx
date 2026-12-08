import { useRef, useState } from 'react'
import Avatar from './Avatar.jsx'
import { fileToDataUrl, slug } from '../store.js'

const blank = {
  title: '', category: 'Web', tagline: '', description: '', tags: [], highlights: [],
  liveUrl: '', repoUrl: '', reelUrl: '', image: '',
}

function download(name, text) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function Admin({ data, save, reset }) {
  const [tab, setTab] = useState('projects')
  const [editing, setEditing] = useState(null) // project object or null
  const fileRef = useRef(null)

  const upsertProject = (p) => {
    const exists = data.projects.some((x) => x.id === p.id)
    const projects = exists ? data.projects.map((x) => (x.id === p.id ? p : x)) : [p, ...data.projects]
    save({ ...data, projects })
    setEditing(null)
  }
  const removeProject = (id) => {
    if (confirm('Delete this project?')) save({ ...data, projects: data.projects.filter((p) => p.id !== id) })
  }
  const updateMember = (id, patch) =>
    save({ ...data, team: data.team.map((m) => (m.id === id ? { ...m, ...patch } : m)) })

  const importFile = async (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const j = JSON.parse(await f.text())
      if (!j.projects || !j.team) throw new Error('bad')
      save(j)
    } catch {
      alert('That file is not a valid site-data.json')
    }
    e.target.value = ''
  }

  return (
    <div className="admin container">
      <div className="admin-head">
        <div>
          <p className="eyebrow">Studio dashboard</p>
          <h1>Manage your site</h1>
          <p className="muted">Changes save in this browser instantly. Click <b>Publish</b> to export <code>site-data.json</code> and make them live for everyone.</p>
        </div>
        <div className="row">
          <a className="btn ghost" href="#/">← View site</a>
          <button className="btn primary" onClick={() => download('site-data.json', JSON.stringify(data, null, 2))}>Publish / Export</button>
        </div>
      </div>

      <div className="tabs">
        {['projects', 'team', 'brand'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setEditing(null) }}>
            {t === 'projects' ? 'Projects' : t === 'team' ? 'Team & Photos' : 'Brand & Links'}
          </button>
        ))}
      </div>

      {tab === 'projects' && !editing && (
        <>
          <button className="btn primary big" onClick={() => setEditing({ ...blank, id: '' })}>＋ Add new project</button>
          <div className="admin-list">
            {data.projects.map((p) => (
              <div className="admin-row glass" key={p.id}>
                <div>
                  <b>{p.title}</b> <span className="chip">{p.category}</span>
                  <div className="muted small">{p.tagline}</div>
                </div>
                <div className="row">
                  <button className="btn ghost" onClick={() => setEditing(p)}>Edit</button>
                  <button className="btn danger" onClick={() => removeProject(p.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'projects' && editing && <ProjectForm initial={editing} onSave={upsertProject} onCancel={() => setEditing(null)} />}

      {tab === 'team' && (
        <div className="team-edit">
          {data.team.map((m) => (
            <div className="glass pad member-edit" key={m.id}>
              <div className="photo-pick">
                <Avatar name={m.name} photo={m.photo} size={110} />
                <label className="btn ghost">
                  Upload photo
                  <input type="file" accept="image/*" hidden onChange={async (e) => {
                    const f = e.target.files?.[0]
                    if (f) updateMember(m.id, { photo: await fileToDataUrl(f, 500) })
                  }} />
                </label>
                {m.photo && <button className="btn danger" onClick={() => updateMember(m.id, { photo: '' })}>Remove</button>}
              </div>
              <div className="fields">
                <label>Name<input value={m.name} onChange={(e) => updateMember(m.id, { name: e.target.value })} /></label>
                <label>Role<input value={m.role} onChange={(e) => updateMember(m.id, { role: e.target.value })} /></label>
                <label>Bio<textarea rows={4} value={m.bio} onChange={(e) => updateMember(m.id, { bio: e.target.value })} /></label>
                <label>Links (one per line: Label | URL)
                  <textarea rows={3}
                    defaultValue={m.links.map((l) => `${l.label} | ${l.url}`).join('\n')}
                    onBlur={(e) => updateMember(m.id, {
                      links: e.target.value.split('\n').map((s) => s.split('|').map((x) => x.trim())).filter((a) => a[0] && a[1]).map(([label, url]) => ({ label, url })),
                    })} />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'brand' && (
        <div className="glass pad fields">
          {[['name', 'Studio name'], ['tagline', 'Tagline'], ['headline', 'Hero headline'], ['sub', 'Hero sub-text'], ['email', 'Contact email'], ['github', 'GitHub URL'], ['huggingface', 'Hugging Face URL']].map(([k, label]) => (
            <label key={k}>{label}
              <input value={data.brand[k] || ''} onChange={(e) => save({ ...data, brand: { ...data.brand, [k]: e.target.value } })} />
            </label>
          ))}
          <div className="row">
            <button className="btn ghost" onClick={() => fileRef.current.click()}>Import site-data.json</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importFile} />
            <button className="btn danger" onClick={() => confirm('Reset all edits in this browser to the original content?') && reset()}>Reset to defaults</button>
          </div>
        </div>
      )}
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
    <form className="glass pad fields" onSubmit={submit}>
      <h2>{initial.id ? 'Edit project' : 'New project'}</h2>
      <div className="grid2">
        <label>Title *<input value={p.title} onChange={set('title')} placeholder="e.g. Dental Clinic Website" /></label>
        <label>Category
          <select value={p.category} onChange={set('category')}>
            <option>Web</option><option>AI/ML</option><option>Other</option>
          </select>
        </label>
      </div>
      <label>One-line tagline<input value={p.tagline} onChange={set('tagline')} /></label>
      <label>Description<textarea rows={5} value={p.description} onChange={set('description')} /></label>
      <label>Tech tags (comma separated)<input value={p.tagsText} onChange={set('tagsText')} placeholder="React, Three.js, QLoRA" /></label>
      <label>Highlights (one per line)<textarea rows={4} value={p.highlightsText} onChange={set('highlightsText')} /></label>
      <div className="grid2">
        <label>Live / Model URL<input value={p.liveUrl} onChange={set('liveUrl')} placeholder="https://…" /></label>
        <label>GitHub repo URL<input value={p.repoUrl} onChange={set('repoUrl')} placeholder="https://github.com/…" /></label>
      </div>
      <label>Instagram reel / demo video URL<input value={p.reelUrl} onChange={set('reelUrl')} placeholder="https://www.instagram.com/reel/…" /></label>
      <div className="photo-pick row">
        {p.image && <img className="thumb" src={p.image} alt="" />}
        <label className="btn ghost">
          {p.image ? 'Change cover image' : 'Upload cover image'}
          <input type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (f) setP({ ...p, image: await fileToDataUrl(f, 1000) })
          }} />
        </label>
        {p.image && <button type="button" className="btn danger" onClick={() => setP({ ...p, image: '' })}>Remove</button>}
      </div>
      <div className="row">
        <button className="btn primary" type="submit">Save project</button>
        <button className="btn ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
