# Sport League Counter - Astro

Aplikasi klasemen otomatis untuk acara olahraga kampus.
Dibuat dengan Astro dan JavaScript modular agar mudah direvisi.

## Fitur

- Cabang Futsal dan Badminton
- Input 4 tim
- Generate jadwal round robin otomatis
- Format 1x pertemuan atau 2x pertemuan
- Input skor
- Klasemen otomatis
- Export CSV
- Print / Save PDF
- Data tersimpan di browser menggunakan `localStorage`

## Struktur Folder

```txt
sport-league-astro/
├─ src/
│  ├─ components/
│  │  ├─ Hero.astro
│  │  ├─ LeagueApp.astro
│  │  └─ SportTabs.astro
│  ├─ layouts/
│  │  └─ BaseLayout.astro
│  ├─ lib/
│  │  ├─ league.js
│  │  └─ sports.js
│  ├─ pages/
│  │  └─ index.astro
│  ├─ scripts/
│  │  └─ app.js
│  └─ styles/
│     └─ global.css
├─ astro.config.mjs
├─ package.json
└─ README.md
```

## Bagian yang Sering Direvisi

### 1. Aturan poin dan perhitungan klasemen

Edit file:

```txt
src/lib/league.js
```

Di file ini ada logic:
- generate pertandingan
- validasi skor
- hitung M/D/K
- hitung GM/GK/GD
- sorting klasemen
- export CSV

### 2. Nama cabang, kolom tabel, dan default tim

Edit file:

```txt
src/lib/sports.js
```

### 3. Tampilan UI

Edit file:

```txt
src/styles/global.css
```

### 4. Struktur halaman

Edit file:

```txt
src/components/LeagueApp.astro
src/components/Hero.astro
src/components/SportTabs.astro
src/pages/index.astro
```

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Lalu buka:

```txt
http://localhost:4321
```

## Build Production

```bash
npm run build
```

Hasil build ada di folder:

```txt
dist/
```

## Deploy ke Vercel

Cara paling gampang:

1. Push project ini ke GitHub.
2. Buka Vercel.
3. Import repository.
4. Framework akan terdeteksi sebagai Astro.
5. Build command: `npm run build`
6. Output directory: `dist`
7. Deploy.

Karena app ini static, tidak butuh database dan tidak butuh server backend.
