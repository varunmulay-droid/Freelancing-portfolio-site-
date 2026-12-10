import { lazy, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { useMedia, useReducedMotion } from '../hooks/useMedia.js'
import { supportsWebGL } from '../webgl/supportsWebGL.js'
import ErrorBoundary from '../webgl/ErrorBoundary.jsx'
import { getQuality } from '../lib/quality.js'
import { scrollToY } from '../lib/lenis.js'
import Poster from './Poster.jsx'
import { Lines } from './Reveal.jsx'

const Showcase = lazy(() => import('../webgl/Showcase.jsx'))
const pad = (n) => String(n).padStart(2, '0')

function CaseText({ p, i, n, clamp = false }) {
  return (
    <div className="flex flex-col items-start">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50">
        <span className="text-electric">{pad(i + 1)}</span> / {pad(n)} &nbsp;·&nbsp; {p.category}
        {p.year ? ` · ${p.year}` : ''}
      </p>
      <h3 className="mt-5 font-display text-[clamp(2.6rem,5.2vw,5.4rem)] leading-[0.95] tracking-[-0.015em] text-bone">{p.title}</h3>
      <p className="mt-4 max-w-md text-lg leading-snug text-bone/85">{p.tagline}</p>
      <p className={'mt-4 max-w-md text-[14.5px] leading-relaxed text-bone/55 ' + (clamp ? 'line-clamp-5' : '')}>{p.description}</p>

      <dl className="mt-6 grid w-full max-w-md grid-cols-2 gap-x-6 border-t border-bone/15 pt-4 text-[13px]">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/40">Role</dt>
          <dd className="mt-1 text-bone/80">{p.role || '—'}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/40">Stack</dt>
          <dd className="mt-1 text-bone/80">{p.tags.slice(0, 3).join(' · ') || '—'}</dd>
        </div>
      </dl>

      {p.highlights?.length > 0 && (
        <ul className="mt-5 max-w-md space-y-1.5 text-[13.5px] text-bone/60">
          {p.highlights.slice(0, clamp ? 3 : 6).map((h) => (
            <li key={h} className="flex gap-3">
              <span className="mt-[9px] h-px w-4 shrink-0 bg-gradient-to-r from-electric to-[#b36bff]" />
              {h}
            </li>
          ))}
        </ul>
      )}

      <p className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
        {p.liveUrl && <a className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone hover:text-electric" href={p.liveUrl} target="_blank" rel="noreferrer">{p.category === 'AI/ML' ? 'View model' : 'Live site'} ↗</a>}
        {p.repoUrl && <a className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone hover:text-electric" href={p.repoUrl} target="_blank" rel="noreferrer">GitHub ↗</a>}
        {p.reelUrl && <a className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone hover:text-electric" href={p.reelUrl} target="_blank" rel="noreferrer">Watch reel ↗</a>}
      </p>
    </div>
  )
}

// Desktop: one pinned stage. Scroll drives a single WebGL canvas
// (liquid transition between project visuals) while the case-study copy crossfades.
function PinnedWork({ projects }) {
  const n = projects.length
  const root = useRef(null)
  const pin = useRef(null)
  const stRef = useRef(null)
  const posRef = useRef(0)
  const ptr = useRef({ x: 0.5, y: 0.5, h: 0 })
  const [active, setActive] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [idx, setIdx] = useState(0)
  const [failed, setFailed] = useState(false)
  const gl = useMemo(() => supportsWebGL(), [])
  const quality = useMemo(() => getQuality(), [])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray('[data-case]', pin.current)
      const set = blocks.map((b) => ({ o: gsap.quickSetter(b, 'opacity'), y: gsap.quickSetter(b, 'y', 'px') }))
      let last = -1
      const apply = (pos) => {
        blocks.forEach((b, i) => {
          const d = Math.abs(pos - i)
          const o = Math.min(1, Math.max(0, 1 - (d - 0.28) / 0.2))
          set[i].o(o)
          set[i].y((i - pos) * 46)
          b.style.pointerEvents = o > 0.5 ? 'auto' : 'none'
          b.style.visibility = o > 0.01 ? 'visible' : 'hidden'
        })
        const r = Math.round(pos)
        if (r !== last) { last = r; setIdx(r) }
      }
      apply(0)
      stRef.current = ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * 1.15 * (n - 1)),
        pin: pin.current,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          posRef.current = self.progress * (n - 1)
          apply(posRef.current)
        },
      })
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom+=700',
        end: 'bottom top-=300',
        onToggle: (s) => {
          if (s.isActive) setMounted(true)
          setActive(s.isActive)
        },
      })
    }, root)
    return () => ctx.revert()
  }, [n])

  const go = (i) => {
    const st = stRef.current
    if (st) scrollToY(st.start + (i / (n - 1)) * (st.end - st.start))
  }

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    ptr.current.x = (e.clientX - r.left) / r.width
    ptr.current.y = 1 - (e.clientY - r.top) / r.height
    ptr.current.h = 1
  }

  const fallback = (
    <Poster key={idx} project={projects[idx]} index={idx} total={n} className="fade-in absolute inset-0 h-full w-full" />
  )

  return (
    <section id="work" ref={root} aria-label="Selected work">
      <div ref={pin} className="relative h-screen w-full overflow-hidden px-[5vw]">
        <div className="absolute inset-x-[5vw] top-24 z-10 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50">
          <span><span className="text-electric">(03)</span> Selected work</span>
          <span>{n} projects</span>
        </div>

        <div className="grid h-full grid-cols-12 gap-10 pb-14 pt-40">
          <div className="relative col-span-5">
            {projects.map((p, i) => (
              <div key={p.id} data-case className="absolute inset-0 flex flex-col justify-center">
                <CaseText p={p} i={i} n={n} clamp />
              </div>
            ))}
            <nav className="absolute bottom-0 left-0 flex items-center gap-1" aria-label="Projects">
              {projects.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => go(i)}
                  aria-label={`Go to ${p.title}`}
                  aria-current={i === idx}
                  className={'group/n relative h-8 w-10 font-mono text-[11px] ' + (i === idx ? 'text-electric' : 'text-bone/40 hover:text-bone')}
                >
                  {pad(i + 1)}
                  <span className={'absolute inset-x-1 bottom-0 h-px origin-left bg-current transition-transform duration-500 ' + (i === idx ? 'scale-x-100' : 'scale-x-0 group-hover/n:scale-x-100')} />
                </button>
              ))}
            </nav>
          </div>

          <div className="col-span-7 flex items-center">
            <div
              className="grad-border relative max-h-full w-full overflow-hidden bg-graphite-900"
              style={{ aspectRatio: '5 / 4' }}
              onPointerMove={onMove}
              onPointerLeave={() => { ptr.current.h = 0 }}
              data-cursor="Drag scroll"
            >
              {mounted && gl && !failed ? (
                <ErrorBoundary fallback={fallback} onError={() => setFailed(true)}>
                  <Suspense fallback={fallback}>
                    <Showcase projects={projects} posRef={posRef} ptr={ptr} quality={quality} active={active} onLost={() => setFailed(true)} />
                  </Suspense>
                </ErrorBoundary>
              ) : (
                fallback
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Mobile, tablet, short screens and reduced-motion: calm stacked case studies, no pinning, no WebGL.
function StackedWork({ projects }) {
  const n = projects.length
  return (
    <section id="work" className="px-[5vw] py-[12vh]" aria-label="Selected work">
      <div className="mb-14 flex justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50">
        <span><span className="text-electric">(03)</span> Selected work</span>
        <span>{n} projects</span>
      </div>
      <div className="space-y-24 md:space-y-32">
        {projects.map((p, i) => (
          <article key={p.id} className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div data-clip className={'md:col-span-7 ' + (i % 2 ? 'md:order-2' : '')}>
              <Poster project={p} index={i} total={n} className="grad-border block aspect-[5/4] w-full" />
            </div>
            <div data-fade className={'md:col-span-5 md:flex md:flex-col md:justify-center ' + (i % 2 ? 'md:order-1' : '')}>
              <CaseText p={p} i={i} n={n} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Work({ projects }) {
  const reduced = useReducedMotion()
  const roomy = useMedia('(min-width: 1024px) and (min-height: 700px)')
  if (!projects.length) return null
  if (projects.length < 2 || reduced || !roomy) return <StackedWork projects={projects} />
  return <PinnedWork projects={projects} />
}
