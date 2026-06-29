'use client'
import { useEffect, useState } from 'react'
import { subscribePertandingan, subscribePeserta } from '@/lib/firestore'
import { exportHasilPertandingan, exportDaftarPeserta } from '@/lib/excel'
import type { Pertandingan, Peserta, Kategori } from '@/lib/types'
import { Table, Award, List, Users, Download } from 'lucide-react'

const KATEGORI_LIST: Kategori[] = [
  'Tunggal Putra', 'Tunggal Putri', 'Ganda Putra',
  'Ganda Putri', 'Ganda Campuran', 'Beregu'
]

export default function UnduhPage() {
  const [pertandingan, setPertandingan] = useState<Pertandingan[]>([])
  const [peserta, setPeserta]           = useState<Peserta[]>([])
  const [kategori, setKategori]         = useState('Semua')

  useEffect(() => {
    const u1 = subscribePertandingan(setPertandingan)
    const u2 = subscribePeserta(setPeserta)
    return () => { u1(); u2() }
  }, [])

  const selesai = pertandingan.filter(p =>
    p.status === 'Selesai' && (kategori === 'Semua' || p.kategori === kategori)
  )

  const options = [
    {
      icon: Table,
      title: 'Hasil lengkap pertandingan',
      desc: 'Semua pertandingan selesai beserta skor tiap game dan pemenang',
      count: `${selesai.length} pertandingan`,
      action: () => exportHasilPertandingan(pertandingan, kategori),
      color: 'text-blue-400',
    },
    {
      icon: Award,
      title: 'Juara & runner-up',
      desc: 'Rekap juara 1, 2, dan 3 per kategori dari babak final',
      count: `${KATEGORI_LIST.length} kategori`,
      action: () => exportHasilPertandingan(pertandingan, kategori),
      color: 'text-gold',
    },
    {
      icon: List,
      title: 'Rekap per babak',
      desc: 'Hasil dikelompokkan per babak (R16, QF, SF, Final)',
      count: `${selesai.length} data`,
      action: () => exportHasilPertandingan(pertandingan, kategori),
      color: 'text-green-400',
    },
    {
      icon: Users,
      title: 'Daftar peserta',
      desc: 'Seluruh peserta terdaftar beserta asal dan kategori yang diikuti',
      count: `${peserta.length} peserta`,
      action: () => exportDaftarPeserta(peserta),
      color: 'text-purple-400',
    },
  ]

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-medium text-white">Unduh Hasil</h1>
        <p className="text-white/40 text-sm mt-0.5">Export data ke file Excel (.xlsx)</p>
      </div>

      {/* Filter */}
      <div className="card mb-6 flex items-center gap-4">
        <label className="text-sm text-white/60 whitespace-nowrap">Filter kategori:</label>
        <div className="flex flex-wrap gap-2">
          {['Semua', ...KATEGORI_LIST].map(k => (
            <button key={k} onClick={() => setKategori(k)}
              className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                kategori === k
                  ? 'bg-gold/15 border-gold/40 text-gold'
                  : 'border-white/15 text-white/50 hover:border-white/30 hover:text-white/70'
              }`}>{k}</button>
          ))}
        </div>
      </div>

      {/* Export cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        {options.map(opt => (
          <button key={opt.title} onClick={opt.action}
            className="card text-left hover:border-white/20 transition-colors group">
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 ${opt.color}`}>
                <opt.icon size={20} />
              </div>
              <div className="flex-1">
                <p className="text-white text-sm font-medium group-hover:text-gold transition-colors mb-1">{opt.title}</p>
                <p className="text-white/40 text-xs leading-relaxed">{opt.desc}</p>
                <p className={`text-xs mt-2 font-medium ${opt.color}`}>{opt.count}</p>
              </div>
              <div className="text-white/20 group-hover:text-gold/60 transition-colors mt-0.5">
              <Download size={16} />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Preview data */}
      <div className="card">
        <h2 className="text-sm font-medium text-white mb-4">
          Preview data yang akan diunduh
          <span className="ml-2 text-white/30 font-normal text-xs">({selesai.length} pertandingan selesai)</span>
        </h2>
        {selesai.length === 0 ? (
          <p className="text-white/25 text-sm py-6 text-center">
            Belum ada pertandingan selesai{kategori !== 'Semua' ? ` di kategori ${kategori}` : ''}
          </p>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="text-white/30 border-b border-white/10">
                <th className="text-left py-2 font-medium">Kategori</th>
                <th className="text-left py-2 font-medium">Babak</th>
                <th className="text-left py-2 font-medium">Peserta 1</th>
                <th className="text-left py-2 font-medium">Peserta 2</th>
                <th className="text-left py-2 font-medium">Skor game</th>
                <th className="text-left py-2 font-medium">Set</th>
                <th className="text-left py-2 font-medium">Pemenang</th>
              </tr>
            </thead>
            <tbody>
              {selesai.map(p => (
                <tr key={p.id} className="border-b border-white/5 text-white/60 hover:bg-white/2">
                  <td className="py-2">{p.kategori}</td>
                  <td className="py-2 text-white/35">{p.babak}</td>
                  <td className="py-2 text-white/80">{p.peserta1}</td>
                  <td className="py-2 text-white/80">{p.peserta2}</td>
                  <td className="py-2 text-white/40">{p.skor1.map((s, i) => `${s}-${p.skor2[i]}`).join(', ')}</td>
                  <td className="py-2 text-gold">{p.setMenang1}–{p.setMenang2}</td>
                  <td className="py-2 text-green-400 font-medium">{p.pemenang}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
