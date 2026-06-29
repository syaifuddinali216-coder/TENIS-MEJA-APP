'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Save } from 'lucide-react'

export default function PengaturanPage() {
  const [nama, setNama]     = useState('Kejuaraan Tenis Meja Nasional 2025')
  const [lokasi, setLokasi] = useState('')
  const [mulai, setMulai]   = useState('')
  const [selesai, setSelesai] = useState('')

  const simpan = () => {
    toast.success('Pengaturan tersimpan')
  }

  return (
    <div className="p-6 max-w-xl">
      <div className="mb-6">
        <h1 className="text-xl font-medium text-white">Pengaturan</h1>
        <p className="text-white/40 text-sm mt-0.5">Informasi turnamen dan konfigurasi Firebase</p>
      </div>

      <div className="card mb-6">
        <h2 className="text-sm font-medium text-white mb-4">Informasi turnamen</h2>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-white/50 mb-1 block">Nama turnamen</label>
            <input className="input-field" value={nama} onChange={e => setNama(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-white/50 mb-1 block">Lokasi</label>
            <input className="input-field" placeholder="Jakarta, GOR Senayan" value={lokasi}
              onChange={e => setLokasi(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-white/50 mb-1 block">Tanggal mulai</label>
              <input type="date" className="input-field" value={mulai}
                onChange={e => setMulai(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-white/50 mb-1 block">Tanggal selesai</label>
              <input type="date" className="input-field" value={selesai}
                onChange={e => setSelesai(e.target.value)} />
            </div>
          </div>
        </div>
        <button onClick={simpan} className="btn-primary flex items-center gap-2 mt-4">
          <Save size={14} /> Simpan pengaturan
        </button>
      </div>

      <div className="card">
        <h2 className="text-sm font-medium text-white mb-3">Konfigurasi Firebase</h2>
        <p className="text-xs text-white/40 mb-4 leading-relaxed">
          Isi environment variable berikut di file <code className="bg-navy-700 px-1.5 py-0.5 rounded text-gold">.env.local</code> dan di Vercel dashboard (Settings → Environment Variables):
        </p>
        <div className="bg-navy-900 rounded-lg p-4 font-mono text-xs text-white/60 space-y-1">
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_API_KEY</span>=your_api_key</p>
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</span>=your_project.firebaseapp.com</p>
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_PROJECT_ID</span>=your_project_id</p>
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET</span>=your_project.appspot.com</p>
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID</span>=your_sender_id</p>
          <p><span className="text-gold">NEXT_PUBLIC_FIREBASE_APP_ID</span>=your_app_id</p>
        </div>
        <div className="mt-4 bg-navy-700 rounded-lg p-3">
          <p className="text-xs text-white/50 leading-relaxed">
            Cara mendapatkan config: buka <span className="text-gold">console.firebase.google.com</span> → pilih project → Project Settings → scroll ke "Your apps" → pilih Web App → copy firebaseConfig
          </p>
        </div>
      </div>
    </div>
  )
}
