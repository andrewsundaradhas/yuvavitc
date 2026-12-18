import { useMemo, useState } from 'react'
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { domains, events, tenures, pad } from '../data'
import SectionHead from './SectionHead'
import Banner from './Banner'
import { Sticker, FIC } from './Sticker'
import { pick } from '../lib/img'

// Tenures are written one way everywhere: the short form with an en dash ("2026–27").
export const tenureShort = (k) => (tenures[k]?.short || k || '').replace('-', '–')
export const eventKey = (e) => `${e.tenure}-${e.slug}`
const tenureOrder = { '2026-27': 0, '2025-26': 1, '2024-25': 2 }
// The events shown for a tenure ('all' = every tenure) and domain ('all' = every domain), newest tenure first.
export const eventList = (tenure, domain) => events
  .filter((e) => (tenure === 'all' || e.tenure === tenure) && (domain === 'all' || e.domain === domain))
  .sort((a, b) => ((tenureOrder[a.tenure] ?? 9) - (tenureOrder[b.tenure] ?? 9)) || a.n - b.n)
const domainCount = Object.fromEntries(Object.keys(domains).map((k) => [k, events.filter((e) => e.domain === k).length]))

function Index({ list, onOpen }) {
  const [hover, setHover] = useState(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 250, damping: 28 })
  const y = useSpring(my, { stiffness: 250, damping: 28 })
  return (
    <div onMouseMove={(ev) => { mx.set(ev.clientX + 24); my.set(ev.clientY - 90) }} onMouseLeave={() => setHover(null)} className="border-t-2 border-ink">
      {list.map((e, idx) => {
        const d = domains[e.domain]
        return (
          <button key={eventKey(e)} onClick={() => onOpen(e)} onMouseEnter={() => setHover(e)} onFocus={() => setHover(e)} onBlur={() => setHover(null)}
            className="group grid w-full grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 border-b border-ink/30 py-5 text-left transition hover:bg-bone md:grid-cols-[80px_minmax(0,1fr)_auto_32px] lg:grid-cols-[100px_minmax(0,1fr)_260px_40px] md:px-3">
            <span className="display-md text-4xl text-ink/30 transition group-hover:text-ember md:text-6xl">{pad(idx + 1)}</span>
            <span className="display-md text-2xl leading-[.95] tracking-[-0.03em] transition group-hover:translate-x-2 min-w-0 break-words md:text-4xl lg:text-5xl">{e.short}</span>
            <div className="hidden items-center gap-2 justify-self-start md:flex">
              <span className="pill px-3 py-1 text-[11px]" style={{ background: d.color }}>{d.name}</span>
              <span className="pill border border-ink/20 bg-parchment px-2 py-0.5 text-[11px] font-label text-charcoal-ink">
                {tenureShort(e.tenure)}
              </span>
            </div>
            <ArrowUpRight className="justify-self-end transition group-hover:rotate-45" />
          </button>
        )
      })}
      <AnimatePresence>
        {hover && (
          <motion.div key={eventKey(hover)} style={{ x, y }} initial={{ opacity: 0, scale: 0.8, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: -3 }} exit={{ opacity: 0, scale: 0.8 }}
            className="sticker pointer-events-none fixed left-0 top-0 z-40 hidden w-64 border-[6px] border-parchment md:block" >
            <img src={pick(hover.hoverPhoto || hover.photos[0].src, 512)} alt="" decoding="async" className="w-full object-contain max-h-72 bg-parchment" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Events({ list, filter, setFilter, tenure, setTenure, onOpen }) {
  const tenureCount = useMemo(() => {
    const counts = { all: events.length }
    Object.keys(tenures).forEach((t) => { counts[t] = events.filter((e) => e.tenure === t).length })
    return counts
  }, [])
  const tenureName = tenure === 'all' ? 'All tenures' : tenureShort(tenure)

  // Filter pills: 44px tall on phones (tap target), the slimmer 36px from 640px up.
  const pillBase = 'pill flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border border-ink px-4 py-1.5 text-xs transition hover:-translate-y-0.5 sm:min-h-9'
  const countCls = (on) => `rounded-full px-1.5 py-px font-label text-[11px] ${on ? 'bg-parchment text-ink' : 'bg-ink/10 text-charcoal-ink'}`
  const tenurePills = [...Object.keys(tenures).map((k) => [k, tenureShort(k)]), ['all', 'All Tenures']]

  return (
    <section id="events">
      <Banner glow size="clamp(64px, 16vw, 230px)" className="pt-16! md:pt-12!" stickers={<>
        {/* 66px floor keeps the shout text at 11px+ on phones (Sticker sets text to size x .17) */}
        <Sticker kind="burst" color={FIC.coral} shouts={[`${events.length} events!`, tenureShort('2026-27'), 'Pick one!', 'Scroll!']} rot={-10} size="clamp(66px,12vw,180px)" className="left-[1%] top-[2%] md:left-[2%] md:top-[8%]" />
        <Sticker kind="label" color={FIC.lime} textColor="#000" shouts={['Start here!', 'Tap an event', 'Choose tenure']} rot={-14} className="hidden sm:block sm:right-[5%] sm:bottom-[10%]" />
      </>}>Events!</Banner>
      <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <SectionHead
          label="Featured Events · Tenures"
          title={
            tenure === 'all'
              ? <>All Tenures <span className="opacity-35">({events.length} Events)</span></>
              : <>{tenureShort(tenure)} <span className="opacity-35">Tenure</span></>
          }
        >
          Select a tenure to view past and upcoming events, or filter by specific domain.
        </SectionHead>

        {/* Tenure switcher: toggle buttons */}
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span id="events-tenure" className="eyebrow text-charcoal-ink">Tenure:</span>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" role="group" aria-labelledby="events-tenure">
            {tenurePills.map(([k, name]) => {
              const on = tenure === k
              return (
                <button key={k} type="button" aria-pressed={on} onClick={() => setTenure(k)}
                  className={`${pillBase} ${on ? 'bg-ink text-parchment' : 'bg-transparent text-ink hover:bg-bone'}`}>
                  <span className="font-semibold">{name}</span>
                  <span className={countCls(on)}>{tenureCount[k] || 0}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Domain filter: toggle buttons; a domain with no events yet is shown as "soon" and cannot be picked */}
        <div className="mb-10">
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filter by domain">
            {[['all', { name: 'All Domains', color: '#1d1d1b' }], ...Object.entries(domains)].map(([k, d]) => {
              const on = filter === k
              const soon = k !== 'all' && !domainCount[k]
              return (
                <button key={k} type="button" aria-pressed={on} disabled={soon} onClick={() => setFilter(k)}
                  className={`${pillBase} ${soon ? 'cursor-default border-dashed border-ink/40 text-charcoal-ink hover:translate-y-0' : ''}`}
                  style={soon ? undefined : { background: on ? d.color : 'transparent', color: on && k === 'all' ? '#e2dedb' : '#1d1d1b' }}>
                  {d.name}
                  {soon && <span className="font-label text-[11px] uppercase">soon</span>}
                </button>
              )
            })}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="my-10 rounded-2xl border-2 border-dashed border-ink/30 bg-bone/50 p-10 text-center md:py-16">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-ink bg-parchment font-display text-xl text-ink" aria-hidden="true">
              ✦
            </span>
            <h3 className="display-md text-3xl md:text-5xl">{tenureName} Tenure</h3>
            <p className="mx-auto mt-3 max-w-md font-serif text-lg italic text-ink/70">
              {filter !== 'all'
                ? `No ${domains[filter]?.name || ''} events in ${tenureName} yet.`
                : `Events for the ${tenureName} tenure will be added and published here as they take place.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {filter !== 'all' && tenure !== 'all' && (
                <button type="button" onClick={() => setTenure('all')} className="btn-ring text-xs">
                  See {domains[filter]?.name} in all tenures
                </button>
              )}
              {filter !== 'all' && (
                <button type="button" onClick={() => setFilter('all')} className="btn-ring text-xs">
                  Show All Domains
                </button>
              )}
            </div>
          </div>
        ) : (
          <Index list={list} onOpen={onOpen} />
        )}
      </div>
    </section>
  )
}
