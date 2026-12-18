import { motion, useReducedMotion } from 'framer-motion'

// Mixed-weight headlines: wrap the quiet clause in <span className="opacity-35">
export default function SectionHead({ label, title, children, dark = false }) {
  const reduce = useReducedMotion()
  return (
    <motion.div initial={{ opacity: 0, y: reduce ? 0 : 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -80px 0px' }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="mb-10 grid gap-6 md:mb-14 md:grid-cols-[1fr_auto] md:items-end">
      <div>
        <p className={`eyebrow mb-4 ${dark ? 'text-teal' : 'text-ember-ink'}`}>{label}</p>
        <h2 className={`display-md text-[clamp(52px,8vw,122px)] leading-[.82] tracking-[-0.05em] ${dark ? 'text-parchment' : ''}`}>{title}</h2>
      </div>
      {children && <p className={`max-w-xs text-xl ${dark ? 'text-bone' : 'text-charcoal-ink'}`}>{children}</p>}
    </motion.div>
  )
}
