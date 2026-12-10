import { Lines } from './Reveal.jsx'

function Portrait({ m }) {
  const initial = m.name.trim()[0]?.toUpperCase() || '?'
  return (
    <div data-clip className="grad-border group relative aspect-[4/5] w-full overflow-hidden bg-graphite-800">
      {m.photo ? (
        <img
          src={m.photo}
          alt={m.name}
          loading="lazy"
          className="h-full w-full object-cover grayscale transition-[filter,transform] duration-[900ms] ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(124,92,255,0.4),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(25,240,210,0.25),transparent_55%)]" role="img" aria-label={m.name}>
          <span className="absolute inset-0 dotgrid opacity-60" />
          <span className="relative font-display text-[clamp(8rem,22vw,16rem)] italic leading-none text-bone/90">{initial}</span>
        </div>
      )}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />
      <span className="absolute bottom-4 left-4 font-mono text-[11px] uppercase tracking-[0.2em] text-bone/80">{m.role}</span>
      <span className="absolute right-4 top-4 h-2 w-2 bg-electric opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </div>
  )
}

function Member({ m, className = '', n }) {
  return (
    <article className={className}>
      <Portrait m={m} />
      <div data-fade className="mt-6 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-[clamp(2.2rem,4vw,3.8rem)] leading-none">{m.name}</h3>
        <span className="font-mono text-xs text-bone/40">0{n}</span>
      </div>
      <p data-fade className="mt-4 max-w-md text-[15px] leading-relaxed text-bone/60">{m.bio}</p>
      {m.links?.length > 0 && (
        <p data-fade className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
          {m.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="navlink font-mono text-[11px] uppercase tracking-[0.18em] text-bone/70 hover:text-electric">
              {l.label} ↗
            </a>
          ))}
        </p>
      )}
    </article>
  )
}

export default function Team({ team }) {
  const [a, b, ...rest] = team
  return (
    <section id="studio" className="px-[5vw] py-[14vh]" aria-labelledby="team-h">
      <p data-fade className="mb-8 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">(05) Studio</p>
      <Lines
        as="h2"
        label="Two people. One craft."
        className="mb-16 font-display text-[clamp(3rem,9vw,9rem)] leading-[0.92] tracking-[-0.02em]"
        lines={['Two people.', <em key="2" className="ml-[10vw] italic">One craft.</em>]}
      />
      <div id="team-h" className="grid gap-16 md:grid-cols-12 md:gap-8">
        {a && <Member m={a} n={1} className="md:col-span-6 lg:col-span-5" />}
        {b && <Member m={b} n={2} className="md:col-span-6 md:mt-[18vh] lg:col-span-5 lg:col-start-8" />}
      </div>
      {rest.length > 0 && (
        <div className="mt-20 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((m, i) => <Member key={m.id} m={m} n={i + 3} />)}
        </div>
      )}
    </section>
  )
}
