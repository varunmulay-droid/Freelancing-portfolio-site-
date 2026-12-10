import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Logo from './Logo.jsx'
import Magnetic from './Magnetic.jsx'
import { openBrief } from './BriefModal.jsx'
import { scrollToId } from '../lib/lenis.js'

const links = [
  ['work', 'Work'],
  ['studio', 'Studio'],
  ['contact', 'Contact'],
]

export default function Nav({ brand, admin }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('keydown', esc)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const go = (id) => (e) => {
    e.preventDefault()
    setOpen(false)
    if (admin) {
      window.location.hash = '#/'
      setTimeout(() => scrollToId(id), 400)
    } else {
      scrollToId(id)
    }
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-[5vw] py-5 text-bone">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/70 to-transparent" />
        <Logo brand={brand} />
        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={go(id)} className="navlink font-mono text-[11px] uppercase tracking-[0.2em] text-bone/70 hover:text-bone">
              {label}
            </a>
          ))}
          <Magnetic strength={0.25}>
            <button type="button" onClick={openBrief} className="btn-pill">Start a project</button>
          </Magnetic>
        </nav>
        <button
          className="relative z-[60] flex h-10 w-10 flex-col items-center justify-center gap-[6px] md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <span className={'h-px w-6 bg-bone transition-transform duration-300 ' + (open ? 'translate-y-[3.5px] rotate-45' : '')} />
          <span className={'h-px w-6 bg-bone transition-transform duration-300 ' + (open ? '-translate-y-[3.5px] -rotate-45' : '')} />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[55] flex flex-col justify-end bg-ink px-[5vw] pb-14"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-2">
              {links.map(([id, label], i) => (
                <motion.li key={id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 + i * 0.07, duration: 0.6 }}>
                  <a href={`#${id}`} onClick={go(id)} className="font-display text-[15vw] leading-[1.05] text-bone">
                    {label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <button type="button" onClick={() => { setOpen(false); openBrief() }} className="btn-pill btn-solid mt-8">Start a project</button>
            <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/50">{brand.tagline} · {brand.credit}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
