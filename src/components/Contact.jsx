import Magnetic from './Magnetic.jsx'
import { Lines } from './Reveal.jsx'
import { openBrief } from './BriefModal.jsx'

export default function Contact({ brand }) {
  const socials = [
    ['Instagram', brand.instagram],
    ['GitHub', brand.github],
    ['Hugging Face', brand.huggingface],
  ].filter(([, u]) => u)

  return (
    <section id="contact" className="relative overflow-hidden px-[5vw] pb-10 pt-[16vh]" aria-labelledby="contact-h">
      <p data-fade className="mb-8 font-mono text-[11px] uppercase tracking-[0.2em] text-electric">(06) Contact</p>
      <Lines
        as="h2"
        label="Let's make something that moves."
        className="font-display text-[clamp(3.2rem,11vw,11rem)] leading-[0.9] tracking-[-0.02em]"
        lines={["Let's make something", <em key="2" className="grad-text ml-[6vw] pr-[0.1em] italic">that moves.</em>]}
      />
      <div id="contact-h" className="mt-14 flex flex-col gap-10 md:flex-row md:items-center md:justify-between">
        <p data-fade className="max-w-sm text-[15px] leading-relaxed text-bone/60">
          Tell us what you need — a website, a model, or both. Fill in a short brief and it lands straight in our WhatsApp.
        </p>
        <Magnetic strength={0.4}>
          <button
            type="button"
            onClick={openBrief}
            data-cursor="Brief"
            className="grid h-40 w-40 place-items-center rounded-full bg-gradient-to-br from-electric via-[#6fa8ff] to-[#9b6bff] px-4 text-center text-[13px] font-medium uppercase leading-tight tracking-wide text-ink transition-transform duration-500 hover:scale-105 md:h-48 md:w-48"
          >
            Start a<br />project
          </button>
        </Magnetic>
      </div>

      <footer className="mt-[14vh]">
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-bone/15 pt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-bone/50">
          <span>© {new Date().getFullYear()} {brand.name} {brand.tagline} · {brand.credit}</span>
          <span className="flex flex-wrap gap-x-6 gap-y-2">
            {socials.map(([l, u]) => (
              <a key={l} href={u} target="_blank" rel="noreferrer" className="navlink hover:text-electric">{l} ↗</a>
            ))}
            <a href="#/admin" className="navlink hover:text-electric">Admin</a>
          </span>
        </div>
        <p aria-hidden="true" className="wordmark mt-8 select-none text-center font-display text-[clamp(3rem,17.5vw,19rem)] italic leading-[0.82]">
          Betelmatrix
        </p>
      </footer>
    </section>
  )
}
