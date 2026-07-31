import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { Streamdown } from 'streamdown';

import { Hero } from '@/components/Hero'
import { FeaturedProperties } from '@/components/FeaturedProperties'
import { Stats } from '@/components/Stats'
import { Categories } from '@/components/Categories'
import { Testimonials } from '@/components/Testimonials'
import { CTASection } from '@/components/CTASection'
import { Footer } from '@/components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-[#1a1a2e]">
      <main>
        <Hero />
        <FeaturedProperties />
        <Stats />
        <Categories />
        <Testimonials />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
