import React from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export function CTASection() {
  return (
    <section id="cta" className="w-full bg-gradient-to-r from-[#1a1a2e] via-[#2b2b52] to-[#1a1a2e] py-24">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="font-heading text-4xl font-semibold tracking-tight text-white md:text-5xl"
        >
          Have a property to list?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-4 text-lg text-white/70"
        >
          Join thousands of landlords earning more with HomeNest
        </motion.p>
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5, delay: 0.2 }}
          type="button"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#e2b714] px-8 py-4 text-lg font-semibold text-[#1a1a2e] transition-transform duration-200 hover:scale-105"
        >
          List Your Property
          <ArrowRight className="h-5 w-5" />
        </motion.button>
      </div>
    </section>
  )
}

