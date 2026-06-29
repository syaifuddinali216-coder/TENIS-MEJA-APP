# PingPro — Manajemen Turnamen Tenis Meja

Aplikasi manajemen turnamen tenis meja nasional berbasis web.
Dibangun dengan Next.js 14, Firebase Firestore, dan Tailwind CSS.

---

## Fitur
- Login dengan kata sandi (khusus admin)
- Registrasi peserta dengan multi-kategori
- Generate draw / bagan otomatis dengan shuffle & seeding
- Input skor live per game (BO3 / BO5 / BO7)
- Validasi skor otomatis (deuce, selisih 2 poin)
- Dashboard real-time via Firebase
- Unduh hasil ke Excel (.xlsx)

---

## Cara Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Buat project Firebase
1. Buka https://console.firebase.google.com
2. Buat project baru
3. Aktifkan **Firestore Database** (mode production)
4. Di Firestore Rules, set:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```
5. Buka Project Settings → Your apps → Add Web App
6. Copy firebaseConfig

### 3. Buat file .env.local
```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 4. Jalankan lokal
```bash
npm run dev
```
Buka http://localhost:3000

---

## Deploy ke Vercel

1. Push ke GitHub
2. Buka https://vercel.com → Import repository
3. Di bagian **Environment Variables**, isi semua variable dari .env.local
4. Klik Deploy

---

## Login

- **Admin:** Syaifuddin Ali
- **Kata sandi:** `PunyaSyaifuddinAli`

Untuk mengganti kata sandi:
1. Generate SHA-256 hash dari password baru di https://emn178.github.io/online-tools/sha256.html
2. Update nilai `PASSWORD_HASH` di `lib/auth.ts`

---

## Struktur Proyek

```
pingpro/
├── app/
│   ├── page.tsx          # Dashboard
│   ├── peserta/          # Registrasi peserta
│   ├── draw/             # Bagan pertandingan
│   ├── skor/             # Input skor live
│   ├── unduh/            # Export Excel
│   └── pengaturan/       # Pengaturan turnamen
├── components/
│   ├── layout/Sidebar.tsx
│   └── ui/
│       ├── LoginPage.tsx
│       └── AuthWrapper.tsx
└── lib/
    ├── auth.ts           # Sistem login
    ├── firebase.ts       # Konfigurasi Firebase
    ├── firestore.ts      # Helper database
    ├── excel.ts          # Export Excel
    └── types.ts          # TypeScript types
```
