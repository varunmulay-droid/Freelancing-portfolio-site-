const steps = [
  ['Listen', 'A short call to understand the brand, the audience and the goal.'],
  ['Plan', 'Research, content and structure — Shravani leads, so the build never guesses.'],
  ['Build', 'Varun builds in React, WebGL and motion, reviewed on real phones.'],
  ['Launch', 'Deployed, measured and handed over with a way to keep adding to it.'],
]

export default function Process() {
  return (
    <section className="px-[5vw] py-[14vh]" aria-label="Process">
      <p data-fade className="mb-12 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">(04) Process</p>
      <ol data-stagger className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} className={'border-t border-bone/15 pt-6 ' + (i % 2 ? 'lg:mt-14' : '')}>
            <span className="grad-text pr-2 font-display text-7xl italic leading-none opacity-70">{String(i + 1).padStart(2, '0')}</span>
            <h3 className="mt-4 text-xl font-medium">{t}</h3>
            <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-bone/60">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
