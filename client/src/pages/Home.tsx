import { useAuth } from "@/_core/hooks/useAuth";
import { Hero } from '@/components/Hero'
import { FeaturedProperties } from '@/components/FeaturedProperties'
import { Stats } from '@/components/Stats'
import { Categories } from '@/components/Categories'
import { Testimonials } from '@/components/Testimonials'
import { CTASection } from '@/components/CTASection'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'

export default function Home() {
  // The useAuth hook provides authentication state.
  // To implement login/logout, call logout(), or start login from an event
  // handler: onClick={() => startLogin()} (imported from "@/const"). Never call
  // startLogin() during render (no href={startLogin()}) — it mints a one-time
  // nonce cookie and must run only at the moment of navigation.
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#1a1a2e]">
      <Navbar />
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
