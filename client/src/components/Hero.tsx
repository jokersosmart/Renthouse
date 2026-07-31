import React, { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ChevronDown, MapPin, Search, Building2, Wallet } from 'lucide-react'

const locations = [
  'Any location',
  'Marina District',
  'Little Italy',
  'East Village',
  'North Park',
  'Coronado',
]
const priceRanges = [
  'Any price',
  '$1,000 – $2,000',
  '$2,000 – $3,500',
  '$3,500 – $5,000',
  '$5,000+',
]
const propertyTypes = ['Any type', 'Apartment', 'Studio', 'Loft', 'Penthouse']

type FieldProps = {
  id: string
  label: string
  icon: React.ReactNode
  options: string[]
  value: string
  onChange: (value: string) => void
}

function Field({ id, label, icon, options, value, onChange }: FieldProps) {
  return (
    <div className="flex flex-1 items-center gap-3 px-5 py-3.5 text-left">
      <span className="text-[#e2b714]" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className="block text-[11px] font-semibold uppercase tracking-widest text-white/50"
        >
          {label}
        </label>
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full cursor-pointer appearance-none bg-transparent text-sm font-medium text-white outline-none [&>option]:bg-[#1a1a2e]"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </span>
    </div>
  )
}

export function Hero() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })
  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '28%'])
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '55%'])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  const [location, setLocation] = useState(locations[0])
  const [price, setPrice] = useState(priceRanges[0])
  const [type, setType] = useState(propertyTypes[0])

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#1a1a2e]"
    >
      <motion.div style={{ y: backgroundY }} className="absolute inset-0 -top-24 -bottom-24">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="h-full w-full animate-slow-zoom object-cover"
        >
          <source src="https://dnznrvs05pmza.cloudfront.net/seedance_2/cgt-20260731235050-dslnp/A_cinematic_aerial_shot_slowly_pushing_forward_over_a_modern_residential_neighborhood_at_golden_hour.mp4?_jwt=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJrZXlIYXNoIjoiZTg2ZTBhY2E5OGIyMmNkNCIsImJ1Y2tldCI6InJ1bndheS10YXNrLWFydGlmYWN0cyIsInN0YWdlIjoicHJvZCIsImV4cCI6MTc4NTY2MzQzNH0.5E5ou3x1Ofc2xnBK4a0YtYiL1dvjf8C5RWJehy1e3ws" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#1a1a2e]/85 via-[#1a1a2e]/55 to-[#1a1a2e]" />
      </motion.div>

      <motion.div
        style={{ y: contentY, opacity }}
        className="relative z-10 mx-auto flex h-full w-full max-w-5xl flex-col items-center justify-center px-6 text-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-white/85 backdrop-blur-md"
        >
          Rentals in 40+ neighborhoods
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-heading text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl"
        >
          Find Your <span className="text-[#e2b714]">Perfect</span> Home
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-5 max-w-xl text-base text-white/70 sm:text-lg"
        >
          Verified listings, transparent pricing, and same-day tours — everything
          you need to move in with confidence.
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          onSubmit={(e) => e.preventDefault()}
          aria-label="Search rental properties"
          className="mt-10 w-full max-w-4xl rounded-2xl border border-white/15 bg-white/10 p-2 shadow-2xl shadow-black/30 backdrop-blur-2xl"
        >
          <div className="flex flex-col divide-y divide-white/10 md:flex-row md:items-center md:divide-x md:divide-y-0">
            <Field
              id="search-location"
              label="Location"
              icon={<MapPin className="h-5 w-5" />}
              options={locations}
              value={location}
              onChange={setLocation}
            />
            <Field
              id="search-price"
              label="Price range"
              icon={<Wallet className="h-5 w-5" />}
              options={priceRanges}
              value={price}
              onChange={setPrice}
            />
            <Field
              id="search-type"
              label="Property type"
              icon={<Building2 className="h-5 w-5" />}
              options={propertyTypes}
              value={type}
              onChange={setType}
            />
            <div className="p-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e2b714] px-6 py-3.5 text-sm font-semibold text-[#1a1a2e] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search
              </button>
            </div>
          </div>
        </motion.form>
      </motion.div>

      <motion.a
        href="#featured"
        style={{ opacity }}
        aria-label="Scroll to featured properties"
        className="absolute inset-x-0 bottom-8 z-10 mx-auto flex w-fit animate-float flex-col items-center gap-1 text-white/60 hover:text-white"
      >
        <span className="text-[11px] uppercase tracking-[0.25em]">Scroll</span>
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </motion.a>
    </section>
  )
}

