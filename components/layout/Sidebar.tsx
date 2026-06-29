'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, GitFork,
  Download, Settings, LogOut, Gauge
} from 'lucide-react'
import { logout, ADMIN_NAME } from '@/lib/auth'
import toast from 'react-hot-toast'

const navItems = [
  { href: '/',           label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/peserta',    label: 'Peserta',      icon: Users },
  { href: '/draw',       label: 'Draw / Bagan', icon: GitFork },
  { href: '/skor',       label: 'Input Skor',   icon: Gauge },
  { href: '/unduh',      label: 'Unduh Hasil',  icon: Download },
  { href: '/pengaturan', label: 'Pengaturan',   icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router   = useRouter()

  const handleLogout = () => {
    logout()
    toast.success('Berhasil keluar')
    router.refresh()
    window.location.reload()
  }

  const initials = ADMIN_NAME.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <aside className="w-52 bg-navy-900 border-r border-white/10 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/10">
        <span className="text-white font-semibold text-lg">
          Ping<span className="text-gold">Pro</span>
        </span>
        <p className="text-white/40 text-xs mt-0.5">Manajemen Turnamen</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors border-l-2 ${
                active
                  ? 'text-gold bg-gold/8 border-gold'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5 border-transparent'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User info + logout */}
      <div className="px-3 py-3 border-t border-white/10">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="w-7 h-7 rounded-full bg-gold/15 border border-gold/25 flex items-center justify-center text-gold text-xs font-medium flex-shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-medium truncate">{ADMIN_NAME}</p>
            <p className="text-white/30 text-xs">Admin</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2 py-1.5 text-xs text-white/40 hover:text-red-400 hover:bg-red-500/8 rounded-lg transition-colors"
        >
          <LogOut size={13} />
          Keluar
        </button>
      </div>
    </aside>
  )
}
