import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Sidebar from '@/components/layout/Sidebar'
import AuthWrapper from '@/components/ui/AuthWrapper'

export const metadata: Metadata = {
  title: 'PingPro — Manajemen Turnamen Tenis Meja',
  description: 'Sistem manajemen turnamen tenis meja nasional',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-navy-900">
        <AuthWrapper>
          <div className="flex h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto bg-navy-800">
              {children}
            </main>
          </div>
        </AuthWrapper>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1a3358', color: '#f0f4ff', border: '1px solid rgba(255,255,255,0.1)' },
          }}
        />
      </body>
    </html>
  )
}
