import React from 'react'
import { motion } from 'framer-motion'
import { Bath, BedDouble, MapPin, Ruler } from 'lucide-react'
import { useLocation } from 'wouter'

// DB-backed property type (from tRPC response)
type DBProperty = {
  id: number
  title: string
  location: string
  price: number
  bedrooms: number
  bathrooms: number
  area: number
  type: string
  image?: string | null
  tag?: string
}

type PropertyCardProps = {
  property: DBProperty
  index?: number
}

const formatPrice = (value: number): string =>
  `NT$ ${value.toLocaleString('zh-TW')}`

// Fallback placeholder images per type
const TYPE_PLACEHOLDERS: Record<string, string> = {
  Apartment: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80',
  Studio: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80',
  Loft: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&q=80',
  Penthouse: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80',
}

const TYPE_LABELS: Record<string, string> = {
  Apartment: '公寓',
  Studio: '套房',
  Loft: '雅房',
  Penthouse: '頂樓豪宅',
}

export function PropertyCard({ property, index = 0 }: PropertyCardProps) {
  const [, navigate] = useLocation()
  // Use placeholder image if image is a video or missing
  const isVideo = property.image?.endsWith('.mp4')
  const imgSrc = (!property.image || isVideo)
    ? (TYPE_PLACEHOLDERS[property.type] ?? TYPE_PLACEHOLDERS['Apartment'])
    : property.image

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35) }}
      whileHover={{ scale: 1.03, y: -6 }}
      className="group relative flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-xl transition-shadow duration-300 hover:shadow-2xl hover:shadow-black/40 sm:w-[340px]"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={imgSrc}
          alt={property.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a2e] via-transparent to-transparent opacity-80" />
        {(property as any).tag && (
          <span className="absolute left-4 top-4 rounded-full bg-[#e2b714] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1a1a2e]">
            {(property as any).tag}
          </span>
        )}
        <span className="absolute right-4 top-4 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          {TYPE_LABELS[property.type] ?? property.type}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-heading text-2xl font-semibold text-[#e2b714]">
          {formatPrice(property.price)}
          <span className="ml-1 text-sm font-normal text-white/50">/月</span>
        </p>
        <h3 className="mt-2 font-heading text-lg font-medium text-white">
          {property.title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-white/55">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
          {property.location}
        </p>

        <ul className="mt-4 flex items-center gap-4 border-t border-white/10 pt-4 text-sm text-white/70">
          <li className="flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-[#e2b714]" aria-hidden="true" />
            {property.bedrooms} 房
          </li>
          <li className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-[#e2b714]" aria-hidden="true" />
            {property.bathrooms} 衛
          </li>
          <li className="flex items-center gap-1.5">
            <Ruler className="h-4 w-4 text-[#e2b714]" aria-hidden="true" />
            {property.area} 坪
          </li>
        </ul>

        <button
          type="button"
          className="mt-5 w-full rounded-xl border border-[#e2b714]/40 bg-[#e2b714]/10 px-4 py-3 text-sm font-semibold text-[#e2b714] transition-colors duration-200 hover:bg-[#e2b714] hover:text-[#1a1a2e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b714]"
        >
          查看詳情
        </button>
        <button
          type="button"
          onClick={() => navigate(`/booking/${property.id}`)}
          className="mt-2 w-full rounded-xl bg-[#e2b714] px-4 py-3 text-sm font-semibold text-[#1a1a2e] transition-transform duration-200 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b714]"
        >
          預約看房
        </button>
      </div>
    </motion.article>
  )
}
