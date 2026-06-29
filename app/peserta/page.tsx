'use client'
import { useEffect, useState } from 'react'
import { subscribePeserta, addPeserta, deletePeserta } from '@/lib/firestore'
import { exportDaftarPeserta } from '@/lib/excel'
import type { Peserta, Kategori } from '@/lib/types'
import toast from 'react-hot-toast'
import { UserPlus, Download, Trash2 } from 'lucide-react'

const KATEGORI_LIST: Kategori[] = [
  'Tunggal Putra', 'Tunggal Putri', 'Ganda Putra',
  'Ganda Putri', 'Ganda Campuran', 'Beregu'
]

const empty = { nama: '', asal: '', kategori: [] as Kategori[], pasangan: '' }

export default function PesertaPage() {
  const [peserta, setPeserta] = useState<Peserta[]>([])
  const [form, setForm]       = useState(empty)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [search, setSearch]     = useState('')

  useEffect(() => subscribePeserta(setPeserta), [])

  const handleSubmit = async () => {
    if (!form.nama.trim() || !form.asal.trim() || form.kategori.length === 0) {
      toast.error('Lengkapi semua field yang diperlukan')
      return
    }
    setLoading(true)
    try {
      await addPeserta(form)
      setForm(empty)
      setShowForm(false)
      toast.success('Peserta berhasil didaftarkan')
    } catch {
      toast.error('Gagal mendaftarkan peserta')
    }
    setLoading(false)
  }

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Hapus peserta "${nama}"?`)) return
    await deletePeserta(id)
    toast.success('Peserta dihapus')
  }

  const toggleKategori = (k: Kategori) => {
    setForm(f => ({
      ...f,
      kategori: f.kategori.includes(k)
        ? f.kategori.filter(x => x !== k)
        : [...f.kategori, k]
    }))
  }

  const filtered = peserta.filter(p =>
    p.nama.toLowerCase().includes(search.toLowerCase()) ||
    p.asal.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-medium text-white">Peserta</h1>
          <p className="text-white/40 text-sm mt-0.5">{peserta.length} peserta terdaftar</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportDaftarPeserta(peserta)} className="btn-secondary flex items-center gap-2">
            <Download size={14} /> Unduh Excel
          </button>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <UserPlus size={14} /> Daftar Peserta
          </button>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card mb-6">
          <h2 className="text-sm font-medium text-white mb-4">Form pendaftaran peserta</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Nama lengkap *</label>
              <input className="input-field" placeholder="Nama atlet" value={form.nama}
                onChange={e => setForm(f => ({ ...f, nama: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Asal / Provinsi *</label>
              <input className="input-field" placeholder="DKI Jakarta" value={form.asal}
                onChange={e => setForm(f => ({ ...f, asal: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Pasangan (untuk ganda)</label>
              <input className="input-field" placeholder="Nama pasangan" value={form.pasangan || ''}
                onChange={e => setForm(f => ({ ...f, pasangan: e.target.value }))} />
            </div>
          </div>
          <div className="mb-4">
            <label className="text-xs text-white/50 mb-2 block">Kategori yang diikuti *</label>
            <div className="flex flex-wrap gap-2">
              {KATEGORI_LIST.map(k => (
                <button key={k} onClick={() => toggleKategori(k)}
                  className={`text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                    form.kategori.includes(k)
                      ? 'bg-gold/15 border-gold/40 text-gold'
                      : 'border-white/15 text-white/50 hover:border-white/30'
                  }`}>{k}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSubmit} disabled={loading} className="btn-primary">
              {loading ? 'Menyimpan...' : 'Simpan Peserta'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Batal</button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="mb-4">
        <input className="input-field max-w-xs" placeholder="Cari nama atau asal..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="card">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-white/40 text-xs border-b border-white/10">
              <th className="text-left py-2 font-medium">#</th>
              <th className="text-left py-2 font-medium">Nama</th>
              <th className="text-left py-2 font-medium">Asal</th>
              <th className="text-left py-2 font-medium">Kategori</th>
              <th className="text-left py-2 font-medium">Pasangan</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, i) => (
              <tr key={p.id} className="border-b border-white/5 text-white/80 hover:bg-white/2">
                <td className="py-3 text-white/30 text-xs">{i + 1}</td>
                <td className="py-3 font-medium text-white">{p.nama}</td>
                <td className="py-3 text-white/60 text-xs">{p.asal}</td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.kategori.map(k => (
                      <span key={k} className="text-xs px-2 py-0.5 rounded bg-navy-700 text-white/60">{k}</span>
                    ))}
                  </div>
                </td>
                <td className="py-3 text-white/50 text-xs">{p.pasangan || '—'}</td>
                <td className="py-3 text-right">
                  <button onClick={() => handleDelete(p.id!, p.nama)}
                    className="text-red-400/60 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="text-center py-8 text-white/25 text-sm">Belum ada peserta</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
