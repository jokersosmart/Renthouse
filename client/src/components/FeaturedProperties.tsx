import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { trpc } from '@/lib/trpc'
import { PropertyCard } from './PropertyCard'

export function FeaturedProperties() {
  const trackRef = useRef<HTMLDivElement>(null)
  const { data: properties = [], isLoading } = trpc.properties.list.useQuery()

  const scrollBy = (direction: 1 | -1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * 380, behavior: 'smooth' })
  }

  return (
    <section id="featured" className="w-full bg-[#1a1a2e] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e2b714]">
              精選房源
            </p>
            <h2 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-white md:text-5xl">
              本週熱門房源
            </h2>
            <p className="mt-3 max-w-xl text-white/60">
              精心挑選的認證房源，透明費用，一分鐘即可預約看房。
            </p>
          </motion.div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label="上一筆房源"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-colors hover:border-[#e2b714] hover:text-[#e2b714]"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label="下一筆房源"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition-colors hover:border-[#e2b714] hover:text-[#e2b714]"
            >
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:px-[max(1.5rem,calc((100%-80rem)/2+1.5rem))]"
      >
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="w-[300px] shrink-0 snap-start sm:w-[340px] h-[420px] rounded-3xl bg-white/5 animate-pulse" />
          ))
        ) : (
          properties.map((property, index) => (
            <PropertyCard key={property.id} property={property} index={index} />
          ))
        )}
      </div>
    </section>
  )
}
