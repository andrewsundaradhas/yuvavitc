import { motion } from 'framer-motion'
import { domains, events, tenures } from '../data'
import Counter from './Counter'
import { pick } from '../lib/img'

const Pill = ({ src }) => (
  <span className="mx-[0.08em] inline-block h-[0.6em] w-[1.5em] -translate-y-[0.02em] rounded-full bg-cover bg-center align-baseline" style={{ backgroundImage: `url(${pick(src, 480)})` }} role="presentation" />
)

export default function Intro() {
  const momentsCount = events.reduce((sum, e) => sum + e.photos.length, 0)
  // Proof row: numbers the headline doesn't already say (events/domains live in the h2).
  // Awards = the four honours shown in Award.jsx (Yuva Spirit, Best Club, Collaboration Catalyst, Best Upcoming Institute).
  const stats = [
    { from: 0, to: 4, label: 'Awards' },
    { from: 0, to: Object.keys(tenures).length, label: 'Tenures' },
    { from: 0, to: momentsCount, label: 'Moments captured' },
    { from: 1, to: 170, suffix: '+', label: 'Members' },
  ]
  return (
    <section id="intro" className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-28">
      <div className="grid gap-10 md:grid-cols-[1fr_1.6fr] md:gap-16">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="eyebrow mb-5 text-ember-ink">YUVA VIT Chennai</p>
          <p className="dropcap max-w-sm text-2xl leading-[1.2]">The student club of Young Indians (Yi), part of CII, at VIT Chennai.</p>
          <p className="mt-6 font-serif text-2xl italic">Learning Beyond Education</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#events" className="btn-ring">Explore Events</a>
            <a href="#gallery" className="btn-ring">View Gallery</a>
          </div>
        </motion.div>
        <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="display-md text-[clamp(52px,8.2vw,128px)] leading-[.84] tracking-[-0.05em]">
          {events.length} <Pill src="/img/05-orphanage-visit-2024.webp" />events. <span className="opacity-35">{Object.keys(domains).length} <Pill src="/img/49-only-founders-1.webp" />domains.</span> One <Pill src="/img/56-first-responder-1.webp" />community.
        </motion.h2>
      </div>

      {/* 4 columns only from lg. Each cell is a size container and the number is sized in cqi,
          so the longest value ("170+", ~2.3em wide) always fits its column at every width (A6). */}
      <div className="mt-16 grid grid-cols-2 border-y border-ink lg:grid-cols-4">
        {stats.map(({ from, to, suffix, label }, i) => (
          <div key={label} className={`@container min-w-0 px-3 py-6 md:px-8 md:py-8 ${i % 2 === 1 ? 'border-l border-ink' : ''} ${i >= 2 ? 'border-t border-ink lg:border-t-0 lg:border-l' : ''}`}>
            <div className="display-md text-[min(40cqi,9rem)] leading-[.85] tabular-nums"><Counter from={from} to={to} suffix={suffix} /></div>
            <div className="eyebrow mt-2 text-charcoal-ink">{label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
