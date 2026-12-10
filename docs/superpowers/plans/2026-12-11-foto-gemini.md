# Foto Gemini Kedai Teduh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mengganti 19 gambar placeholder dengan foto realistis buatan Gemini melalui satu perintah `npm run photos` yang memotong, mengecilkan, dan memasang foto dengan ukuran yang tepat.

**Architecture:** Foto mentah dari Gemini disimpan di `photos-raw/` (tidak ter-commit). Modul `scripts/photos.mjs` berisi daftar spesifikasi foto (nama, tujuan, ukuran) dan fungsi `importPhotos()` yang memakai `sharp` (crop `cover` di tengah, rotasi EXIF, JPEG mozjpeg). Test memastikan setiap gambar yang dipakai situs ada, berukuran tepat, dan cukup ringan.

**Tech Stack:** Node + `sharp` (sudah terpasang lewat Astro), Vitest, Playwright, Lighthouse CI.

**Spec:** `docs/image-prompts.md` (daftar foto, rasio, aturan konten) + `docs/superpowers/specs/2026-12-11-kedai-teduh-visual-design.md` (palet & gaya foto)

## Global Constraints

- Ukuran keluaran: menu **1200×900** (4:3), hero **1000×1250** (4:5), about **960×1200** (4:5). Format JPEG kualitas 82, mozjpeg.
- Setiap file keluaran ≤ **250 KB**.
- Nama file menu = `id` menu (`src/content/menu/<id>.json` → `src/assets/images/menu/<id>.jpg`). Hero dan about di `src/assets/images/{hero,about-1,about-2}.jpg`.
- Foto mentah diterima dalam `.jpg`, `.jpeg`, `.png`, `.webp` di `photos-raw/`. Folder ini di-ignore git.
- Konten foto: tanpa teks/logo/merek, tanpa wajah orang (lihat `docs/image-prompts.md`).
- `CREDITS.md` wajib menyebut: "Foto dibuat dengan AI (Google Gemini)."
- Ambang Lighthouse tidak berubah: Performance/Accessibility/Best Practices ≥ 0.95, SEO = 1.
- Commit tanpa trailer `Co-Authored-By`.

## Review Focus

1. **Satu atau beberapa foto mentah belum ada**: perintah menyebut nama file yang hilang, keluar dengan kode 1, dan **tidak menimpa** gambar yang sudah terpasang. Dites di Task 1.
2. **Rasio foto mentah salah** (mis. Gemini memberi 1:1 atau 16:9): hasil tetap tepat 1200×900 / 1000×1250 / 960×1200 lewat crop tengah. Dites di Task 1.
3. **Foto dari kamera dengan orientasi EXIF**: hasil diputar benar, tidak miring/terbalik. Dites di Task 1.
4. **Foto mentah PNG/WebP**: diterima sama seperti JPG. Dites di Task 1.
5. **Foto beresolusi sangat besar membuat situs lambat**: setiap keluaran ≤ 250 KB, dan Lighthouse tetap lolos. Dites di Task 1 (unit) dan Task 2 (lhci).

---

## File Structure

```
scripts/photos.mjs               # PHOTO_SPECS + importPhotos() (dapat diimpor test)
scripts/import-photos.mjs        # CLI: npm run photos
scripts/generate-og-image.mjs    # (Task 2) sisa generator: hanya og-image
tests/unit/photos.test.ts        # perilaku importPhotos (fixture buatan sharp)
tests/unit/images.test.ts        # gambar yang dipakai situs: ada, ukuran tepat, ≤ 250 KB
photos-raw/                      # input dari Gemini (di-ignore git)
```

---

### Task 1: Spesifikasi foto + perintah impor

**Files:**
- Create: `scripts/photos.mjs`, `scripts/import-photos.mjs`, `tests/unit/photos.test.ts`, `tests/unit/images.test.ts`
- Modify: `package.json` (script `"photos": "node scripts/import-photos.mjs"`), `.gitignore` (tambah `photos-raw/`), `vitest.config.ts` (timeout test 20 detik, karena sharp)

**Interfaces:**
- Produces:
  - `type PhotoSpec = { name: string; dest: string; width: number; height: number }`. `name` tanpa ekstensi, `dest` relatif ke root proyek.
  - `PHOTO_SPECS: PhotoSpec[]`: 16 menu (dibaca dari `src/content/menu/*.json` → `id`) + `hero` + `about-1` + `about-2`, total 19.
  - `importPhotos(opts: { rawDir: string; rootDir: string; specs?: PhotoSpec[] }): Promise<{ written: string[]; missing: string[] }>`. Jika `missing` tidak kosong, **tidak ada file yang ditulis** (`written: []`).
  - `findRaw(rawDir: string, name: string): string | null`: mencari `name` dengan ekstensi `.jpg`, `.jpeg`, `.png`, `.webp` (huruf besar/kecil diabaikan).
  - CLI mencetak `✓ <name>` per foto lalu `19 foto dipasang.` dan keluar 0. Jika ada yang hilang, mencetak `Foto belum ada di photos-raw/: <daftar>` dan keluar 1.

- [ ] **Step 1: Tulis test yang gagal** di `tests/unit/photos.test.ts`. Fixture dibuat dengan `sharp({ create: { width, height, channels: 3, background } })` di folder sementara (`fs.mkdtempSync(os.tmpdir())`):
  - `PHOTO_SPECS berisi 19 foto dengan ukuran sesuai jenis`: panjang 19. `es-kopi-susu-teduh` → `{ dest: 'src/assets/images/menu/es-kopi-susu-teduh.jpg', width: 1200, height: 900 }`. `hero` → 1000×1250. `about-1` → 960×1200.
  - `rasio salah tetap dipotong ke ukuran tepat`: raw 2048×2048 PNG bernama `hero.png` → keluaran `hero.jpg` dengan `sharp(...).metadata()` = 1000×1250, format `jpeg`.
  - `menerima jpg, jpeg, png, webp, huruf besar`: `findRaw` menemukan `a.JPG`, `b.jpeg`, `c.png`, `d.webp`, dan mengembalikan `null` untuk `e`.
  - `orientasi EXIF diterapkan`: raw 900×1200 disimpan dengan `.withMetadata({ orientation: 6 })` (tampil 1200×900) → spec 1200×900 menghasilkan gambar yang pixel kiri-atasnya berasal dari sisi yang benar. Buat fixture dengan setengah kiri merah dan kanan biru sebelum rotasi. Rotasi 90° searah jarum jam memindahkan sisi kiri ke atas, jadi setelah impor pixel `(10, 10)` harus merah dan pixel `(10, 890)` harus biru.
  - `foto hilang: tidak menulis apa pun`: spec dua foto, raw hanya satu → `{ written: [], missing: ['b'] }`, dan file tujuan foto pertama **tidak** dibuat.
  - `keluaran ≤ 250 KB`: raw 4000×3000 dengan noise (`create.noise: { type: 'gaussian', mean: 128, sigma: 40 }`) → file menu ≤ 250 * 1024 byte.
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm test -- photos`. Expected: FAIL (modul `scripts/photos.mjs` tidak ada).
- [ ] **Step 3: Implementasi `scripts/photos.mjs`.** Pipeline per foto: `sharp(raw).rotate().resize(w, h, { fit: 'cover', position: 'centre' }).jpeg({ quality: 82, mozjpeg: true })`. Jika hasilnya > 250 KB, turunkan kualitas bertahap (82 → 76 → 70) sampai ≤ 250 KB. Periksa semua file dulu, baru tulis.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm test -- photos`. Expected: 6 passed.
- [ ] **Step 5: Tulis test gambar situs** `tests/unit/images.test.ts`: untuk setiap `PHOTO_SPECS`, file `dest` ada, `metadata()` sama dengan `width×height`, dan ukuran ≤ 250 KB.
  Run: `npm test -- images`. Expected: **FAIL** untuk `about-1` dan `about-2` (placeholder saat ini 900×1100). Ini memang diharapkan dan baru lulus setelah Task 2.
  Tandai kedua kasus itu dengan `test.fails` **hanya untuk commit ini**, beri komentar `// lulus setelah Task 2 (foto Gemini)`, lalu pastikan `npm test` hijau.
- [ ] **Step 6: Tambah script CLI dan `.gitignore`.** Run: `npm run photos` (dengan `photos-raw/` kosong). Expected: pesan `Foto belum ada di photos-raw/:` diikuti 19 nama, exit code 1, dan `git status` tidak menunjukkan perubahan di `src/assets/`.
- [ ] **Step 7: Commit.** `git add -A && git commit -m "feat: photo import pipeline for Gemini images"`

---

### Task 2: Pasang foto Gemini

Task ini membutuhkan **foto dari pengguna**: 19 file hasil prompt di `docs/image-prompts.md`, diletakkan di `photos-raw/`. Jangan mulai sebelum `npm run photos` melaporkan tidak ada yang hilang.

**Files:**
- Modify: `src/assets/images/**` (hasil impor), `tests/unit/images.test.ts` (hapus `test.fails`), `CREDITS.md`, `README.md`, `docs/screenshots/*.webp`
- Rename: `scripts/generate-placeholders.mjs` → `scripts/generate-og-image.mjs` (hapus bagian placeholder, sisakan og-image), sesuaikan rujukan di README dan CREDITS

**Interfaces:**
- Consumes: `npm run photos`, `PHOTO_SPECS` (Task 1)

- [ ] **Step 1: Impor.** Run: `npm run photos`. Expected: 19 baris `✓`, `19 foto dipasang.`, exit 0.
- [ ] **Step 2: Hapus `test.fails`** di `images.test.ts`. Run: `npm test`. Expected: semua lulus, termasuk 19 kasus gambar.
- [ ] **Step 3: Cek visual** (desktop 1440 dan Pixel 7): hero, grid menu, kartu menu di HP (crop persegi 96px), dan Tentang. Expected: subjek tidak terpotong, tidak ada teks/logo/wajah, dan warna konsisten dengan palet. Jika ada foto yang gagal, buat ulang dengan tabel "Jika hasilnya kurang pas" di `docs/image-prompts.md`, lalu ulangi Step 1.
- [ ] **Step 4: Rename generator.** Script hanya membuat `public/og-image.jpg` dan tidak lagi menulis ke `src/assets/`. Run: `node scripts/generate-og-image.mjs && git status --short src/assets`. Expected: tidak ada perubahan di `src/assets`.
- [ ] **Step 5: Perbarui CREDITS dan README.** `CREDITS.md`: ganti bagian gambar dengan "Foto dibuat dengan AI (Google Gemini) dari prompt di `docs/image-prompts.md`; og-image dibuat oleh `scripts/generate-og-image.mjs`." README: hapus kalimat "Gambar saat ini adalah placeholder", ubah langkah 3 "Memakai untuk klien sungguhan" menjadi `photos-raw/` + `npm run photos`, dan perbarui tangkapan layar di `docs/screenshots/` (1200 px desktop, 540 px mobile, WebP q80).
- [ ] **Step 6: Verifikasi penuh.** Run: `npm test && npx playwright test && npm run build && npm run lhci`. Expected: semua test lulus dan semua assertion Lighthouse lulus. Catat LCP baru. Jika LCP > 2,5 dtk, perkecil `widths` hero, bukan ambang Lighthouse.
- [ ] **Step 7: Commit.** `git add -A && git commit -m "feat: realistic Gemini photos"`
