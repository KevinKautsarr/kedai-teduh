# Kedai Teduh — Landing Page & Katalog Kafe (Spesifikasi)

Proyek portofolio: situs satu halaman untuk kafe UMKM **fiktif** "Kedai Teduh". Pengunjung bisa melihat menu, memasukkan item ke keranjang, lalu mengirim pesanan ke WhatsApp kafe.

## Tujuan
- Menunjukkan keterampilan front-end yang dicari HRD: desain responsif, performa (Core Web Vitals), SEO, dan alur pemesanan yang benar-benar bisa dipakai.
- Data kafe gampang diganti dengan data klien sungguhan: cukup ubah `src/config/site.ts` dan `src/content/menu/`.

## Stack
Astro 5 + Tailwind CSS 4 + TypeScript (strict). Interaktivitas memakai skrip TS biasa tanpa framework UI. Vitest untuk unit test, Playwright untuk e2e, Lighthouse CI untuk anggaran performa. Deploy statis ke Netlify atau Vercel.

## Bagian halaman (urutan)
1. **Header**: logo, navigasi anchor (Menu, Tentang, Lokasi), tombol keranjang dengan jumlah item, dan menu hamburger di bawah 768px.
2. **Hero**: judul, tagline, foto utama, CTA "Lihat Menu", dan status buka/tutup saat ini (WIB).
3. **Menu**: filter kategori (Semua, Kopi, Non-Kopi, Makanan, Camilan). Setiap kartu berisi foto, nama, deskripsi singkat, harga, label (mis. "Best Seller"), dan tombol "Tambah". Item dengan `available: false` tampil abu-abu dengan label "Habis" dan tidak bisa ditambahkan.
4. **Tentang**: cerita singkat dan dua foto.
5. **Lokasi & Jam Buka**: alamat, peta (iframe Google Maps yang baru dimuat saat diklik), dan tabel jam buka.
6. **FAQ**: 4–5 pertanyaan dengan `<details>`.
7. **Footer**: kontak, Instagram, dan teks wajib: "Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio."

Tidak ada testimoni pelanggan. Ulasan karangan akan terlihat seperti ulasan asli.

## Keranjang & pemesanan
- Laci (drawer) keranjang: daftar item, tombol +/−, hapus item, subtotal, catatan per pesanan (maks. 200 karakter), nama pemesan (wajib), dan pilihan **Ambil di tempat / Antar** (jika Antar, alamat wajib).
- Jumlah per item 1–20. Keranjang disimpan di `localStorage` dengan kunci `kedai-teduh:cart:v1`.
- Tombol "Pesan via WhatsApp" membuka `https://wa.me/<nomor>?text=<pesan>` di tab baru. Format pesan tetap:

```
Halo Kedai Teduh, saya mau pesan:

1. Es Kopi Susu Teduh x2 — Rp 44.000
2. Croissant Cokelat x1 — Rp 28.000

Subtotal: Rp 72.000
Nama: <nama>
Metode: Ambil di tempat | Antar ke: <alamat>
Catatan: <catatan atau "-">
```

- Harga ditulis dalam format `Rp 44.000` (titik sebagai pemisah ribuan, tanpa desimal).
- Keranjang tidak dikosongkan setelah tombol diklik, karena pengguna mungkin kembali tanpa mengirim pesan.

## Data
- Menu disimpan sebagai content collection Astro (`src/content/menu/*.json`) dengan skema zod: `id`, `name`, `category`, `price` (integer rupiah), `description` (maks. 120 karakter), `image`, `tags[]`, dan `available`.
- Isi awal: 16 item, tersebar di 4 kategori.
- Konfigurasi situs ada di `src/config/site.ts`: nama, nomor WA (`6281200000000`, placeholder), alamat, koordinat, Instagram, dan jadwal jam buka per hari.

## SEO & performa
- `<title>`, meta description, canonical, Open Graph + Twitter card, JSON-LD `CafeOrCoffeeShop` (alamat, jam buka, `menu` URL, `priceRange`), `@astrojs/sitemap`, dan `robots.txt`.
- Semua gambar memakai `astro:assets` `<Image>` (AVIF/WebP, `width`/`height` eksplisit). Gambar hero memakai `loading="eager"` + `fetchpriority="high"`, sisanya lazy.
- Font: satu keluarga, self-hosted, `font-display: swap`.
- Anggaran Lighthouse (mobile): Performance ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, SEO = 100.
- Halaman tetap bisa dibaca tanpa JS: menu, harga, dan lokasi tetap tampil. Hanya keranjang yang membutuhkan JS.

## Di luar cakupan
Backend, pembayaran online, panel admin, multi-bahasa.
