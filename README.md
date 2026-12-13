# The Gerson Times

Portfolio Gerson Sebastian, didesain ulang sebagai tabloid risograph yang hidup: front page dengan potret halftone interaktif, profil editorial, "Night Edition" skill berbentuk panel manga, karya dalam front page horizontal yang di-pin, dan formulir lamaran kerja yang beneran kirim lewat email.

Konten diambil dari repo [`CallMeSon/Gerson`](https://github.com/CallMeSon/Gerson), README profil, dan README repo publik lainnya. Semua konten ada di [`src/data.ts`](src/data.ts). Art direction ada di [`DESIGN.md`](DESIGN.md).

## Stack
Vite + TypeScript (vanilla) · GSAP + ScrollTrigger · Lenis · font self-hosted via Fontsource. Tanpa framework, tanpa request eksternal saat runtime.

## Jalankan
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output di dist/
npm run preview
node scripts/shot.mjs http://localhost:4173/ qa-shots/shot   # screenshot desktop + mobile, cek console
```

## Deploy
`.github/workflows/pages.yml` build dan deploy ke GitHub Pages setiap push ke `main`. Aktifkan sekali di Settings → Pages → Source: **GitHub Actions**.

Situs lama (Bootstrap, 2021) disimpan di folder [`legacy/`](legacy/).

## Easter egg
Ketik `kopi`.
