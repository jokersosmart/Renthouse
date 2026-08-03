import React from 'react'
import { Mail, Phone, MapPin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="w-full bg-[#0d0d1a] py-12">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="font-heading text-lg font-semibold text-white">安居台灣</h3>
            <p className="mt-2 text-sm text-white/60">找到你的理想家園，從這裡開始。</p>
          </div>
          <div>
            <h4 className="font-semibold text-white">關於我們</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/60">
              <li><a href="#" className="hover:text-[#e2b714]">公司介紹</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">部落格</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">加入我們</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">客戶服務</h4>
            <ul className="mt-4 space-y-2 text-sm text-white/60">
              <li><a href="#" className="hover:text-[#e2b714]">幫助中心</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">聯絡我們</a></li>
              <li><a href="#" className="hover:text-[#e2b714]">隱私政策</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-white">聯絡資訊</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/60">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href="tel:+886227123456" className="hover:text-[#e2b714]">02-2712-3456</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href="mailto:hello@anjutaiwan.com" className="hover:text-[#e2b714]">hello@anjutaiwan.com</a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>台北市信義區松仁路 100 號</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-white/10 pt-8 text-center text-sm text-white/50">
          <p>&copy; 2026 安居台灣. 版權所有。</p>
        </div>
      </div>
    </footer>
  )
}
