import { useEffect, useRef } from 'react'
import { gsap } from '../lib/gsap.js'
import { useMedia, useReducedMotion } from '../hooks/useMedia.js'

// Subtle magnetic pull on fine-pointer devices only.
export default function Magnetic({ children, strength = 0.3, className = '' }) {
  const ref = useRef(null)
  const fine = useMedia('(pointer: fine)')
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!fine || reduced) return
    const el = ref.current
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1,0.55)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1,0.55)' })
    let cx = 0, cy = 0
    const enter = () => {
      const r = el.getBoundingClientRect()
      cx = r.left + r.width / 2
      cy = r.top + r.height / 2
    }
    const move = (e) => {
      xTo((e.clientX - cx) * strength)
      yTo((e.clientY - cy) * strength)
    }
    const leave = () => { xTo(0); yTo(0) }
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduced, strength])

  return (
    <span ref={ref} className={'inline-block ' + className}>
      {children}
    </span>
  )
}
