import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { lenisRef } from '../lib/lenis.js'

export const BRIEF_EVENT = 'betelmatrix:open-brief'
export const openBrief = () => window.dispatchEvent(new Event(BRIEF_EVENT))

const STACK = ['React + Vite', 'Node.js', 'Python / FastAPI', 'Next.js', 'Three.js / WebGL', 'Tailwind', 'Not sure — advise me']
const KINDS = ['Business website', 'Portfolio / personal site', 'E-commerce', 'Web app / dashboard', 'AI / ML project', 'Other']
const API_KINDS = ['Webhooks', 'LLM API', 'VLM API']
const TIMES = ['Under 2 weeks', '2–4 weeks', '1–2 months', '2+ months', 'Flexible']

const empty = {
  name: '', email: '', location: '', kind: '', purpose: '',
  stack: [], stackOther: '', ai: 'no', aiType: 'type1', apiKinds: [],
  duration: '', budget: '', notes: '',
}

function Chip({ type = 'checkbox', name, checked, onChange, children }) {
  return (
    <label className="cursor-pointer">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="inline-block border border-bone/20 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-bone/70 transition peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-electric peer-checked:to-[#9b6bff] peer-checked:text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-electric">
        {children}
      </span>
    </label>
  )
}

function buildMessage(f) {
  const stack = [...f.stack, f.stackOther.trim()].filter(Boolean).join(', ') || '—'
  let ai = 'No'
  if (f.ai === 'yes') {
    ai =
      f.aiType === 'type1'
        ? `Yes — Type 1 (API-based inference): ${f.apiKinds.join(', ') || 'to be decided'}`
        : 'Yes — Type 2 (LoRA adapter fine-tuning; needs compute, extra charges over Type 1)'
  }
  return [
    '*New project enquiry — Betelmatrix*',
    '',
    `*Name / Company:* ${f.name}`,
    `*Location:* ${f.location || '—'}`,
    `*Email:* ${f.email || '—'}`,
    '',
    `*Project type:* ${f.kind || '—'}`,
    `*Purpose:* ${f.purpose}`,
    `*Tech stack:* ${stack}`,
    `*AI integration:* ${ai}`,
    '',
    `*Complete within:* ${f.duration || '—'}`,
    `*Budget:* ${f.budget || '—'}`,
    `*Notes:* ${f.notes || '—'}`,
  ].join('\n')
}

export default function BriefModal({ brand }) {
  const [open, setOpen] = useState(false)
  const [f, setF] = useState(empty)
  const [err, setErr] = useState('')
  const first = useRef(null)

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(BRIEF_EVENT, show)
    return () => window.removeEventListener(BRIEF_EVENT, show)
  }, [])

  useEffect(() => {
    if (!open) return
    lenisRef.current?.stop()
    document.documentElement.style.overflow = 'hidden'
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    setTimeout(() => first.current?.focus(), 350)
    return () => {
      window.removeEventListener('keydown', esc)
      lenisRef.current?.start()
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const toggle = (k, v) => () => setF({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] })

  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim() || !f.purpose.trim()) return setErr('Please add your name / company and the purpose of the project.')
    setErr('')
    const phone = (brand.whatsapp || '').replace(/\D/g, '')
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(buildMessage(f))}`
    window.open(url, '_blank', 'noopener')
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto overscroll-contain bg-ink/85 px-3 py-4 backdrop-blur-sm sm:px-6 sm:py-10"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
          data-lenis-prevent
        >
          <motion.form
            onSubmit={submit}
            role="dialog" aria-modal="true" aria-labelledby="brief-h"
            className="grad-border relative my-auto w-full max-w-2xl bg-[#0b0c10] p-5 sm:p-7 md:p-9"
            initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="sticky top-2 z-10 flex h-0 justify-end sm:top-4">
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center border border-bone/20 bg-[#0b0c10] text-bone/70 hover:text-bone">✕</button>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">Project brief</p>
            <h2 id="brief-h" className="mt-3 pr-12 font-display text-5xl leading-none md:text-6xl">Start a <em className="grad-text pr-1">project</em></h2>
            <p className="mt-3 max-w-md text-sm text-bone/60">Fill this in and it opens WhatsApp with your brief ready to send to us. The more detail, the sharper our quote.</p>

            <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="adm-label">Name / Company *<input ref={first} value={f.name} onChange={set('name')} autoComplete="name" /></label>
                <label className="adm-label">Location<input value={f.location} onChange={set('location')} placeholder="City, Country" autoComplete="address-level2" /></label>
              </div>
              <label className="adm-label">Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></label>

              <fieldset className="grid gap-2">
                <legend className="adm-label mb-2">Project type</legend>
                <div className="flex flex-wrap gap-2">
                  {KINDS.map((k) => <Chip key={k} type="radio" name="kind" checked={f.kind === k} onChange={() => setF({ ...f, kind: k })}>{k}</Chip>)}
                </div>
              </fieldset>

              <label className="adm-label">Purpose of the project *<textarea rows={3} value={f.purpose} onChange={set('purpose')} placeholder="What should it do, and for whom?" /></label>

              <fieldset className="grid gap-2">
                <legend className="adm-label mb-2">Tech stack required</legend>
                <div className="flex flex-wrap gap-2">
                  {STACK.map((s) => <Chip key={s} checked={f.stack.includes(s)} onChange={toggle('stack', s)}>{s}</Chip>)}
                </div>
                <input className="mt-2 w-full border border-bone/15 bg-[#111316] px-3 py-3 text-[15px] text-bone focus:border-electric focus:outline-none" value={f.stackOther} onChange={set('stackOther')} placeholder="Other tools or constraints (optional)" aria-label="Other tech" />
              </fieldset>

              <fieldset className="grid gap-3">
                <legend className="adm-label mb-2">AI integration</legend>
                <div className="flex gap-2">
                  <Chip type="radio" name="ai" checked={f.ai === 'no'} onChange={() => setF({ ...f, ai: 'no' })}>No</Chip>
                  <Chip type="radio" name="ai" checked={f.ai === 'yes'} onChange={() => setF({ ...f, ai: 'yes' })}>Yes</Chip>
                </div>
                {f.ai === 'yes' && (
                  <div className="grid gap-4 border border-bone/10 p-4">
                    <label className="flex cursor-pointer gap-3">
                      <input type="radio" name="aitype" className="mt-1 accent-[#19f0d2]" checked={f.aiType === 'type1'} onChange={() => setF({ ...f, aiType: 'type1' })} />
                      <span>
                        <b className="text-sm">Type 1 — API-based inference</b>
                        <span className="block text-[13px] text-bone/55">Uses hosted models through APIs. Pick what you need:</span>
                      </span>
                    </label>
                    {f.aiType === 'type1' && (
                      <div className="flex flex-wrap gap-2 pl-7">
                        {API_KINDS.map((a) => <Chip key={a} checked={f.apiKinds.includes(a)} onChange={toggle('apiKinds', a)}>{a}</Chip>)}
                      </div>
                    )}
                    <label className="flex cursor-pointer gap-3">
                      <input type="radio" name="aitype" className="mt-1 accent-[#19f0d2]" checked={f.aiType === 'type2'} onChange={() => setF({ ...f, aiType: 'type2' })} />
                      <span>
                        <b className="text-sm">Type 2 — Fine-tune a LoRA adapter</b>
                        <span className="block text-[13px] text-bone/55">A model adapted to your data. Needs compute resources and costs more than Type 1.</span>
                      </span>
                    </label>
                  </div>
                )}
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <fieldset className="grid gap-2 sm:col-span-2">
                  <legend className="adm-label mb-2">To be completed within</legend>
                  <div className="flex flex-wrap gap-2">
                    {TIMES.map((t) => <Chip key={t} type="radio" name="dur" checked={f.duration === t} onChange={() => setF({ ...f, duration: t })}>{t}</Chip>)}
                  </div>
                </fieldset>
                <label className="adm-label">Budget (optional)<input value={f.budget} onChange={set('budget')} placeholder="e.g. ₹30,000 – ₹50,000" /></label>
                <label className="adm-label">Anything else<input value={f.notes} onChange={set('notes')} placeholder="Links, references, deadlines…" /></label>
              </div>
            </div>

            <div className="sticky -bottom-4 z-10 -mx-5 sm:-bottom-10 -mb-5 mt-6 border-t border-bone/10 bg-[#0b0c10]/95 px-5 py-4 backdrop-blur sm:-mx-7 sm:-mb-7 sm:px-7 md:-mx-9 md:-mb-9 md:px-9">
            {err && <p role="alert" className="mb-3 text-sm text-[#ff8aa5]">{err}</p>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="submit" className="btn-pill btn-solid">Send on WhatsApp ↗</button>
              <span className="text-xs text-bone/45">Opens WhatsApp with your brief filled in. You press send.</span>
            </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
