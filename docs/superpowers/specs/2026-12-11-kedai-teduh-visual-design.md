# Kedai Teduh — Identitas Visual & UI/UX (Spesifikasi)

Pelengkap `2026-12-11-kedai-teduh-design.md`. Dokumen itu mengatur *apa* yang dibangun. Dokumen ini mengatur *bagaimana tampilannya dan rasanya*.

## Nama & suara merek

- **Nama:** Kedai Teduh. "Teduh" berarti tempat berlindung dari terik: tenang, rindang, hangat. Nama ini pendek, mudah diucapkan, dan langsung memberi arah visual.
- **Domain demo:** `kedai-teduh.netlify.app`
- **Tagline:** "Ruang teduh untuk kopi yang jujur."
- **Suara:** ramah, santai, dan menyapa dengan "kamu". Kalimat pendek tanpa jargon. Contoh label tombol: "Tambah", "Lihat Keranjang", "Pesan via WhatsApp".
- **Logo:** wordmark "Kedai Teduh" dalam Fraunces, dengan ikon daun sederhana (SVG inline, satu warna `daun`) di kiri. Tidak memakai gambar raster.

## Arah visual

"Hangat & rindang": krem kertas, hijau daun tua, aksen bata terakota, dan foto makanan bernuansa hangat. Terasa seperti kafe lokal yang dirawat, bukan template korporat. Prinsipnya:

1. Ruang kosong lega, karena konten menu adalah bintangnya.
2. Satu warna aksi utama (`daun`). Aksen `bata` hanya untuk label/sorotan, bukan tombol.
3. Sudut membulat lembut dan bayangan tipis, tanpa gradien mencolok atau glassmorphism.

## Palet warna

Kontras sudah diverifikasi (WCAG 2.1):

| Token | Hex | Peran | Kontras terverifikasi |
|---|---|---|---|
| `cream` | `#F6EFE4` | Latar halaman | — |
| `surface` | `#FFFBF5` | Kartu, drawer, input | — |
| `ink` | `#2B211C` | Teks utama | 13.75 : 1 di `cream` |
| `muted` | `#6B5B50` | Teks sekunder, deskripsi | 5.68 di `cream`, 6.29 di `surface` |
| `daun` | `#2F5D50` | Tombol utama, tautan, fokus | Teks putih 7.49, di `cream` 6.56 |
| `daun-50` | `#E3EDE8` | Chip kategori aktif, latar sorotan | Teks `daun` 6.26 |
| `bata` | `#A8502E` | Label "Best Seller", harga sorotan | Teks putih 5.45, di `cream` 4.77 |
| `senja` | `#E9C46A` | Dekorasi kecil (bintang/ilustrasi), badge jumlah keranjang | Teks `ink` 9.40 |
| `line` | `#8A7B6E` | Border input dan kontrol | 3.96 di `surface` (≥ 3 untuk komponen UI) |
| `line-soft` | `#E6DACB` | Garis pemisah dekoratif | dekoratif saja |
| `ok` | `#2E7D4F` | Status "Buka" | 4.89 di `surface` |
| `err` | `#B3261E` | Pesan kesalahan, status "Tutup" | 6.34 di `surface` |

Aturan: teks normal ≥ 4.5 : 1 dan border/ikon kontrol ≥ 3 : 1. Mode gelap di luar cakupan.

## Tipografi

- **Judul:** Fraunces (variable, serif lembut, `opsz` otomatis), bobot 600.
- **Teks & UI:** Plus Jakarta Sans (variable). Font ini dibuat di Indonesia, cerita kecil yang bagus untuk studi kasus. Bobot 400/500/700.
- Keduanya self-hosted via Fontsource, subset latin, `font-display: swap`.
- **Skala (rem):** `xs .75` · `sm .875` · `base 1` · `lg 1.125` · `xl 1.25` · `2xl 1.5` · `3xl 2` · `display clamp(2.25rem, 1.5rem + 3.5vw, 4rem)`
- Line-height: teks 1.6, judul 1.15. Panjang baris paragraf maks. `65ch`.
- Harga memakai `font-variant-numeric: tabular-nums` agar sejajar.

## Bentuk, jarak, gerak

- **Spasi:** kelipatan 4px (skala bawaan Tailwind). Jarak antar-section `py-20` di desktop dan `py-14` di mobile.
- **Kontainer:** maks. `1200px`, padding sisi `1.25rem` (mobile) / `2rem` (≥ 768px).
- **Radius:** `--radius-card: 1.25rem`, `--radius-control: 0.75rem`, `--radius-pill: 999px`
- **Bayangan:** `--shadow-card: 0 1px 2px rgb(43 33 28 / .06), 0 8px 24px rgb(43 33 28 / .06)`. Saat hover, kartu naik 2px dan bayangan sedikit menguat.
- **Gerak:** durasi 150–250ms, easing `cubic-bezier(.2,.8,.2,1)`. Semua animasi dimatikan saat `prefers-reduced-motion: reduce`.
- **Fokus:** `outline: 3px solid daun; outline-offset: 2px` di semua elemen interaktif (`:focus-visible`).
- **Target sentuh:** minimal 44×44px.

## Pola UX per bagian

- **Header:** sticky. Latarnya transparan di atas hero, lalu berubah ke `cream` dengan border `line-soft` setelah halaman di-scroll 8px. Tombol keranjang selalu terlihat, dengan badge `senja` yang "memantul" singkat setiap kali jumlah item berubah.
- **Hero:** dua kolom di desktop (teks kiri, foto kanan berbentuk sudut membulat besar dengan potongan "daun" di satu sudut). Di mobile tersusun satu kolom dengan foto di atas. Pil status buka/tutup (titik berwarna `ok`/`err` + label) ditempatkan di atas judul. CTA utama "Lihat Menu" (`daun`) dan CTA sekunder "Lokasi" (outline).
- **Menu:**
  - Chip kategori sticky tepat di bawah header dan bisa di-scroll horizontal di mobile. Chip aktif memakai latar `daun-50` dan teks `daun`.
  - Grid kartu: 1 kolom (< 640px, kartu horizontal: foto 96px di kiri), 2 kolom (≥ 640), 3 kolom (≥ 1024), 4 kolom (≥ 1280).
  - Kartu berisi foto 4:3, nama (Fraunces `lg`), deskripsi `muted` maks. 2 baris, harga, dan tombol.
  - **Tombol "Tambah" berubah menjadi stepper `− 2 +` di kartu itu sendiri** setelah item ditambahkan, sehingga pengguna tidak perlu membuka keranjang untuk mengubah jumlah.
  - Item habis: foto grayscale, label "Habis", dan stepper tidak tampil.
- **Bar keranjang mobile:** di bawah 768px, saat keranjang berisi item, muncul bar melayang di bawah layar dengan teks "3 item · Rp 72.000" dan tombol "Lihat Keranjang". Bar menghormati `env(safe-area-inset-bottom)`.
- **Drawer keranjang:** *bottom sheet* setinggi maks. 90vh di mobile dan panel kanan selebar 420px di desktop. Urutannya: daftar item → subtotal → form (nama, metode berupa segmented control "Ambil di tempat | Antar", alamat, catatan + penghitung `0/200`) → tombol "Pesan via WhatsApp" yang sticky di bawah panel. Saat keranjang kosong, tampilkan ilustrasi cangkir kecil, teks "Keranjangmu masih kosong.", dan tombol "Lihat Menu".
- **Lokasi:** kartu alamat + jam buka (hari ini ditebalkan) di kiri dan placeholder peta (gambar statis + tombol "Tampilkan peta") di kanan.
- **FAQ:** `<details>` dengan ikon plus yang berputar 45°.
- **Footer:** latar `daun`, teks `cream`, berisi disclaimer fiktif.

## Fotografi & ikon

- Foto bebas lisensi bernuansa hangat dengan cahaya alami. Hindari foto stok bergaya korporat. Rasio: hero 4:5, menu 4:3.
- Ikon: Lucide (SVG inline via `astro-icon` atau salin SVG), stroke 1.75, mewarisi `currentColor`.
