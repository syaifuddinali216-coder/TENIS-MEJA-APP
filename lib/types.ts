export type Kategori =
  | 'Tunggal Putra'
  | 'Tunggal Putri'
  | 'Ganda Putra'
  | 'Ganda Putri'
  | 'Ganda Campuran'
  | 'Beregu'

export type Format = 'BO3' | 'BO5' | 'BO7'

export type StatusPertandingan = 'Menunggu' | 'Live' | 'Selesai'

export interface Peserta {
  id?: string
  nama: string
  asal: string        // provinsi / klub
  kategori: Kategori[]
  pasangan?: string   // untuk ganda
  createdAt?: number
}

export interface Pertandingan {
  id?: string
  kategori: Kategori
  format: Format
  babak: string       // 'R32' | 'R16' | 'QF' | 'SF' | 'F'
  meja: number
  peserta1: string    // nama / pasangan
  peserta2: string
  skor1: number[]     // skor per game peserta1 [11,9,11]
  skor2: number[]     // skor per game peserta2 [7,11,8]
  setMenang1: number
  setMenang2: number
  pemenang?: string
  status: StatusPertandingan
  jadwal?: number     // timestamp
  selesaiAt?: number
  wasit?: string
}

export interface Turnamen {
  id?: string
  nama: string
  lokasi: string
  tanggalMulai: string
  tanggalSelesai: string
  kategori: Kategori[]
  format: Format
  createdAt?: number
}
