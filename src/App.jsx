import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Lenis from 'lenis'
import Hero3D from './components/Hero3D.jsx'
import Avatar from './components/Avatar.jsx'
import Admin from './components/Admin.jsx'
import { useSiteData, hueFrom } from './store.js'

const fade = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.2, 0.7, 0.2, 1] } } }
const view = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '-60px' }, variants: fade }

function useHash() {
  const [h, setH] = useState(window.location.hash || '#/')
  useEffect(() => {
    const f = () => setH(window.location.hash || '#/')
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

export default function App() {
  const { data, save, reset } = useSiteData()
  const hash = useHash()
  const isAdmin = hash.startsWith('#/admin')

  // Smooth scrolling (Lenis)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.15 })
    let raf
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); lenis.destroy() }
  }, [isAdmin])

  useEffect(() => { document.title = isAdmin ? 'Admin — ' + data.brand.name : data.brand.name + ' — ' + data.brand.tagline }, [isAdmin, data.brand])

  return (
    <>
      <Nav brand={data.brand} admin={isAdmin} />
      {isAdmin ? (
        <Admin data={data} save={save} reset={reset} />
      ) : (
        <main>
          <Hero brand={data.brand} count={data.projects.length} />
          <Services items={data.services} />
          <Projects projects={data.projects} />
          <Team team={data.team} />
          <Contact brand={data.brand} />
        </main>
      )}
      <footer className="footer container">
        <span>© {new Date().getFullYear()} {data.brand.name}</span>
        <a href="#/admin">Admin</a>
      </footer>
    </>
  )
}

function Nav({ brand, admin }) {
  const go = (id) => (e) => {
    e.preventDefault()
    if (admin) { window.location.hash = '#/'; setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 80) }
    else document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <header className="nav">
      <a className="logo" href="#/"><i />{brand.name}</a>
      <nav>
        <a href="#work" onClick={go('work')}>Work</a>
        <a href="#team" onClick={go('team')}>Team</a>
        <a className="btn primary sm" href="#contact" onClick={go('contact')}>Hire us</a>
      </nav>
    </header>
  )
}

function Hero({ brand, count }) {
  return (
    <section className="hero">
      <Hero3D />
      <div className="hero-fade" />
      <div className="container hero-inner">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>● {brand.tagline} · Available for freelance</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.9 }}>{brand.headline}</motion.h1>
        <motion.p className="lead" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9 }}>{brand.sub}</motion.p>
        <motion.div className="row" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <a className="btn primary big" href="#work" onClick={(e) => { e.preventDefault(); document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' }) }}>See our work</a>
          <a className="btn ghost big" href="#contact" onClick={(e) => { e.preventDefault(); document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }) }}>Start a project</a>
        </motion.div>
        <motion.div className="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          <div><b>{count}</b><span>Projects</span></div>
          <div><b>2</b><span>Specialists</span></div>
          <div><b>Web + AI</b><span>One studio</span></div>
        </motion.div>
      </div>
    </section>
  )
}

function Services({ items }) {
  return (
    <section className="container section">
      <div className="cards3">
        {items.map((s, i) => (
          <motion.div key={s.title} className="glass pad service" {...view} transition={{ delay: i * 0.08 }}>
            <div className="icon">{s.icon}</div>
            <h3>{s.title}</h3>
            <p className="muted">{s.text}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Projects({ projects }) {
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(null)
  const cats = useMemo(() => ['All', ...Array.from(new Set(projects.map((p) => p.category)))], [projects])
  const list = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const esc = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <section id="work" className="container section">
      <motion.div {...view}>
        <p className="eyebrow">Selected work</p>
        <h2>Projects</h2>
      </motion.div>
      <div className="filters">
        {cats.map((c) => <button key={c} className={filter === c ? 'on' : ''} onClick={() => setFilter(c)}>{c}</button>)}
      </div>
      <motion.div layout className="grid">
        <AnimatePresence mode="popLayout">
          {list.map((p) => (
            <motion.article layout key={p.id} className="card glass" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} whileHover={{ y: -6 }} onClick={() => setOpen(p)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setOpen(p)}>
              <Cover p={p} />
              <div className="card-body">
                <span className="chip">{p.category}</span>
                <h3>{p.title}</h3>
                <p className="muted">{p.tagline}</p>
                <div className="tags">{p.tags.slice(0, 4).map((t) => <span key={t}>{t}</span>)}</div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
      {list.length === 0 && <p className="muted">No projects yet.</p>}

      <AnimatePresence>
        {open && (
          <motion.div className="modal-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.div className="modal glass" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={open.title}>
              <button className="close" onClick={() => setOpen(null)} aria-label="Close">✕</button>
              <Cover p={open} tall />
              <div className="modal-body">
                <span className="chip">{open.category}</span>
                <h2>{open.title}</h2>
                <p className="muted">{open.description}</p>
                {open.highlights?.length > 0 && <ul>{open.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                <div className="tags">{open.tags.map((t) => <span key={t}>{t}</span>)}</div>
                <div className="row">
                  {open.liveUrl && <a className="btn primary" href={open.liveUrl} target="_blank" rel="noreferrer">{open.category === 'AI/ML' ? 'View model ↗' : 'Live site ↗'}</a>}
                  {open.repoUrl && <a className="btn ghost" href={open.repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
                  {open.reelUrl && <a className="btn ghost" href={open.reelUrl} target="_blank" rel="noreferrer">Watch reel ↗</a>}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

function Cover({ p, tall }) {
  const h = hueFrom(p.title)
  return (
    <div className={'cover' + (tall ? ' tall' : '')} style={p.image ? undefined : { background: `radial-gradient(circle at 25% 20%, hsl(${h} 90% 60% / .9), transparent 55%), radial-gradient(circle at 80% 80%, hsl(${(h + 70) % 360} 90% 55% / .8), transparent 55%), #0a0c1c` }}>
      {p.image ? <img src={p.image} alt={p.title} loading="lazy" /> : <span>{p.category === 'AI/ML' ? '⌬' : '◧'}</span>}
    </div>
  )
}

function Team({ team }) {
  return (
    <section id="team" className="container section">
      <motion.div {...view}>
        <p className="eyebrow">The team</p>
        <h2>Two people. One studio.</h2>
      </motion.div>
      <div className="team">
        {team.map((m, i) => (
          <motion.div key={m.id} className="glass pad member" {...view} transition={{ delay: i * 0.1 }}>
            <Avatar name={m.name} photo={m.photo} size={132} />
            <h3>{m.name}</h3>
            <span className="chip">{m.role}</span>
            <p className="muted">{m.bio}</p>
            <div className="row center">{m.links.map((l) => <a key={l.url} className="btn ghost sm" href={l.url} target="_blank" rel="noreferrer">{l.label} ↗</a>)}</div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Contact({ brand }) {
  const mail = brand.email ? `mailto:${brand.email}` : null
  return (
    <section id="contact" className="container section">
      <motion.div className="cta glass" {...view}>
        <h2>Have a project in mind?</h2>
        <p className="muted">Tell us what you need — a website, a model, or both. We reply with a plan and a clear quote.</p>
        <div className="row center">
          {mail && <a className="btn primary big" href={mail}>Email us</a>}
          {brand.github && <a className="btn ghost big" href={brand.github} target="_blank" rel="noreferrer">GitHub</a>}
          {brand.huggingface && <a className="btn ghost big" href={brand.huggingface} target="_blank" rel="noreferrer">Hugging Face</a>}
        </div>
        {!mail && <p className="muted small">Add your contact email in Admin → Brand &amp; Links to show an “Email us” button.</p>}
      </motion.div>
    </section>
  )
}
