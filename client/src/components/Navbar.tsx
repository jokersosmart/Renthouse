import { motion } from 'framer-motion'
import { Home, CalendarDays, LogIn, LogOut, User } from 'lucide-react'
import { useLocation } from 'wouter'
import { useAuth } from '@/_core/hooks/useAuth'
import { startLogin } from '@/const'

export function Navbar() {
  const [location, navigate] = useLocation()
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 backdrop-blur-xl bg-[#1a1a2e]/70 border-b border-white/10"
    >
      {/* Logo */}
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 font-heading text-xl font-bold text-white hover:text-[#e2b714] transition-colors"
      >
        <Home className="h-5 w-5 text-[#e2b714]" />
        安居台灣
      </button>

      {/* Nav links */}
      <div className="hidden md:flex items-center gap-6">
        <button
          onClick={() => navigate('/')}
          className={`text-sm font-medium transition-colors ${location === '/' ? 'text-[#e2b714]' : 'text-white/70 hover:text-white'}`}
        >
          房源列表
        </button>
        {isAuthenticated && (
          <button
            onClick={() => navigate('/dashboard')}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${location === '/dashboard' ? 'text-[#e2b714]' : 'text-white/70 hover:text-white'}`}
          >
            <CalendarDays className="h-4 w-4" />
            預約管理
          </button>
        )}
      </div>

      {/* Auth */}
      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <>
            <span className="hidden sm:flex items-center gap-2 text-sm text-white/70">
              <User className="h-4 w-4 text-[#e2b714]" />
              {user?.name ?? '用戶'}
            </span>
            <button
              onClick={() => logout()}
              className="flex items-center gap-1.5 rounded-xl border border-white/20 px-4 py-2 text-sm text-white/70 hover:border-[#e2b714]/50 hover:text-[#e2b714] transition-colors"
            >
              <LogOut className="h-4 w-4" />
              登出
            </button>
          </>
        ) : (
          <button
            onClick={() => startLogin()}
            className="flex items-center gap-1.5 rounded-xl bg-[#e2b714] px-4 py-2 text-sm font-semibold text-[#1a1a2e] hover:scale-[1.03] transition-transform"
          >
            <LogIn className="h-4 w-4" />
            登入
          </button>
        )}
      </div>
    </motion.nav>
  )
}

