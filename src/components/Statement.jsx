import { ScrubText } from './Reveal.jsx'

export default function Statement() {
  return (
    <section className="relative px-[5vw] py-[18vh] md:py-[24vh]" aria-label="Approach">
      <p data-fade className="mb-10 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">(01) Approach</p>
      <ScrubText
        accent={['remember', 'webgl', 'research']}
        className="max-w-[22ch] font-display text-[clamp(2.2rem,6.4vw,6.4rem)] leading-[1.02] tracking-[-0.015em] text-bone md:max-w-[26ch] md:pl-[12vw]"
        text="Most agency sites look the same. We build the ones people remember — engineered in WebGL, grounded in research, and fast on the phone in your pocket."
      />
    </section>
  )
}
