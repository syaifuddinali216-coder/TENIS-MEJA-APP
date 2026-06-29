'use client'
import { useEffect, useState } from 'react'
import { subscribePeserta, subscribePertandingan, addPertandingan } from '@/lib/firestore'
import type { Peserta, Pertandingan, Kategori, Format } from '@/lib/types'
import toast from 'react-hot-toast'
import { Shuffle, GitFork } from 'lucide-react'

const KATEGORI_LIST: Kategori[] = [
  'Tunggal Putra', 'Tunggal Putri', 'Ganda Putra',
  'Ganda Putri', 'Ganda Campuran', 'Beregu'
]
const FORMAT_LIST: Format[] = ['BO3', 'BO5', 'BO7']

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function getBabak(n: number) {
  if (n <= 2)  return 'Final'
  if (n <= 4)  return 'Semi Final'
  if (n <= 8)  return 'Perempat Final'
  if (n <= 16) return 'R16'
  if (n <= 32) return 'R32'
  return 'R64'
}

export default function DrawPage() {
  const [peserta, setPeserta]         = useState<Peserta[]>([])
  const [pertandingan, setPertandingan] = useState<Pertandingan[]>([])
  const [kategori, setKategori]       = useState<Kategori>('Tunggal Putra')
  const [format, setFormat]           = useState<Format>('BO5')
  const [preview, setPreview]         = useState<[string, string][]>([])
  const [loading, setLoading]         = useState(false)

  useEffect(() => {
    const u1 = subscribePeserta(setPeserta)
    const u2 = subscribePertandingan(setPertandingan)
    return () => { u1(); u2() }
  }, [])

  const pesertaKategori = peserta.filter(p => p.kategori.includes(kategori))

  const buatDraw = () => {
    if (pesertaKategori.length < 2) {
      toast.error('Minimal 2 peserta di kategori ini')
      return
    }
    const names = shuffle(pesertaKategori.map(p => p.nama))
    const pairs: [string, string][] = []
    for (let i = 0; i < names.length - 1; i += 2) {
      pairs.push([names[i], names[i + 1]])
    }
    if (names.length % 2 !== 0) {
      // Bye: peserta terakhir langsung lolos
      pairs.push([names[names.length - 1], 'BYE'])
    }
    setPreview(pairs)
  }

  const simpanDraw = async () => {
    if (preview.length === 0) return
    setLoading(true)
    const babak = getBabak(pesertaKategori.length)
    try {
      for (let i = 0; i < preview.length; i++) {
        const [p1, p2] = preview[i]
        if (p2 === 'BYE') continue
        await addPertandingan({
          kategori, format, babak, meja: i + 1,
          peserta1: p1, peserta2: p2,
          skor1: [], skor2: [], setMenang1: 0, setMenang2: 0,
          status: 'Menunggu', jadwal: Date.now()
        })
      }
      toast.success(`${preview.filter(p => p[1] !== 'BYE').length} pertandingan berhasil dibuat!`)
      setPreview([])
    } catch {
      toast.error('Gagal menyimpan draw')
    }
    setLoading(false)
  }

  const existingDraw = pertandingan.filter(p => p.kategori === kategori)

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-medium text-white">Draw / Bagan</h1>
        <p className="text-white/40 text-sm mt-0.5">Generate bagan pertandingan otomatis</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Panel kiri */}
        <div className="col-span-1 space-y-4">
          <div className="card">
            <h2 className="text-sm font-medium text-white mb-3">Pengaturan draw</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-white/50 mb-1 block">Kategori</label>
                <select className="select-field" value={kategori}
                  onChange={e => { setKategori(e.target.value as Kategori); setPreview([]) }}>
                  {KATEGORI_LIST.map(k => <option key={k}>{k}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-white/50 mb-1 block">Format</label>
                <select className="select-field" value={format}
                  onChange={e => setFormat(e.target.value as Format)}>
                  {FORMAT_LIST.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
              <div className="bg-navy-700 rounded-lg px-3 py-2 text-sm">
                <span className="text-white/40">Peserta terdaftar: </span>
                <span className="text-gold font-medium">{pesertaKategori.length}</span>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={buatDraw} className="btn-primary flex items-center gap-2 flex-1 justify-center">
                <Shuffle size={14} /> Generate Draw
              </button>
            </div>
          </div>

          {preview.length > 0 && (
            <div className="card border-gold/20">
              <h3 className="text-xs text-white/50 uppercase tracking-wider mb-3">Preview bagan</h3>
              <div className="space-y-2 mb-4">
                {preview.map(([p1, p2], i) => (
                  <div key={i} className="bg-navy-700 rounded-lg px-3 py-2 text-xs">
                    <span className="text-white/40 mr-2">M{i + 1}</span>
                    <span className="text-white">{p1}</span>
                    <span className="text-white/30 mx-2">vs</span>
                    <span className={p2 === 'BYE' ? 'text-white/25 italic' : 'text-white'}>{p2}</span>
                  </div>
                ))}
              </div>
              <button onClick={simpanDraw} disabled={loading} className="btn-primary w-full justify-center flex items-center gap-2">
                <GitFork size={14} />
                {loading ? 'Menyimpan...' : 'Simpan ke Pertandingan'}
              </button>
            </div>
          )}
        </div>

        {/* Panel kanan - existing */}
        <div className="col-span-2">
          <div className="card">
            <h2 className="text-sm font-medium text-white mb-4">
              Bagan {kategori}
              <span className="ml-2 text-xs text-white/30">({existingDraw.length} pertandingan)</span>
            </h2>
            {existingDraw.length === 0 ? (
              <div className="text-center py-12 text-white/25">
                <GitFork size={32} className="mx-auto mb-3 opacity-30" />
                <p>Belum ada draw untuk kategori ini</p>
              </div>
            ) : (
              <div className="space-y-2">
                {['R64','R32','R16','Perempat Final','Semi Final','Final','Perebutan Juara 3','Babak Grup'].map(babak => {
                  const matches = existingDraw.filter(p => p.babak === babak)
                  if (matches.length === 0) return null
                  return (
                    <div key={babak}>
                      <p className="text-xs text-white/30 uppercase tracking-wider mb-2 mt-4">{babak}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {matches.map(m => (
                          <div key={m.id} className={`rounded-lg px-3 py-2.5 border text-xs ${
                            m.status === 'Live'    ? 'bg-red-500/5 border-red-500/20' :
                            m.status === 'Selesai' ? 'bg-green-500/5 border-green-500/15' :
                            'bg-navy-700 border-white/8'
                          }`}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-white/30">Meja {m.meja}</span>
                              <span className={`pill-${m.status === 'Live' ? 'live' : m.status === 'Selesai' ? 'selesai' : 'menunggu'} text-xs`}>
                                {m.status}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`flex-1 truncate ${m.pemenang === m.peserta1 ? 'text-gold font-medium' : 'text-white'}`}>
                                {m.peserta1}
                              </span>
                              {m.status !== 'Menunggu' && (
                                <span className="text-white/40 text-xs">{m.setMenang1}–{m.setMenang2}</span>
                              )}
                              <span className={`flex-1 truncate text-right ${m.pemenang === m.peserta2 ? 'text-gold font-medium' : 'text-white'}`}>
                                {m.peserta2}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
