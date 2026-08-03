import React from 'react'
import { motion } from 'framer-motion'
import { Building, Building2, Warehouse, Crown } from 'lucide-react'

type Category = {
  name: string
  count: number
  description: string
  icon: React.ReactNode
  gradient: string
}

const categories: Category[] = [
  {
    name: '公寓',
    count: 218,
    description: '黃金地段，設備齊全',
    icon: <Building2 className="h-7 w-7" />,
    gradient: 'from-[#2b2b52] to-[#1a1a2e]',
  },
  {
    name: '套房',
    count: 134,
    description: '獨立衛浴，生活便利',
    icon: <Building className="h-7 w-7" />,
    gradient: 'from-[#3a3a63] to-[#1a1a2e]',
  },
  {
    name: '雅房',
    count: 87,
    description: '分租雅房，經濟實惠',
    icon: <Warehouse className="h-7 w-7" />,
    gradient: 'from-[#4a3f2a] to-[#1a1a2e]',
  },
  {
    name: '透天厝',
    count: 42,
    description: '獨棟透天，寬敞舒適',
    icon: <Crown className="h-7 w-7" />,
    gradient: 'from-[#6b5518] to-[#1a1a2e]',
  },
]

export function Categories() {
  return (
    <section id="categories" className="w-full bg-[#f6f6f8] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a8850f]">
            依類型瀏覽
          </p>
          <h2 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-[#1a1a2e] md:text-5xl">
            各種類型，總有一款適合你
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <motion.button
              key={category.name}
              type="button"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -8 }}
              className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${category.gradient} p-7 text-left shadow-lg shadow-[#1a1a2e]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e2b714]`}
            >
              <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#e2b714]/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100 sm:opacity-70" />
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#e2b714] backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-6">
                {category.icon}
              </span>
              <h3 className="mt-6 font-heading text-2xl font-semibold text-white">
                {category.name}
              </h3>
              <p className="mt-2 text-sm text-white/60">{category.description}</p>
              <p className="mt-6 text-sm font-medium text-[#e2b714]">
                {category.count} 筆房源
              </p>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}
