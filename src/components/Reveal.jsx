import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap.js'

// Masked line reveal. Pass `intro` for hero text (animated by Hero's timeline);
// otherwise it reveals on scroll via useReveals().
export function Lines({ as: Tag = 'h2', lines, className = '', label, intro = false }) {
  return (
    <Tag className={className} aria-label={label} {...(intro ? {} : { 'data-lines': '' })}>
      {lines.map((l, i) => (
        <span key={i} className="line" aria-hidden="true">
          <span className="line-inner" {...(intro ? { 'data-intro': 'line' } : {})}>
            {l}
          </span>
        </span>
      ))}
    </Tag>
  )
}

// Words brighten as you scroll through the paragraph.
export function ScrubText({ text, className = '', accent = [] }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const words = ref.current.querySelectorAll('.w')
      gsap.fromTo(
        words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top 82%', end: 'bottom 48%', scrub: true },
        }
      )
    })
    return () => mm.revert()
  }, [])
  return (
    <p ref={ref} className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className={'w' + (accent.includes(w.toLowerCase().replace(/[^a-z]/g, '')) ? ' grad-text' : '')}>
          {w}{' '}
        </span>
      ))}
    </p>
  )
}

// One shared set of scroll reveals for any element tagged with
// data-lines / data-fade / data-stagger / data-clip. Skipped for reduced motion.
export function useReveals(deps = []) {
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray('[data-lines]').forEach((el) => {
        gsap.from(el.querySelectorAll('.line-inner'), {
          yPercent: 115,
          duration: 1.2,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        })
      })
      gsap.utils.toArray('[data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        })
      })
      gsap.utils.toArray('[data-stagger]').forEach((el) => {
        gsap.from(el.children, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          ease: 'power3.out',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        })
      })
      gsap.utils.toArray('[data-clip]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            duration: 1.3,
            ease: 'expo.inOut',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }
        )
      })
    })
    return () => mm.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
