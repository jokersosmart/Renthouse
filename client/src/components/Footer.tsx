import React from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full bg-[#0d0d1a] py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="font-heading text-lg font-semibold text-white">HomeNest</h3>
            <p className="mt-2 text-sm text-white/60">Find your perfect rental home today.</p>
          </div>
          <div>
            <h4 className="font-semibold text-white">Company</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/60">
              <li><a href="#" className="hover:text-[#e2b714]">About Us</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">Blog</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">Careers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Support</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/60">
              <li><a href="#" className="hover:text-[#e2b714]">Help Center</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">Contact Us</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href="tel:+1234567890" className="hover:text-[#e2b714]">+1 (234) 567-890</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href="mailto:hello@homenest.com" className="hover:text-[#e2b714]">hello@homenest.com</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>San Diego, CA</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/10 pt-8 text-center text-sm text-white/50">
          <p>&copy; 2026 HomeNest. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

