'use client'
import { useEffect, useState } from 'react'
import { subscribePertandingan, subscribePeserta } from '@/lib/firestore'
import type { Pertandingan, Peserta } from '@/lib/types'
import { Trophy, Users, Activity, Layers } from 'lucide-react'

export default function DashboardPage() {
  const [pertandingan, setPertandingan] = useState<Pertandingan[]>([])
  const [peserta, setPeserta] = useState<Peserta[]>([])

  useEffect(() => {
    const u1 = subscribePertandingan(setPertandingan)
    const u2 = subscribePeserta(setPeserta)
    return () => { u1(); u2() }
  }, [])

  const live     = pertandingan.filter(p => p.status === 'Live')
  const selesai  = pertandingan.filter(p => p.status === 'Selesai')
  const menunggu = pertandingan.filter(p => p.status === 'Menunggu')

  const stats = [
    { label: 'Total peserta',        value: peserta.length,    color: 'text-blue-400',  icon: Users },
    { label: 'Pertandingan selesai', value: selesai.length,    color: 'text-green-400', icon: Trophy },
    { label: 'Sedang berlangsung',   value: live.length,       color: 'text-red-400',   icon: Activity },
    { label: 'Menunggu',             value: menunggu.length,   color: 'text-amber-400', icon: Layers },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-medium text-white">Dashboard</h1>
        <p className="text-white/40 text-sm mt-0.5">Ringkasan turnamen secara real-time</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map(s => (
          <div key={s.label} className="card">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/40 text-xs">{s.label}</p>
              <s.icon size={16} className={s.color} />
            </div>
            <p className={`text-3xl font-medium ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Live matches */}
      <div className="card mb-4">
        <h2 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          Pertandingan berlangsung
        </h2>
        {live.length === 0 ? (
          <p className="text-white/30 text-sm py-4 text-center">Belum ada pertandingan yang berlangsung</p>
        ) : (
          <div className="space-y-3">
            {live.map(p => (
              <div key={p.id} className="bg-navy-700 rounded-lg p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 mb-1">{p.kategori} · {p.babak} · Meja {p.meja}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-white text-sm font-medium">{p.peserta1}</span>
                    <span className="text-gold font-bold">{p.setMenang1} – {p.setMenang2}</span>
                    <span className="text-white text-sm font-medium">{p.peserta2}</span>
                  </div>
                  <p className="text-white/30 text-xs mt-1">
                    Game: {p.skor1.map((s, i) => `${s}-${p.skor2[i]}`).join(', ')}
                  </p>
                </div>
                <span className="pill-live">Live</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent finished */}
      <div className="card">
        <h2 className="text-sm font-medium text-white mb-4">Hasil terakhir</h2>
        {selesai.length === 0 ? (
          <p className="text-white/30 text-sm py-4 text-center">Belum ada pertandingan selesai</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-white/40 text-xs border-b border-white/10">
                <th className="text-left py-2 font-medium">Kategori</th>
                <th className="text-left py-2 font-medium">Babak</th>
                <th className="text-left py-2 font-medium">Pertandingan</th>
                <th className="text-left py-2 font-medium">Skor</th>
                <th className="text-left py-2 font-medium">Pemenang</th>
              </tr>
            </thead>
            <tbody>
              {selesai.slice(-8).reverse().map(p => (
                <tr key={p.id} className="border-b border-white/5 text-white/80">
                  <td className="py-2.5 text-xs">{p.kategori}</td>
                  <td className="py-2.5 text-xs text-white/50">{p.babak}</td>
                  <td className="py-2.5 text-xs">{p.peserta1} vs {p.peserta2}</td>
                  <td className="py-2.5 text-xs text-gold">{p.setMenang1}–{p.setMenang2}</td>
                  <td className="py-2.5 text-xs text-green-400">{p.pemenang}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
