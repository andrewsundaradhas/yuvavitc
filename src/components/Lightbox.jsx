import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import { imgProps } from '../lib/img'

const SWIPE_PX = 60
const SWIPE_V = 400
const ctrl = 'absolute flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-ink/70 text-parchment transition hover:border-ember hover:text-ember md:h-12 md:w-12'

export default function Lightbox({ photos, index, setIndex, onClose }) {
  const reduced = useReducedMotion()
  const boxRef = useRef(null)
  const closeRef = useRef(null)
  const go = (d) => setIndex((index + d + photos.length) % photos.length)

  // Capture phase on window: Escape and the arrows stop here, so the EventModal underneath never sees them.
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      else if (e.key === 'ArrowRight') { e.stopPropagation(); e.preventDefault(); go(1) }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); e.preventDefault(); go(-1) }
      else if (e.key === 'Tab') {
        const els = [...(boxRef.current?.querySelectorAll('button') ?? [])]
        if (!els.length) return
        const first = els[0], last = els[els.length - 1]
        const inside = boxRef.current.contains(document.activeElement)
        if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  })

  // Focus the close button on open; give focus back to whatever opened the viewer on close.
  useEffect(() => {
    const prev = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      document.body.style.overflow = overflow
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus({ preventScroll: true })
    }
  }, [])

  const onDragEnd = (_, { offset, velocity }) => {
    if (offset.x < -SWIPE_PX || velocity.x < -SWIPE_V) go(1)
    else if (offset.x > SWIPE_PX || velocity.x > SWIPE_V) go(-1)
  }

  const p = photos[index]
  const many = photos.length > 1
  return (
    <motion.div ref={boxRef} className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/95 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
      role="dialog" aria-modal="true" aria-label={`Photo viewer: ${p.alt}, ${index + 1} of ${photos.length}`}>
      <button ref={closeRef} onClick={onClose} aria-label="Close photo viewer" className={`${ctrl} right-4 top-4 z-10 md:right-6 md:top-6`}><X size={20} /></button>
      {many && <>
        <button onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous photo" className={`${ctrl} left-3 z-10 md:left-8`}><ChevronLeft /></button>
        <button onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next photo" className={`${ctrl} right-3 z-10 md:right-8`}><ChevronRight /></button>
      </>}
      <motion.figure key={p.src} onClick={(e) => e.stopPropagation()} className="max-h-full max-w-5xl touch-pan-y"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: reduced ? 0.15 : 0.3 }}
        drag={many ? 'x' : false} dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={reduced ? 0.1 : 0.5} dragSnapToOrigin onDragEnd={onDragEnd}>
        <img {...imgProps(p.src, '(min-width: 1024px) 1024px, 100vw', { eager: true })} alt={p.alt} draggable={false} className="max-h-[80vh] w-auto select-none object-contain" />
        <figcaption className="mt-3 text-center text-xs uppercase tracking-[0.2em] text-bone" aria-live="polite">{p.alt} · {index + 1}/{photos.length}</figcaption>
      </motion.figure>
    </motion.div>
  )
}
