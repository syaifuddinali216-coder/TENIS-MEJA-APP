import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, getDocs, onSnapshot, query, where, orderBy,
  Timestamp, DocumentData
} from 'firebase/firestore'
import { db } from './firebase'
import type { Peserta, Pertandingan, Turnamen } from './types'

// ── Peserta ──────────────────────────────────────────────
export const addPeserta = (data: Omit<Peserta, 'id'>) =>
  addDoc(collection(db, 'peserta'), { ...data, createdAt: Date.now() })

export const updatePeserta = (id: string, data: Partial<Peserta>) =>
  updateDoc(doc(db, 'peserta', id), data)

export const deletePeserta = (id: string) =>
  deleteDoc(doc(db, 'peserta', id))

export const getPeserta = async (): Promise<Peserta[]> => {
  const snap = await getDocs(query(collection(db, 'peserta'), orderBy('createdAt', 'desc')))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Peserta))
}

export const subscribePeserta = (cb: (list: Peserta[]) => void) =>
  onSnapshot(query(collection(db, 'peserta'), orderBy('createdAt', 'desc')), snap =>
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Peserta)))
  )

// ── Pertandingan ─────────────────────────────────────────
export const addPertandingan = (data: Omit<Pertandingan, 'id'>) =>
  addDoc(collection(db, 'pertandingan'), data)

export const updatePertandingan = (id: string, data: Partial<Pertandingan>) =>
  updateDoc(doc(db, 'pertandingan', id), data)

export const getPertandingan = async (): Promise<Pertandingan[]> => {
  const snap = await getDocs(query(collection(db, 'pertandingan'), orderBy('jadwal', 'asc')))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Pertandingan))
}

export const subscribePertandingan = (cb: (list: Pertandingan[]) => void) =>
  onSnapshot(query(collection(db, 'pertandingan'), orderBy('jadwal', 'asc')), snap =>
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Pertandingan)))
  )

// ── Turnamen ─────────────────────────────────────────────
export const saveTurnamen = (data: Omit<Turnamen, 'id'>) =>
  addDoc(collection(db, 'turnamen'), { ...data, createdAt: Date.now() })

export const getTurnamen = async (): Promise<Turnamen[]> => {
  const snap = await getDocs(collection(db, 'turnamen'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Turnamen))
}
