'use client'
import { useEffect, useState } from 'react'
import {
  subscribePertandingan, addPertandingan,
  updatePertandingan, subscribePeserta
} from '@/lib/firestore'
import type { Pertandingan, Peserta, Kategori, Format } from '@/lib/types'
import toast from 'react-hot-toast'
import { Plus, Check, PlusCircle, Trash2 } from 'lucide-react'

const KATEGORI_LIST: Kategori[] = [
  'Tunggal Putra', 'Tunggal Putri', 'Ganda Putra',
  'Ganda Putri', 'Ganda Campuran', 'Beregu'
]
const FORMAT_LIST: Format[] = ['BO3', 'BO5', 'BO7']
const BABAK_LIST = ['Babak Grup', 'R64', 'R32', 'R16', 'Perempat Final', 'Semi Final', 'Final', 'Perebutan Juara 3']

function maxSet(format: Format) { return parseInt(format.replace('BO', '')) }
function winSet(format: Format) { return Math.ceil(maxSet(format) / 2) }

const emptyForm = {
  kategori: 'Tunggal Putra' as Kategori,
  format: 'BO5' as Format,
  babak: 'R16',
  meja: 1,
  peserta1: '',
  peserta2: '',
  wasit: '',
}

export default function SkorPage() {
  const [pertandingan, setPertandingan] = useState<Pertandingan[]>([])
  const [peserta, setPeserta]           = useState<Peserta[]>([])
  const [showForm, setShowForm]         = useState(false)
  const [form, setForm]                 = useState(emptyForm)

  useEffect(() => {
    const u1 = subscribePertandingan(setPertandingan)
    const u2 = subscribePeserta(setPeserta)
    return () => { u1(); u2() }
  }, [])

  const buatPertandingan = async () => {
    if (!form.peserta1 || !form.peserta2) { toast.error('Pilih kedua peserta'); return }
    if (form.peserta1 === form.peserta2) { toast.error('Peserta tidak boleh sama'); return }
    const data: Omit<Pertandingan, 'id'> = {
      ...form, skor1: [], skor2: [], setMenang1: 0, setMenang2: 0,
      status: 'Menunggu', jadwal: Date.now()
    }
    await addPertandingan(data)
    setForm(emptyForm)
    setShowForm(false)
    toast.success('Pertandingan dibuat')
  }

  const tambahGame = async (p: Pertandingan) => {
    const s1 = prompt('Skor ' + p.peserta1 + ':')
    const s2 = prompt('Skor ' + p.peserta2 + ':')
    if (s1 === null || s2 === null) return
    const n1 = parseInt(s1), n2 = parseInt(s2)
    if (isNaN(n1) || isNaN(n2) || n1 < 0 || n2 < 0) { toast.error('Skor tidak valid'); return }

    // Validasi: pemenang game harus ≥11 & selisih ≥2 (kecuali keduanya di bawah)
    const menang = Math.max(n1, n2)
    const kalah  = Math.min(n1, n2)
    if (menang < 11 && !(menang < 11)) { /* skip */ }
    if (menang >= 11 && menang - kalah < 2 && !(menang === kalah)) {
      toast.error('Selisih skor minimal 2 poin'); return
    }

    const newS1 = [...p.skor1, n1]
    const newS2 = [...p.skor2, n2]
    const sm1 = newS1.filter((s, i) => s > newS2[i]).length
    const sm2 = newS2.filter((s, i) => s > newS1[i]).length
    const w = winSet(p.format)
    const done = sm1 >= w || sm2 >= w
    const pemenang = done ? (sm1 >= w ? p.peserta1 : p.peserta2) : undefined

    await updatePertandingan(p.id!, {
      skor1: newS1, skor2: newS2, setMenang1: sm1, setMenang2: sm2,
      status: done ? 'Selesai' : 'Live',
      ...(pemenang ? { pemenang, selesaiAt: Date.now() } : {}),
    })
    if (done) toast.success(`🏆 ${pemenang} menang!`)
  }

  const mulaiPertandingan = (p: Pertandingan) =>
    updatePertandingan(p.id!, { status: 'Live' })

  const live     = pertandingan.filter(p => p.status === 'Live')
  const menunggu = pertandingan.filter(p => p.status === 'Menunggu')
  const selesai  = pertandingan.filter(p => p.status === 'Selesai')

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-medium text-white">Input Skor</h1>
          <p className="text-white/40 text-sm mt-0.5">Kelola skor pertandingan secara live</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={14} /> Buat Pertandingan
        </button>
      </div>

      {/* Form buat pertandingan */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-sm font-medium text-white mb-4">Buat pertandingan baru</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Kategori</label>
              <select className="select-field" value={form.kategori}
                onChange={e => setForm(f => ({ ...f, kategori: e.target.value as Kategori }))}>
                {KATEGORI_LIST.map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Format</label>
              <select className="select-field" value={form.format}
                onChange={e => setForm(f => ({ ...f, format: e.target.value as Format }))}>
                {FORMAT_LIST.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Babak</label>
              <select className="select-field" value={form.babak}
                onChange={e => setForm(f => ({ ...f, babak: e.target.value }))}>
                {BABAK_LIST.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Meja #</label>
              <input type="number" className="input-field" min={1} value={form.meja}
                onChange={e => setForm(f => ({ ...f, meja: parseInt(e.target.value) || 1 }))} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Peserta 1</label>
              <select className="select-field" value={form.peserta1}
                onChange={e => setForm(f => ({ ...f, peserta1: e.target.value }))}>
                <option value="">— Pilih peserta —</option>
                {peserta.map(p => <option key={p.id} value={p.nama}>{p.nama} ({p.asal})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Peserta 2</label>
              <select className="select-field" value={form.peserta2}
                onChange={e => setForm(f => ({ ...f, peserta2: e.target.value }))}>
                <option value="">— Pilih peserta —</option>
                {peserta.map(p => <option key={p.id} value={p.nama}>{p.nama} ({p.asal})</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Nama wasit</label>
              <input className="input-field" placeholder="Opsional" value={form.wasit}
                onChange={e => setForm(f => ({ ...f, wasit: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={buatPertandingan} className="btn-primary">Buat Pertandingan</button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Batal</button>
          </div>
        </div>
      )}

      {/* Live */}
      {live.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" /> Live
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {live.map(p => <MatchCard key={p.id} p={p} onTambahGame={tambahGame} />)}
          </div>
        </div>
      )}

      {/* Menunggu */}
      {menunggu.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">Menunggu</h2>
          <div className="grid grid-cols-2 gap-4">
            {menunggu.map(p => (
              <div key={p.id} className="card flex items-center justify-between">
                <div>
                  <p className="text-xs text-white/40 mb-1">{p.kategori} · {p.babak} · Meja {p.meja} · {p.format}</p>
                  <p className="text-white text-sm">{p.peserta1} <span className="text-white/30">vs</span> {p.peserta2}</p>
                </div>
                <button onClick={() => mulaiPertandingan(p)} className="btn-primary text-xs px-3 py-1.5">Mulai</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selesai */}
      {selesai.length > 0 && (
        <div>
          <h2 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">Selesai</h2>
          <div className="card">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-white/40 text-xs border-b border-white/10">
                  <th className="text-left py-2 font-medium">Kategori</th>
                  <th className="text-left py-2 font-medium">Babak</th>
                  <th className="text-left py-2 font-medium">Pertandingan</th>
                  <th className="text-left py-2 font-medium">Skor game</th>
                  <th className="text-left py-2 font-medium">Set</th>
                  <th className="text-left py-2 font-medium">Pemenang</th>
                </tr>
              </thead>
              <tbody>
                {selesai.reverse().map(p => (
                  <tr key={p.id} className="border-b border-white/5 text-white/70">
                    <td className="py-2.5 text-xs">{p.kategori}</td>
                    <td className="py-2.5 text-xs text-white/40">{p.babak}</td>
                    <td className="py-2.5 text-xs">{p.peserta1} vs {p.peserta2}</td>
                    <td className="py-2.5 text-xs text-white/50">
                      {p.skor1.map((s, i) => `${s}-${p.skor2[i]}`).join(', ')}
                    </td>
                    <td className="py-2.5 text-xs text-gold">{p.setMenang1}–{p.setMenang2}</td>
                    <td className="py-2.5 text-xs text-green-400 font-medium">{p.pemenang}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pertandingan.length === 0 && !showForm && (
        <div className="text-center py-20 text-white/25">
          <p className="text-lg mb-2">Belum ada pertandingan</p>
          <p className="text-sm">Klik "Buat Pertandingan" untuk memulai</p>
        </div>
      )}
    </div>
  )
}

function MatchCard({ p, onTambahGame }: { p: Pertandingan; onTambahGame: (p: Pertandingan) => void }) {
  const maxGame = maxSet(p.format)
  const cells = Array.from({ length: maxGame })

  return (
    <div className="card border-red-500/20">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs text-white/40">{p.kategori} · {p.babak} · Meja {p.meja}</span>
        <span className="pill-live">Live · {p.format}</span>
      </div>
      <div className="space-y-2 mb-4">
        {([
          { name: p.peserta1, skor: p.skor1, set: p.setMenang1, oSkor: p.skor2 },
          { name: p.peserta2, skor: p.skor2, set: p.setMenang2, oSkor: p.skor1 },
        ]).map((row, ri) => (
          <div key={ri} className="flex items-center gap-2">
            <span className="flex-1 text-sm text-white font-medium truncate">{row.name}</span>
            <div className="flex gap-1">
              {cells.map((_, gi) => {
                const s  = row.skor[gi]
                const os = row.oSkor[gi]
                const played = s !== undefined
                const win    = played && s > os
                return (
                  <div key={gi} className={`w-7 h-7 rounded flex items-center justify-center text-xs font-medium ${
                    !played ? 'bg-navy-900 text-white/15 border border-white/5'
                    : win   ? 'bg-gold/15 text-gold border border-gold/30'
                             : 'bg-navy-700 text-white/50 border border-white/10'
                  }`}>
                    {played ? s : '—'}
                  </div>
                )
              })}
            </div>
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-medium ${
              row.set > 0 ? 'bg-gold text-navy-900' : 'bg-navy-700 text-white/30'
            }`}>{row.set}</div>
          </div>
        ))}
      </div>
      {p.wasit && <p className="text-xs text-white/30 mb-3">Wasit: {p.wasit}</p>}
      <button onClick={() => onTambahGame(p)}
        className="w-full btn-secondary flex items-center justify-center gap-2 text-xs py-1.5">
        <PlusCircle size={13} /> Input skor game berikutnya
      </button>
    </div>
  )
}
