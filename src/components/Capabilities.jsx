import { Lines } from './Reveal.jsx'

export default function Capabilities({ items }) {
  return (
    <section className="px-[5vw] pb-[16vh]" aria-labelledby="cap-h">
      <div className="mb-14 flex items-end justify-between">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-electric">(02) Disciplines</p>
        <Lines
          as="h2"
          label="What we do"
          className="text-right font-display text-[clamp(2rem,4.5vw,4.5rem)] leading-none text-bone"
          lines={['What we do']}
        />
      </div>
      <ul data-stagger id="cap-h" className="border-b border-bone/15">
        {items.map((c) => (
          <li key={c.n} className="group relative border-t border-bone/15 py-9 md:py-12">
            <span className="absolute inset-x-0 -top-px h-px origin-left scale-x-0 bg-gradient-to-r from-electric via-[#7c5cff] to-[#ff3d9a] transition-transform duration-700 ease-out group-hover:scale-x-100" />
            <div className="grid grid-cols-12 items-baseline gap-x-4 gap-y-5">
              <span className="col-span-2 font-mono text-xs text-bone/40 transition-colors group-hover:text-electric md:col-span-1">{c.n}</span>
              <h3 className="col-span-10 font-display text-[clamp(2.4rem,6vw,5.5rem)] leading-none text-bone transition-transform duration-500 ease-out group-hover:translate-x-3 md:col-span-6">
                {c.title}
              </h3>
              <div className="col-span-12 md:col-span-4 md:col-start-8">
                <p className="max-w-md text-[15px] leading-relaxed text-bone/60">{c.text}</p>
                <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.14em] text-bone/40">
                  {c.tags.map((t) => <span key={t}>{t}</span>)}
                </p>
              </div>
              <span className="hidden text-right text-2xl text-bone/30 transition-all duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-electric md:col-span-1 md:block" aria-hidden="true">↗</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
