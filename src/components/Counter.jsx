import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

export default function Counter({ from = 0, to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  const [v, setV] = useState(reduce ? to : from)
  useEffect(() => {
    if (!inView) return
    if (reduce) { setV(to); return } // reduced motion: show the final number, no count-up
    const c = animate(from, to, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, from, to, reduce])
  return <span ref={ref}>{String(v).padStart(2, '0')}{suffix}</span>
}
