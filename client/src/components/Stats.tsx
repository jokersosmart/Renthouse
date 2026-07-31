import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'

type Stat = { value: number; suffix: string; label: string }

const stats: Stat[] = [
  { value: 500, suffix: '+', label: 'Properties listed' },
  { value: 1000, suffix: '+', label: 'Happy tenants' },
  { value: 40, suffix: '+', label: 'Neighborhoods' },
  { value: 98, suffix: '%', label: 'Renewal rate' },
]

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const duration = 1600
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * value))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value])

  return (
    <span ref={ref} className="tabular-nums">
      {display.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}

export function Stats() {
  return (
    <section aria-label="HomeNest by the numbers" className="w-full bg-[#1a1a2e] pb-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl md:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="bg-[#1a1a2e]/80 px-6 py-9 text-center"
            >
              <p className="font-heading text-4xl font-semibold text-[#e2b714] md:text-5xl">
                <Counter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-sm text-white/60">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

