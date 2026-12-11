# Kedai Teduh — Landing Page & Pemesanan via WhatsApp

> *"Ruang teduh untuk kopi yang jujur."*
> Studi kasus portofolio: situs satu halaman untuk kafe UMKM, dengan katalog menu, keranjang, dan pemesanan langsung ke WhatsApp, tanpa backend.

**[Lihat demo → kedaiteduh.vercel.app](https://kedaiteduh.vercel.app)**

> **Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio.** Nomor WhatsApp, akun Instagram, dan alamatnya tidak nyata. Tombol "Pesan via WhatsApp" tetap bisa dicoba: pesan yang sudah terformat akan terbuka di WhatsApp, hanya saja tujuannya nomor fiktif.

![Astro](https://img.shields.io/badge/Astro-7-2F5D50) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-2F5D50) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-2F5D50) ![Lighthouse](https://img.shields.io/badge/Lighthouse-99%2B-2E7D4F) ![License: MIT](https://img.shields.io/badge/License-MIT-A8502E)

![Tampilan desktop](docs/screenshots/desktop-hero.webp)

| Menu | Keranjang |
|---|---|
| ![Menu desktop](docs/screenshots/desktop-menu.webp) | ![Keranjang desktop](docs/screenshots/desktop-keranjang.webp) |

| Mobile: beranda | Mobile: menu | Mobile: keranjang |
|---|---|---|
| ![Hero mobile](docs/screenshots/mobile-hero.webp) | ![Menu mobile](docs/screenshots/mobile-menu.webp) | ![Keranjang mobile](docs/screenshots/mobile-keranjang.webp) |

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
| Performance | 99 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |

LCP 2,0 dtk · CLS 0,014 · TBT 70 ms (median 3 kali run Lighthouse CI, simulasi HP dengan 4G lambat, dengan foto asli). Lighthouse CI di proyek ini gagal bila skor turun di bawah 95 (SEO di bawah 100).

## Keputusan teknis

- **Astro statis + JS seminimal mungkin.** Tanpa framework UI: tiga skrip kecil (filter, keranjang, status buka). Tanpa JS pun menu, harga, dan lokasi tetap terbaca.
- **Logika bisnis = fungsi murni yang dites.** `src/lib/` (format rupiah, keranjang, pesan WA, jam buka) tidak menyentuh DOM, sehingga gampang diuji dengan Vitest, termasuk kasus localStorage rusak, harga berubah, dan karakter khusus di URL WhatsApp.
- **WhatsApp sebagai "backend".** Tidak ada server, database, atau biaya hosting. Cocok untuk UMKM.
- **Design system berbasis token.** Semua warna, radius, bayangan, dan font berasal dari `@theme` di `src/styles/global.css`. Ada test yang gagal jika kontras warna turun di bawah WCAG AA.
- **Aksesibel sejak awal.** Dialog native (`<dialog>` dengan fokus terkunci dan Esc), target sentuh ≥ 44px, `:focus-visible` jelas, dan animasi mati saat *reduced motion*. Semua dicek oleh test e2e.
- **Foto realistis dari AI, dengan pipeline yang bisa diulang.** Foto dibuat di Google Gemini dari satu gaya dasar ([`docs/image-prompts.md`](docs/image-prompts.md)) supaya meja, cahaya, dan warnanya seragam dengan palet. `npm run photos` memotong dan mengompres semuanya, dan test memastikan setiap gambar berukuran tepat dan ringan.
- **SEO lokal & siap dibagikan.** JSON-LD `CafeOrCoffeeShop` (alamat, jam buka, menu), sitemap, robots.txt, favicon merek, dan gambar pratinjau tautan (Open Graph) dari foto asli, sehingga link yang dibagikan di WhatsApp atau LinkedIn tampil dengan foto. Alamat yang salah menampilkan halaman 404 yang tetap bermerek.

## Pengujian

- **Unit (Vitest):** format rupiah, keranjang (termasuk localStorage rusak dan item yang dihapus dari menu), pesan dan URL WhatsApp, jam buka WIB, kontras warna token, pipeline foto, ukuran setiap gambar, aset merek, dan aturan URL situs.
- **E2E (Playwright, desktop + Pixel 7):** filter menu, alur pesan sampai URL WhatsApp, keranjang via keyboard, fokus dialog, tata letak HP, meta SEO, JSON-LD, sitemap, dan halaman 404.
- **Lighthouse CI:** build gagal bila skor turun di bawah ambang (lihat *Hasil*).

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
npm run photos       # pasang foto dari photos-raw/ ke src/assets/images
npm run brand        # buat ulang favicon dan gambar pratinjau tautan (og-image)
npm run test:e2e     # e2e desktop + mobile (Playwright, build lalu preview di port 4322)
npm run build && npm run lhci   # anggaran Lighthouse
```

Butuh Node ≥ 22. Untuk e2e pertama kali: `npx playwright install chromium`.

## Deploy

Situs ini statis (`dist/`) dan siap untuk Vercel: impor repo, pilih preset **Astro**, lalu deploy. Tidak perlu environment variable.

- **URL situs otomatis.** Canonical, sitemap, `robots.txt`, dan Open Graph memakai domain produksi Vercel (`VERCEL_PROJECT_PRODUCTION_URL`). Untuk domain sendiri, isi `SITE_URL` (mis. `https://kedaiteduh.id`). Aturannya ada di `src/config/site-url.mjs`.
- **`vercel.json`** mengatur cache permanen untuk aset ber-hash di `/_astro/` dan header keamanan dasar.
- **`404.html`** dipakai otomatis untuk alamat yang tidak ada.

## Memakai untuk klien sungguhan

1. **Data kafe:** ubah `src/config/site.ts` (nama, nomor WhatsApp, alamat, koordinat, jam buka, Instagram).
2. **Menu:** satu file JSON per item di `src/content/menu/`. Skema divalidasi saat build: harga integer rupiah, deskripsi maks. 120 karakter, `available: false` untuk item habis.
3. **Foto:** taruh foto asli di folder `photos-raw/` dengan nama sesuai id menu (`es-kopi-susu-teduh.jpg`, dst.) plus `hero`, `about-1`, `about-2`, lalu jalankan `npm run photos`. Skrip memotong ke ukuran yang tepat (menu 4:3, hero dan tentang 4:5), memperbaiki orientasi, dan menjaga tiap file ≤ 250 KB. Jika ada foto yang kurang, tidak ada gambar yang diubah. Catat sumber fotonya di `CREDITS.md`.
4. URL situs mengikuti domain Vercel secara otomatis (atau `SITE_URL` untuk domain sendiri). Jika foto hero diganti, jalankan `npm run brand` agar gambar pratinjau tautan ikut diperbarui.
5. Hapus kalimat disclaimer fiktif di `src/components/Footer.astro`.

## Struktur

```
src/
  config/site.ts         data kafe
  config/site-url.mjs    URL situs dari environment (Vercel / SITE_URL)
  pages/                 index, 404, robots.txt (dibuat saat build)
  content/menu/*.json    menu (content collection + zod)
  lib/                   logika murni: format, cart, whatsapp, hours, contrast
  scripts/               skrip klien: menu-filter, cart-ui, open-status
  components/            Header, Hero, MenuSection, MenuCard, CartDrawer, About, Location, Faq, Footer, Seo, ui/*
  styles/global.css      token desain
  assets/images/         foto situs (hasil npm run photos)
scripts/                 photos.mjs (impor foto), generate-brand-assets.mjs (favicon, og-image)
vercel.json              cache & header keamanan
tests/unit               Vitest
tests/e2e                Playwright (desktop + Pixel 7)
docs/image-prompts.md    prompt foto Gemini
docs/superpowers         spesifikasi & rencana implementasi
```

## Lisensi

Kode di repo ini dirilis di bawah [Lisensi MIT](LICENSE) — © 2026 KevinKautsarr. Kamu bebas memakai, mengubah, dan membagikannya, termasuk untuk klien komersial, selama pemberitahuan hak cipta dan lisensinya tetap disertakan.

Aset pihak ketiga punya lisensinya sendiri (lihat [`CREDITS.md`](CREDITS.md)): ikon Lucide (ISC) serta font Fraunces dan Plus Jakarta Sans (SIL Open Font License). Nama "Kedai Teduh" dan seluruh isi menu bersifat fiktif.
