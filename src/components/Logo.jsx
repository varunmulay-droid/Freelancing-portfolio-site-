// Betelmatrix mark: a 3×3 matrix with a single live (teal) cell in the centre.
export default function Logo({ brand, compact = false }) {
  const cells = Array.from({ length: 9 })
  return (
    <a href="#/" className="logo group inline-flex items-center gap-3" aria-label={`${brand.name} ${brand.tagline}`}>
      <span className="grid grid-cols-3 gap-[3px]" aria-hidden="true">
        {cells.map((_, i) => (
          <i
            key={i}
            className={
              'block h-[5px] w-[5px] transition-transform duration-500 ease-out ' +
              (i === 4 ? 'bg-electric group-hover:scale-[1.8]' : 'bg-bone group-hover:scale-75')
            }
            style={{ transitionDelay: `${(i % 3) * 40 + Math.floor(i / 3) * 40}ms` }}
          />
        ))}
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-medium tracking-tight">{brand.name}</span>
        {!compact && (
          <span className="mt-1 hidden font-mono text-[9.5px] uppercase tracking-[0.2em] text-bone/50 sm:block">
            {brand.tagline} · {brand.credit}
          </span>
        )}
      </span>
    </a>
  )
}
