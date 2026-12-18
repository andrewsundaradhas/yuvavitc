import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X, Bell, Images, Sparkles } from 'lucide-react'
import { Sticker, FIC } from './Sticker'
import { imgProps } from '../lib/img'

/**
 * "Upcoming event" announcement — Only Founders.
 * Opens once per browser session when the visitor arrives (after the intro, once the page has loaded, so it never
 * competes with the hero / LCP). After closing, a small pill bottom-left reopens it.
 * `?noannounce` disables it (tests that target other things).
 * Edit ONLY_FOUNDERS below when dates / registration open.
 */
export const ONLY_FOUNDERS = {
  slug: 'only-founders', // the last edition in data.js (opens its event modal)
  when: 'Dates dropping soon',
  where: 'VIT Chennai',
  register: null, // e.g. 'https://…' — when set, the main button becomes "Register now"
  photo: { src: '/img/49-only-founders-1.webp', alt: 'Participants of the last Only Founders hackathon at VIT Chennai' },
}

const SEEN = 'yuva:announce-only-founders'
const seen = () => { try { return sessionStorage.getItem(SEEN) === '1' } catch { return false } }
const markSeen = () => { try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode: it just shows again */ } }
const disabled = () => window.location.search.includes('noannounce')
const EASE = [0.16, 1, 0.3, 1]

export default function Announcement({ ready, onSeeLast }) {
  const [open, setOpen] = useState(false)
  const [pill, setPill] = useState(false)
  const reduced = useReducedMotion()
  const closeBtn = useRef(null)
  const lastFocus = useRef(null)

  // Auto-open on arrival: after the intro (ready) and the window load event, + a short beat.
  useEffect(() => {
    if (!ready || disabled()) return
    if (seen()) { setPill(true); return }
    let t
    const go = () => { t = setTimeout(() => { markSeen(); setOpen(true) }, 700) }
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true })
    return () => { clearTimeout(t); window.removeEventListener('load', go) }
  }, [ready])

  const close = useCallback(() => { setOpen(false); setPill(true) }, [])
  const reopen = () => { lastFocus.current = document.activeElement; setOpen(true) }

  // Esc to close, focus the close button, lock page scroll, give focus back on close.
  useEffect(() => {
    if (!open) return
    const prev = lastFocus.current
    const k = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', k)
    // lock page scroll; the stable gutter keeps the scrollbar's space so nothing shifts sideways (no CLS)
    // (only where there is a classic scrollbar: with overlay scrollbars the gutter itself would add 15 px)
    const html = document.documentElement.style
    if (window.innerWidth - document.documentElement.clientWidth > 0) html.scrollbarGutter = 'stable'
    html.overflow = 'hidden'
    const f = requestAnimationFrame(() => closeBtn.current?.focus({ preventScroll: true }))
    return () => {
      window.removeEventListener('keydown', k)
      html.overflow = ''
      html.scrollbarGutter = ''
      cancelAnimationFrame(f)
      prev?.focus?.({ preventScroll: true })
    }
  }, [open, close])

  const notify = () => {
    close()
    if (ONLY_FOUNDERS.register) return
    requestAnimationFrame(() => document.getElementById('queries')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }))
  }
  const seeLast = () => { close(); onSeeLast?.(ONLY_FOUNDERS.slug) }

  const enter = reduced ? { opacity: 0 } : { opacity: 0, y: 60, rotate: -1.5, scale: 0.96 }
  const shown = reduced ? { opacity: 1 } : { opacity: 1, y: 0, rotate: 0, scale: 1 }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[65] flex items-end justify-center bg-ink/75 sm:items-center sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={close}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="announce-title"
              aria-describedby="announce-desc"
              onClick={(e) => e.stopPropagation()}
              initial={enter}
              animate={shown}
              exit={enter}
              transition={{ duration: 0.55, ease: EASE }}
              className="relative max-h-[92dvh] w-full max-w-[720px] lg:max-w-[880px] overflow-y-auto overscroll-contain rounded-t-2xl border-2 border-ink bg-parchment text-ink shadow-[8px_8px_0_#8a53ff] sm:rounded-2xl"
              style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
              <button
                ref={closeBtn}
                type="button"
                onClick={close}
                aria-label="Close announcement"
                className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border-2 border-ink bg-parchment transition hover:bg-ink hover:text-parchment focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
              >
                <X size={18} />
              </button>

              <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
                {/* Photo from the last edition */}
                <div className="relative overflow-hidden border-b-2 border-ink bg-ink lg:border-b-0 lg:border-r-2">
                  <img
                    {...imgProps(ONLY_FOUNDERS.photo.src, '(min-width: 1024px) 420px, (min-width: 640px) 720px, 60vw', { eager: true })}
                    alt={ONLY_FOUNDERS.photo.alt}
                    className="aspect-[2.2/1] h-full w-full object-cover object-[50%_35%] lg:aspect-auto lg:object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                  <span className="pill absolute bottom-3 left-3 border border-parchment/40 bg-ink/70 px-3 py-1 text-[11px] text-parchment">
                    Last edition · 2025–26
                  </span>
                  <Sticker
                    kind="burst"
                    color={FIC.yellow}
                    textColor="#000"
                    shouts={['Coming Soon!', 'Build it!', 'Pitch it!', 'Founders only']}
                    rot={-10}
                    size="clamp(84px,13vw,118px)"
                    draggable={false}
                    className="left-2 top-2"
                  />
                </div>

                {/* Copy */}
                <div className="p-4 pt-4 sm:p-8">
                  <p className="eyebrow flex items-center gap-2 pr-12 text-ember">
                    <Sparkles size={14} aria-hidden="true" /> Upcoming event · Announcement
                  </p>
                  <h2 id="announce-title" className="display-md mt-2 text-[clamp(40px,7vw,76px)] sm:mt-3 leading-[.86] tracking-[-0.04em]">
                    Only <span className="text-[#8a53ff]">Founders</span>
                  </h2>
                  <p className="mt-1.5 font-sticker text-base font-bold uppercase leading-none tracking-wide text-ink sm:mt-2 sm:text-xl">
                    The startup hackathon is back
                  </p>
                  <p id="announce-desc" className="mt-3 text-[15px] leading-snug text-charcoal sm:mt-4 sm:text-[17px] sm:leading-relaxed">
                    Student founders build, pitch and get judged on a real stage. Expect keynote fireside chats and
                    panels with startup founders and industry leaders, founder–student networking, and prizes for the
                    top teams.
                  </p>

                  <dl className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-2.5">
                    {[
                      { k: 'When', v: ONLY_FOUNDERS.when, c: '#d2e534' },
                      { k: 'Where', v: ONLY_FOUNDERS.where, c: '#ffb4a2' },
                    ].map((x) => (
                      <div key={x.k} className="rounded-xl border-2 border-ink px-3 py-2 sm:py-2.5" style={{ background: x.c }}>
                        <dt className="eyebrow text-[10px] text-ink/70">{x.k}</dt>
                        <dd className="mt-0.5 font-sans text-sm font-bold leading-snug">{x.v}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
                    {ONLY_FOUNDERS.register ? (
                      <a href={ONLY_FOUNDERS.register} target="_blank" rel="noreferrer" onClick={close} className="btn-ring inline-flex min-h-11 items-center justify-center gap-1.5 px-2! text-[15px]! sm:gap-2 sm:px-6! sm:text-[17px]! bg-ink! text-parchment! hover:bg-[#8a53ff]!">
                        Register now
                      </a>
                    ) : (
                      <button type="button" onClick={notify} className="btn-ring inline-flex min-h-11 items-center justify-center gap-1.5 px-2! text-[15px]! sm:gap-2 sm:px-6! sm:text-[17px]! bg-ink! text-parchment! hover:bg-[#8a53ff]!">
                        <Bell size={17} aria-hidden="true" /> Get notified
                      </button>
                    )}
                    <button type="button" onClick={seeLast} className="btn-ring inline-flex min-h-11 items-center justify-center gap-1.5 px-2! text-[15px]! sm:gap-2 sm:px-6! sm:text-[17px]!">
                      <Images size={17} aria-hidden="true" /> See last edition
                    </button>
                  </div>
                  <p className="mt-4 hidden font-label text-[11px] text-charcoal-ink sm:block">
                    Organised by YUVA VIT Chennai · Yi Chennai
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reopen pill (after the popup was closed) */}
      <AnimatePresence>
        {pill && !open && (
          <motion.button
            type="button"
            onClick={reopen}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            whileHover={reduced ? undefined : { rotate: -2, scale: 1.04 }}
            aria-label="Upcoming event: Only Founders — open announcement"
            className="fixed left-3 z-[35] flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-[#ffd80c] py-1.5 pl-1.5 pr-4 font-sticker text-sm font-bold uppercase text-ink shadow-[3px_3px_0_#1d1d1b] sm:left-5"
            style={{ bottom: 'max(12px, calc(env(safe-area-inset-bottom) + 8px))' }}
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[#ffd80c]">
              <Sparkles size={15} aria-hidden="true" />
              {!reduced && <span className="absolute inset-0 animate-ping rounded-full bg-[#8a53ff]/50 [animation-duration:2.4s]" aria-hidden="true" />}
            </span>
            <span className="leading-none">
              Only Founders <span className="text-[#8a53ff]">· Soon</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  )
}
