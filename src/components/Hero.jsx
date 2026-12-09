import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsap.js'
import { useReducedMotion } from '../hooks/useMedia.js'
import { supportsWebGL } from '../webgl/supportsWebGL.js'
import ErrorBoundary from '../webgl/ErrorBoundary.jsx'
import { getQuality } from '../lib/quality.js'
import { motionState } from '../lib/motionState.js'
import { Lines } from './Reveal.jsx'
import Magnetic from './Magnetic.jsx'
import { scrollToId } from '../lib/lenis.js'

const HeroScene = lazy(() => import('../webgl/HeroScene.jsx'))

// No-WebGL fallback: an honest, static matrix of cells — not a fake 3D render.
function HeroFallback() {
  const cols = 14, rows = 9
  return (
    <div className="absolute inset-0 flex items-center justify-end pr-[6vw] opacity-80" aria-hidden="true">
      <svg viewBox="0 0 560 360" className="w-[min(46vw,640px)] min-w-[280px]">
        {Array.from({ length: rows * cols }).map((_, i) => {
          const r = Math.floor(i / cols), c = i % cols
          const d = Math.hypot(c - cols / 2 + 0.5, r - rows / 2 + 0.5)
          const live = Math.abs(d - 3.6) < 0.55
          return <circle key={i} cx={20 + c * 40} cy={20 + r * 40} r={live ? 6 : 2.6} fill={live ? '#19f0d2' : '#ecebe5'} opacity={live ? 1 : 0.28} />
        })}
      </svg>
    </div>
  )
}

export default function Hero({ brand }) {
  const root = useRef(null)
  const [visible, setVisible] = useState(true)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion()
  const gl = useMemo(() => supportsWebGL(), [])
  const quality = useMemo(() => getQuality(), [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(root.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (reduced) return
    const f = (e) => {
      motionState.px = (e.clientX / window.innerWidth) * 2 - 1
      motionState.py = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', f, { passive: true })
    return () => window.removeEventListener('pointermove', f)
  }, [reduced])

  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (s) => { motionState.heroP = reduced ? 0 : s.progress },
      })
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ delay: 0.2, defaults: { ease: 'expo.out' } })
          .from('[data-intro="line"]', { yPercent: 115, duration: 1.5, stagger: 0.12 })
          .from('[data-intro="fade"]', { opacity: 0, y: 18, duration: 1, stagger: 0.1 }, '-=0.9')
      })
    }, root)
    return () => {
      mm.revert()
      ctx.revert()
      motionState.heroP = 0
    }
  }, [reduced])

  const useGL = gl && !failed

  return (
    <section id="top" ref={root} className="relative min-h-[100svh] overflow-hidden bg-ink">
      <div className={'absolute inset-0 transition-opacity duration-[1600ms] ' + (useGL ? (ready ? 'opacity-100' : 'opacity-0') : 'opacity-100')}>
        {useGL ? (
          <ErrorBoundary fallback={<HeroFallback />} onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <HeroScene quality={quality} active={visible} reduced={reduced} onReady={() => setReady(true)} onFail={() => setFailed(true)} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <HeroFallback />
        )}
      </div>

      {/* readability veil for the lower-left headline */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />

      <div className="pointer-events-none relative z-10 flex min-h-[100svh] flex-col justify-between px-[5vw] [@media(orientation:portrait)]:justify-end pb-[7vh] pt-28">
        <div className="flex justify-start [@media(orientation:portrait)]:hidden">
          <p data-intro="fade" className="max-w-[16rem] font-mono text-[11px] uppercase leading-relaxed tracking-[0.2em] text-bone/55">
            WebGL · React · AI/ML
            <br />
            Two-person studio
          </p>
        </div>

        <div>
          <Lines
            intro
            as="h1"
            label="We build websites that feel alive."
            className="font-display text-[clamp(3.3rem,11.5vw,11.5rem)] leading-[0.9] tracking-[-0.02em] text-bone"
            lines={[
              'We build websites',
              <span key="2" className="ml-[8vw] md:ml-[14vw]">that feel</span>,
              <em key="3" className="pr-[0.1em] text-electric not-italic md:italic">alive.</em>,
            ]}
          />

          <div className="mt-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <p data-intro="fade" className="max-w-[26rem] text-[15px] leading-relaxed text-bone/65 md:ml-[14vw]">
              Betelmatrix is Varun and Shravani — one builds, one plans. Cinematic WebGL sites, considered motion and fine-tuned AI, from first brief to launch.
            </p>
            <div data-intro="fade" className="pointer-events-auto flex items-center gap-6">
              <Magnetic>
                <a href="#work" onClick={(e) => { e.preventDefault(); scrollToId('work') }} className="btn-pill" data-cursor="Explore">
                  See the work
                </a>
              </Magnetic>
              <span className="hidden items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50 md:flex">
                <span className="scroll-line h-10 w-px bg-bone/40" /> Scroll
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
