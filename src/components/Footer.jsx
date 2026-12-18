import { imgProps } from '../lib/img'

const EMAIL = 'yuvavitc@gmail.com'

export default function Footer({ onReplay }) {
  return (
    <footer className="border-t border-ink bg-parchment px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 md:px-10">
      <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-2 md:items-end">
        <div>
          <img {...imgProps('/img/yuva-logo.webp', '160px')} alt="Yuva — Learning Beyond Education" className="mb-3 h-24 w-auto" />
          {/* Pirata One for "Yuva" only: its V reads as U, so the place name is set in Bodoni */}
          <p className="flex flex-wrap items-baseline gap-x-3 leading-none">
            <span className="nameplate text-4xl md:text-5xl">Yuva</span>
            <span className="font-display text-xl font-extrabold uppercase tracking-[0.04em] md:text-2xl">VIT Chennai</span>
          </p>
          <p className="mt-3 text-[17px]">A student club of Young Indians (Yi) · <span className="whitespace-nowrap">Part of CII</span></p>
        </div>
        <div className="flex flex-col gap-1 md:items-end md:text-right">
          <a href={`mailto:${EMAIL}`} className="inline-flex min-h-11 items-center text-[17px] underline decoration-ember underline-offset-4 hover:text-ember-ink">{EMAIL}</a>
          <p className="eyebrow text-charcoal-ink">Yuva Spirit Award 2026 · Best Club Award 2025–26 · Yuva Collaboration Catalyst Award · Best Upcoming Institute</p>
          <p className="eyebrow mt-2 text-charcoal-ink">© 2026 YUVA VIT Chennai</p>
          <button onClick={onReplay} className="eyebrow inline-flex min-h-11 items-center self-start underline underline-offset-4 hover:text-ember-ink md:self-end">Replay intro</button>
        </div>
      </div>
    </footer>
  )
}
