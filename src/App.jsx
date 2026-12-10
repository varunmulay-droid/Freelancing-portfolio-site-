import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from './lib/gsap.js'
import { useSiteData } from './lib/store.js'
import { useReducedMotion } from './hooks/useMedia.js'
import { useSmoothScroll } from './hooks/useSmoothScroll.js'
import Nav from './components/Nav.jsx'
import Cursor from './components/Cursor.jsx'
import BriefModal from './components/BriefModal.jsx'
import Hero from './components/Hero.jsx'
import Statement from './components/Statement.jsx'
import Capabilities from './components/Capabilities.jsx'
import Work from './components/Work.jsx'
import Process from './components/Process.jsx'
import Team from './components/Team.jsx'
import Contact from './components/Contact.jsx'
import { useReveals } from './components/Reveal.jsx'

const Admin = lazy(() => import('./components/AdminGate.jsx'))

function useHash() {
  const [h, setH] = useState(window.location.hash || '#/')
  useEffect(() => {
    const f = () => setH(window.location.hash || '#/')
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

function Site({ data }) {
  useReveals([data.projects.length])
  return (
    <main>
      <Hero brand={data.brand} />
      <Statement />
      <Capabilities items={data.capabilities} />
      <Work projects={data.projects} />
      <Process />
      <Team team={data.team} />
      <Contact brand={data.brand} />
    </main>
  )
}

export default function App() {
  const { data, ready, save, reset, saveState } = useSiteData()
  const hash = useHash()
  const admin = hash.startsWith('#/admin')
  const reduced = useReducedMotion()

  useSmoothScroll(!reduced && !admin)

  const bar = useRef(null)
  useEffect(() => {
    const f = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? Math.min(1, window.scrollY / h) : 0})`
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    window.addEventListener('resize', f)
    return () => {
      window.removeEventListener('scroll', f)
      window.removeEventListener('resize', f)
    }
  }, [])

  useEffect(() => {
    if (admin) window.scrollTo(0, 0)
    document.title = admin ? 'Admin — Betelmatrix' : `${data.brand.name} ${data.brand.tagline} — ${data.brand.credit}`
  }, [admin, data.brand])

  // Layout shifts once webfonts land; re-measure every trigger.
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [admin])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-electric focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <div className="aurora" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div ref={bar} className="progress" aria-hidden="true" />
      <Cursor />
      <BriefModal brand={data.brand} />
      <Nav brand={data.brand} admin={admin} />
      <div id="main">
        {admin ? (
          <Suspense fallback={null}>
            <Admin data={data} save={save} reset={reset} saveState={saveState} />
          </Suspense>
        ) : ready ? (
          <Site data={data} />
        ) : null}
      </div>
    </>
  )
}
