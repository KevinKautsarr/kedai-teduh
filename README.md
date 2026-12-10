# Kedai Teduh — Landing Page & Pemesanan via WhatsApp

> *"Ruang teduh untuk kopi yang jujur."*
> Studi kasus portofolio: situs satu halaman untuk kafe UMKM, dengan katalog menu, keranjang, dan pemesanan langsung ke WhatsApp, tanpa backend.

**Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio.**

![Astro](https://img.shields.io/badge/Astro-7-2F5D50) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-2F5D50) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-2F5D50) ![Lighthouse](https://img.shields.io/badge/Lighthouse-100-2E7D4F) ![License: MIT](https://img.shields.io/badge/License-MIT-A8502E)

![Tampilan desktop](docs/screenshots/desktop-hero.webp)

| Menu | Keranjang | Mobile |
|---|---|---|
| ![Menu desktop](docs/screenshots/desktop-menu.webp) | ![Keranjang desktop](docs/screenshots/desktop-keranjang.webp) | ![Hero mobile](docs/screenshots/mobile-hero.webp) |

## Masalah

Banyak kafe kecil hanya mengandalkan Instagram dan chat WhatsApp manual. Pelanggan bertanya "menunya apa saja? harganya berapa?" berulang kali, dan pesanan datang dalam format acak sehingga mudah salah catat.

## Solusi

Satu halaman yang cepat dibuka di HP:

- **Katalog menu** dengan filter kategori, label *Best Seller*, dan status *Habis*.
- **Keranjang di kartu menu**: tombol "Tambah" berubah menjadi stepper `− 2 +`, jadi jumlah bisa diatur tanpa membuka keranjang.
- **Bar keranjang di HP** ("1 item · Rp 22.000 · Lihat Keranjang") dan keranjang berbentuk *bottom sheet*.
- **Pesan via WhatsApp** dengan format yang selalu rapi (item, subtotal, nama, ambil/antar, catatan). Kafe tinggal membalas.
- **Status buka/tutup langsung** dihitung di zona WIB, plus tabel jam buka yang menebalkan hari ini.

## Hasil

| Lighthouse (mobile) | Skor |
|---|---|
| Performance | 100 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

LCP 1,1 dtk · CLS 0 · TBT 80 ms (median 3 kali run Lighthouse CI). Lighthouse CI di proyek ini gagal bila skor turun di bawah 95 (SEO di bawah 100).

## Keputusan teknis

- **Astro statis + JS seminimal mungkin.** Tanpa framework UI: tiga skrip kecil (filter, keranjang, status buka). Tanpa JS pun menu, harga, dan lokasi tetap terbaca.
- **Logika bisnis = fungsi murni yang dites.** `src/lib/` (format rupiah, keranjang, pesan WA, jam buka) tidak menyentuh DOM, sehingga gampang diuji dengan Vitest, termasuk kasus localStorage rusak, harga berubah, dan karakter khusus di URL WhatsApp.
- **WhatsApp sebagai "backend".** Tidak ada server, database, atau biaya hosting. Cocok untuk UMKM.
- **Design system berbasis token.** Semua warna, radius, bayangan, dan font berasal dari `@theme` di `src/styles/global.css`. Ada test yang gagal jika kontras warna turun di bawah WCAG AA.
- **Aksesibel sejak awal.** Dialog native (`<dialog>` dengan fokus terkunci dan Esc), target sentuh ≥ 44px, `:focus-visible` jelas, dan animasi mati saat *reduced motion*. Semua dicek oleh test e2e.
- **SEO lokal.** JSON-LD `CafeOrCoffeeShop` (alamat, jam buka, menu), Open Graph, sitemap, dan robots.txt.

## Identitas visual

| Token | Warna | Peran |
|---|---|---|
| `cream` | `#F6EFE4` | Latar |
| `ink` | `#2B211C` | Teks |
| `daun` | `#2F5D50` | Aksi utama |
| `bata` | `#A8502E` | Label sorotan |
| `senja` | `#E9C46A` | Badge keranjang |

Tipografi: **Fraunces** (judul) + **Plus Jakarta Sans** (teks, font buatan Indonesia). Spesifikasi lengkap: [`docs/superpowers/specs/2026-12-11-kedai-teduh-visual-design.md`](docs/superpowers/specs/2026-12-11-kedai-teduh-visual-design.md).

## Menjalankan

```bash
npm install
npm run dev          # http://localhost:4321
npm test             # unit test (Vitest)
npm run test:e2e     # e2e desktop + mobile (Playwright, build lalu preview di port 4322)
npm run build && npm run lhci   # anggaran Lighthouse
```

Butuh Node ≥ 22. Untuk e2e pertama kali: `npx playwright install chromium`.

## Memakai untuk klien sungguhan

1. **Data kafe:** ubah `src/config/site.ts` (nama, nomor WhatsApp, alamat, koordinat, jam buka, Instagram, URL situs).
2. **Menu:** satu file JSON per item di `src/content/menu/`. Skema divalidasi saat build: harga integer rupiah, deskripsi maks. 120 karakter, `available: false` untuk item habis.
3. **Foto:** ganti gambar di `src/assets/images/` (menu 4:3, hero 4:5, tentang 4:5) dan catat sumbernya di `CREDITS.md`. Gambar saat ini adalah placeholder buatan `scripts/generate-placeholders.mjs`.
4. Ubah juga `site` di `astro.config.mjs` dan URL di `public/robots.txt`.
5. Hapus kalimat disclaimer fiktif di `src/components/Footer.astro`.

## Struktur

```
src/
  config/site.ts         data kafe
  content/menu/*.json    menu (content collection + zod)
  lib/                   logika murni: format, cart, whatsapp, hours, contrast
  scripts/               skrip klien: menu-filter, cart-ui, open-status
  components/            Header, Hero, MenuSection, MenuCard, CartDrawer, About, Location, Faq, Footer, Seo, ui/*
  styles/global.css      token desain
tests/unit               Vitest
tests/e2e                Playwright (desktop + Pixel 7)
docs/superpowers         spesifikasi & rencana implementasi
```

## Lisensi

Kode di repo ini dirilis di bawah [Lisensi MIT](LICENSE) — © 2026 KevinKautsarr. Kamu bebas memakai, mengubah, dan membagikannya, termasuk untuk klien komersial, selama pemberitahuan hak cipta dan lisensinya tetap disertakan.

Aset pihak ketiga punya lisensinya sendiri (lihat [`CREDITS.md`](CREDITS.md)): ikon Lucide (ISC) serta font Fraunces dan Plus Jakarta Sans (SIL Open Font License). Nama "Kedai Teduh" dan seluruh isi menu bersifat fiktif.
