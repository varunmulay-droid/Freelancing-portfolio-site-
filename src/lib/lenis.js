// Shared holder so any component can scroll programmatically,
// with or without Lenis (reduced-motion users get native scrolling).
export const lenisRef = { current: null }

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function scrollToY(y) {
  if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: 1.6 })
  else window.scrollTo({ top: y, behavior: reduced() ? 'auto' : 'smooth' })
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 })
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' })
}
