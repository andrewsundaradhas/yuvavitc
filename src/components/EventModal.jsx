import { useEffect, useId, useRef } from 'react'
import { motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { domains, pad } from '../data'
import { imgProps } from '../lib/img'
import { eventKey, tenureShort } from './Events'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// `list` is the list Events currently shows; prev/next and the counter walk it. `paused` = a lightbox is open on top.
export default function EventModal({ event, list, paused = false, onClose, onNav, onPhoto }) {
  const d = domains[event.domain]
  const idx = list.findIndex((e) => eventKey(e) === eventKey(event))
  const steps = event.instructions.reduce((a, s) => (Array.isArray(s) ? (a[a.length - 1].subs = s) : a.push({ text: s, subs: [] }), a), [])
  const titleId = useId()
  const panel = useRef(null)
  const closeBtn = useRef(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused

  // Focus: close button on open, back to the opener on close.
  useEffect(() => {
    const opener = document.activeElement
    closeBtn.current?.focus({ preventScroll: true })
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true }) }
  }, [])
  // Each prev/next starts at the top of the new event.
  useEffect(() => { panel.current?.scrollTo?.({ top: 0 }) }, [event])

  useEffect(() => {
    const k = (e) => {
      if (pausedRef.current) return // the lightbox owns the keys while it is open
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onNav(1)
      if (e.key === 'ArrowLeft') onNav(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', k)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', k) }
  }, [onClose, onNav])

  // Keep Tab inside the dialog.
  const trap = (e) => {
    if (e.key !== 'Tab' || !panel.current) return
    const f = [...panel.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
    if (!f.length) return
    const first = f[0], last = f[f.length - 1]
    if (e.shiftKey && (document.activeElement === first || !panel.current.contains(document.activeElement))) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  // 44px tap targets (36px icon ring inside the hit area is the old look from 640px up)
  const btn = 'flex h-11 w-11 items-center justify-center rounded-full border border-ink transition hover:bg-ink hover:text-parchment sm:h-9 sm:w-9'

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/80 md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={trap} onClick={(e) => e.stopPropagation()}
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-t-xl bg-parchment md:rounded-xl">
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-ink bg-parchment px-5 py-2 md:px-8 md:py-3">
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => onNav(-1)} aria-label="Previous event" className={btn}><ChevronLeft size={16} /></button>
            <button type="button" onClick={() => onNav(1)} aria-label="Next event" className={btn}><ChevronRight size={16} /></button>
            <span className="eyebrow ml-3 text-charcoal-ink" aria-live="polite">
              {pad(idx + 1)} / {pad(list.length)} <span aria-hidden="true">·</span> {tenureShort(event.tenure)}
            </span>
          </div>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className={btn}><X size={16} /></button>
        </div>

        <motion.div key={eventKey(event)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
          <div className="px-6 py-8 md:p-10" style={{ background: d.color }}>
            <div className="flex items-start gap-5">
              <span className="display-md text-7xl leading-none opacity-40 md:text-9xl" aria-hidden="true">{pad(idx + 1)}</span>
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="pill inline-block bg-ink px-3 py-1 text-[11px] text-parchment">{d.name}</span>
                  <span className="pill inline-block border border-ink/30 bg-parchment/80 px-3 py-1 text-[11px] font-label text-ink">
                    Tenure {tenureShort(event.tenure)}
                  </span>
                </div>
                <h3 id={titleId} className="display-md text-4xl leading-[.95] md:text-6xl">{event.title}</h3>
              </div>
            </div>
          </div>

          <div className="p-6 md:p-10">
            <p className="max-w-2xl text-xl leading-snug md:text-2xl">{event.desc}</p>

            <div className={`mt-8 grid gap-3 ${event.photos.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {event.photos.map((p, i) => (
                <figure key={p.src} className={event.photos.length === 3 && i === 0 ? 'sm:col-span-2' : ''}>
                  {p.label && <figcaption className="eyebrow mb-2 text-charcoal-ink">{p.label}</figcaption>}
                  <button type="button" onClick={() => onPhoto(event.photos, i)} className="block w-full overflow-hidden" aria-label={`Enlarge: ${p.alt}`}>
                    <img {...imgProps(p.src, event.photos.length > 1 ? '(min-width: 640px) 440px, 100vw' : '(min-width: 896px) 896px, 100vw')} alt={p.alt} className="max-h-[420px] w-full object-cover transition duration-500 hover:scale-105" />
                  </button>
                </figure>
              ))}
            </div>

            <div className="mt-10 rounded-xl bg-bone p-6 md:p-8">
              <p className="eyebrow mb-5 text-ember-ink">What we did</p>
              <ol className="space-y-3">
                {steps.map((s, i) => (
                  <li key={i} className="flex gap-4 border-b border-dotted border-ink/30 pb-3 text-lg last:border-0">
                    <span className="display-md w-8 shrink-0 text-3xl leading-none text-ember">{i + 1}</span>
                    <div>
                      {s.text}
                      {s.subs.length > 0 && <ul className="mt-1 space-y-0.5 text-base text-charcoal-ink">{s.subs.map((x) => <li key={x} className="before:mr-2 before:content-['·']">{x}</li>)}</ul>}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
