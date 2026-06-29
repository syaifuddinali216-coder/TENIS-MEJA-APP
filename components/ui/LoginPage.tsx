'use client'
import { useState } from 'react'
import { hashPassword, PASSWORD_HASH, setLoggedIn, ADMIN_NAME } from '@/lib/auth'
import { Eye, EyeOff, Lock } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [show, setShow]         = useState(false)
  const [loading, setLoading]   = useState(false)
  const [shake, setShake]       = useState(false)

  const handleLogin = async () => {
    if (!password) return
    setLoading(true)
    const hash = await hashPassword(password)
    if (hash === PASSWORD_HASH) {
      setLoggedIn()
      toast.success(`Selamat datang, ${ADMIN_NAME}!`)
      onLogin()
    } else {
      setLoading(false)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      toast.error('Kata sandi salah')
      setPassword('')
    }
    setLoading(false)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin()
  }

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-gold/3" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-blue-500/3" />
      </div>

      <div className={`relative w-full max-w-sm transition-transform ${shake ? 'animate-shake' : ''}`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-navy-800 border border-white/10 mb-4">
            <span className="text-2xl">PP</span>
          </div>
          <h1 className="text-2xl font-semibold text-white">
            Ping<span className="text-gold">Pro</span>
          </h1>
          <p className="text-white/40 text-sm mt-1">Manajemen Turnamen Tenis Meja</p>
        </div>

        {/* Card login */}
        <div className="bg-navy-800 border border-white/10 rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="text-white font-medium text-base">Masuk ke sistem</h2>
            <p className="text-white/40 text-xs mt-0.5">Hanya untuk admin turnamen</p>
          </div>

          {/* Info admin */}
          <div className="flex items-center gap-3 bg-navy-700 rounded-xl p-3 mb-5">
            <div className="w-9 h-9 rounded-full bg-gold/15 border border-gold/25 flex items-center justify-center text-gold font-medium text-sm flex-shrink-0">
              SA
            </div>
            <div>
              <p className="text-white text-sm font-medium">{ADMIN_NAME}</p>
              <p className="text-white/35 text-xs">Administrator Turnamen</p>
            </div>
            <Lock size={14} className="text-white/20 ml-auto" />
          </div>

          {/* Input password */}
          <div className="mb-4">
            <label className="text-xs text-white/50 mb-1.5 block">Kata sandi</label>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                className="input-field pr-10"
                placeholder="Masukkan kata sandi..."
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={handleKey}
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShow(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
              >
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading || !password}
            className="w-full btn-primary flex items-center justify-center gap-2 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-navy-900/40 border-t-navy-900 rounded-full animate-spin" />
            ) : (
              <Lock size={14} />
            )}
            {loading ? 'Memverifikasi...' : 'Masuk'}
          </button>
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          PingPro v1.0.0 · Sistem Manajemen Turnamen
        </p>
      </div>

      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-5px); }
          80%       { transform: translateX(5px); }
        }
        .animate-shake { animation: shake 0.4s ease; }
      `}</style>
    </div>
  )
}
