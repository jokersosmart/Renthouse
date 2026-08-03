import React from 'react'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'

type Testimonial = {
  name: string
  role: string
  content: string
  rating: number
}

const testimonials: Testimonial[] = [
  {
    name: '陳小美',
    role: '行銷經理',
    content: '三天內找到夢想中的公寓！預約看房流程非常順暢，房東回覆也很即時，真的很推薦！',
    rating: 5,
  },
  {
    name: '林建宏',
    role: '軟體工程師',
    content: '從台中搬到台北，安居台灣讓整個過程毫無壓力。租金透明，沒有任何隱藏費用，非常放心。',
    rating: 5,
  },
  {
    name: '王雅婷',
    role: '設計師',
    content: '地區篩選功能超好用，第一次搜尋就找到離公司近又符合預算的好房子，強力推薦！',
    rating: 5,
  },
]

export function Testimonials() {
  return (
    <section id="testimonials" className="w-full bg-[#1a1a2e] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e2b714]">
            租客心聲
          </p>
          <h2 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-white md:text-5xl">
            真實租客的真實評價
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.06] p-8 backdrop-blur-xl"
            >
              <div className="flex gap-1">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-[#e2b714] text-[#e2b714]" />
                ))}
              </div>
              <p className="mt-4 text-white/80">{testimonial.content}</p>
              <div className="mt-6 border-t border-white/10 pt-4">
                <p className="font-semibold text-white">{testimonial.name}</p>
                <p className="text-sm text-white/60">{testimonial.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
