import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import type { Pertandingan, Peserta } from './types'

export function exportHasilPertandingan(
  pertandingan: Pertandingan[],
  kategoriFilter?: string
) {
  const data = (kategoriFilter && kategoriFilter !== 'Semua'
    ? pertandingan.filter(p => p.kategori === kategoriFilter)
    : pertandingan
  ).filter(p => p.status === 'Selesai')

  const rows = data.map(p => ({
    Kategori: p.kategori,
    Babak: p.babak,
    Meja: p.meja,
    'Peserta 1': p.peserta1,
    'Peserta 2': p.peserta2,
    'Skor Game': p.skor1.map((s, i) => `${s}-${p.skor2[i]}`).join(', '),
    'Set Menang P1': p.setMenang1,
    'Set Menang P2': p.setMenang2,
    Pemenang: p.pemenang || '-',
    Status: p.status,
    Wasit: p.wasit || '-',
  }))

  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [
    { wch: 16 }, { wch: 8 }, { wch: 6 }, { wch: 22 }, { wch: 22 },
    { wch: 22 }, { wch: 14 }, { wch: 14 }, { wch: 22 }, { wch: 10 }, { wch: 16 },
  ]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Hasil Pertandingan')

  // Sheet rekap juara per kategori
  const kategoriList = Array.from(new Set(data.map(p => p.kategori)))
  const rekap = kategoriList.map(kat => {
    const final = data.find(p => p.kategori === kat && p.babak === 'Final')
    const semiFinal = data.filter(p => p.kategori === kat && p.babak === 'Semi Final')
    return {
      Kategori: kat,
      Juara: final?.pemenang || '-',
      'Runner-up': final ? (final.pemenang === final.peserta1 ? final.peserta2 : final.peserta1) : '-',
      'Juara 3': semiFinal.map(sf => sf.pemenang === sf.peserta1 ? sf.peserta2 : sf.peserta1).join(' / ') || '-',
    }
  })
  const ws2 = XLSX.utils.json_to_sheet(rekap)
  ws2['!cols'] = [{ wch: 18 }, { wch: 24 }, { wch: 24 }, { wch: 28 }]
  XLSX.utils.book_append_sheet(wb, ws2, 'Rekap Juara')

  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), 'hasil_pertandingan.xlsx')
}

export function exportDaftarPeserta(peserta: Peserta[]) {
  const rows = peserta.map((p, i) => ({
    No: i + 1,
    Nama: p.nama,
    'Asal / Provinsi': p.asal,
    Kategori: p.kategori.join(', '),
    Pasangan: p.pasangan || '-',
  }))
  const ws = XLSX.utils.json_to_sheet(rows)
  ws['!cols'] = [{ wch: 4 }, { wch: 24 }, { wch: 20 }, { wch: 30 }, { wch: 24 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Daftar Peserta')
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), 'daftar_peserta.xlsx')
}
