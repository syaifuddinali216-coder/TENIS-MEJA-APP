'use client'
import { useEffect, useState } from 'react'
import { isLoggedIn, logout } from '@/lib/auth'
import LoginPage from '@/components/ui/LoginPage'

export default function AuthWrapper({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null)

  useEffect(() => {
    setAuthed(isLoggedIn())
  }, [])

  // Loading state singkat saat cek session
  if (authed === null) {
    return (
      <div className="min-h-screen bg-navy-900 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    )
  }

  if (!authed) {
    return <LoginPage onLogin={() => setAuthed(true)} />
  }

  return <>{children}</>
}
