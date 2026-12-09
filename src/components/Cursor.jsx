import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap.js'
import { useMedia, useReducedMotion } from '../hooks/useMedia.js'

// Quiet trailing ring. Grows over links, shows a label over [data-cursor].
export default function Cursor() {
  const ref = useRef(null)
  const label = useRef(null)
  const fine = useMedia('(pointer: fine)')
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!fine || reduced) return
    const el = ref.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' })
    let shown = false
    const move = (e) => {
      if (!shown) { el.style.opacity = '1'; shown = true }
      xTo(e.clientX)
      yTo(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor]')
      if (t) {
        el.dataset.state = 'label'
        label.current.textContent = t.dataset.cursor
      } else if (e.target.closest?.('a,button,input,textarea,select,label')) {
        el.dataset.state = 'link'
        label.current.textContent = ''
      } else {
        el.dataset.state = ''
        label.current.textContent = ''
      }
    }
    const leave = () => { el.style.opacity = '0'; shown = false }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerover', over, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduced])

  if (!fine || reduced) return null
  return (
    <div ref={ref} className="cursor" data-state="" aria-hidden="true">
      <span ref={label} />
    </div>
  )
}
