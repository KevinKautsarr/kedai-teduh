# Kedai Teduh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Landing page satu halaman untuk kafe fiktif "Kedai Teduh", berisi katalog menu, keranjang, dan pemesanan via WhatsApp. Dibuat cepat, responsif, dan ramah SEO.

**Architecture:** Situs statis Astro. Data menu berupa content collection yang divalidasi zod. Logika bisnis (format harga, keranjang, pesan WA, jam buka) berupa fungsi TypeScript murni di `src/lib/` yang dites dengan Vitest. Komponen `.astro` merender HTML statis, lalu skrip TS kecil di sisi klien menghidupkan filter, keranjang, dan status buka.

**Tech Stack:** Astro 5, Tailwind CSS 4 (`@tailwindcss/vite`), TypeScript strict, Vitest, Playwright, `@lhci/cli`, `@astrojs/sitemap`, `@fontsource-variable/fraunces`, `@fontsource-variable/plus-jakarta-sans`, ikon Lucide (SVG inline).

**Spec:** `docs/superpowers/specs/2026-12-11-kedai-teduh-design.md` (fungsi) + `docs/superpowers/specs/2026-12-11-kedai-teduh-visual-design.md` (identitas visual & UX)

## Global Constraints

- Harga selalu integer rupiah dan ditampilkan sebagai `Rp 44.000` (titik pemisah ribuan, tanpa desimal).
- Jumlah per item: 1–20 (`MAX_QTY = 20`).
- Kunci localStorage: `kedai-teduh:cart:v1`.
- Nomor WA placeholder: `6281200000000`, hanya didefinisikan di `src/config/site.ts`.
- Catatan maksimal 200 karakter. Deskripsi menu maksimal 120 karakter.
- Footer wajib berisi: "Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio."
- Tanpa testimoni, backend, pembayaran, atau framework UI (React/Vue/Svelte).
- Zona waktu jam buka: `Asia/Jakarta`.
- Lighthouse mobile: Performance ≥ 0.95, Accessibility ≥ 0.95, Best Practices ≥ 0.95, SEO = 1.
- Semua teks UI berbahasa Indonesia, dengan suara ramah yang menyapa "kamu".
- Warna, radius, bayangan, dan font hanya diambil dari token `@theme` di `src/styles/global.css` (Task 2). Tidak ada hex mentah di komponen.
- Tombol aksi utama selalu `daun`. `bata` tidak dipakai untuk tombol.
- Target sentuh ≥ 44×44px. Fokus `:focus-visible` memakai outline 3px `daun`. Semua animasi dimatikan saat `prefers-reduced-motion: reduce`.
- Breakpoint grid menu: 1 kolom < 640px, 2 kolom ≥ 640, 3 kolom ≥ 1024, 4 kolom ≥ 1280.

## Review Focus

1. **localStorage rusak/diblokir** (JSON tidak valid, bentuk salah, mode privat yang melempar error): keranjang harus mulai kosong tanpa error. Dites di Task 5.
2. **Menu berubah setelah keranjang tersimpan** (item dihapus, harga naik, atau `available: false`): keranjang memakai harga terbaru dan membuang item yang tidak ada/habis. Dites di Task 5.
3. **Karakter khusus di nama/alamat/catatan** (`&`, `#`, `?`, baris baru, emoji): URL WA tetap utuh dan pesan terbaca persis seperti yang diketik. Dites di Task 6.
4. **Klik "Pesan" saat data belum lengkap** (keranjang kosong, nama kosong, Antar tanpa alamat): WA tidak terbuka dan pesan kesalahan tampil di samping field yang bermasalah. Dites di Task 7.
5. **JS mati atau layar 320px**: menu, harga, dan lokasi tetap terbaca dan tidak ada scroll horizontal. Dites di Task 8.

---

## File Structure

```
src/
  config/site.ts            # identitas kafe, nomor WA, alamat, jadwal
  content.config.ts         # skema koleksi menu (zod)
  content/menu/*.json       # 16 item menu
  styles/global.css         # token desain (@theme), font, gaya dasar
  lib/contrast.ts           # contrastRatio (dipakai test token)
  components/ui/{Button,Chip,Icon,Logo}.astro
  lib/format.ts             # formatRupiah
  lib/hours.ts              # getOpenStatus
  lib/cart.ts               # logika keranjang murni + persistensi
  lib/whatsapp.ts           # validasi pesanan, pesan, URL wa.me
  scripts/menu-filter.ts    # filter kategori (klien)
  scripts/cart-ui.ts        # drawer keranjang (klien)
  scripts/open-status.ts    # badge buka/tutup (klien)
  components/{Header,Hero,MenuSection,MenuCard,CartDrawer,About,Location,Faq,Footer,Seo}.astro
  layouts/Base.astro
  pages/index.astro
  assets/images/            # foto (CC0/Unsplash, simpan atribusi di CREDITS.md)
tests/unit/*.test.ts        # Vitest
tests/e2e/*.spec.ts         # Playwright
lighthouserc.json
```

---

### Task 1: Scaffold proyek + `formatRupiah`

**Files:**
- Create: proyek Astro di root, `src/lib/format.ts`, `tests/unit/format.test.ts`, `vitest.config.ts`, `.gitignore`
- Modify: `package.json` scripts: `dev`, `build`, `preview`, `test` (`vitest run`), `test:e2e` (`playwright test`), `lhci` (`lhci autorun`)

**Interfaces:**
- Produces: `formatRupiah(amount: number): string`

- [ ] **Step 1: Inisialisasi**

Run: `git init` lalu `npm create astro@latest . -- --template minimal --typescript strict --install --no-git`, `npx astro add tailwind --yes`, `npm i -D vitest @playwright/test`, `npx playwright install chromium`
Expected: `npm run build` sukses dan `dist/index.html` ada.

- [ ] **Step 2: Tulis test yang gagal**

```ts
// tests/unit/format.test.ts
import { formatRupiah } from '../../src/lib/format';
test('format ribuan', () => expect(formatRupiah(44000)).toBe('Rp 44.000'));
test('jutaan', () => expect(formatRupiah(1250000)).toBe('Rp 1.250.000'));
test('nol', () => expect(formatRupiah(0)).toBe('Rp 0'));
test('di bawah seribu', () => expect(formatRupiah(500)).toBe('Rp 500'));
```

- [ ] **Step 3: Jalankan, pastikan gagal.** Run: `npm test`. Expected: FAIL (module not found).

- [ ] **Step 4: Implementasi `formatRupiah` di `src/lib/format.ts`.** Sisipkan titik ribuan secara manual (regex `\B(?=(\d{3})+(?!\d))`), bukan `Intl`. Output `Intl` `id-ID` memakai NBSP dan bisa berbeda antar-runtime.

- [ ] **Step 5: Jalankan, pastikan lulus.** Run: `npm test`. Expected: 4 passed.

- [ ] **Step 6: Commit.** `git add -A && git commit -m "chore: scaffold astro + tailwind; feat: formatRupiah"`

---

### Task 2: Design system — token, font, komponen dasar

**Files:**
- Create: `src/styles/global.css`, `src/lib/contrast.ts`, `tests/unit/tokens.test.ts`, `src/layouts/Base.astro`, `src/components/ui/{Button,Chip,Icon,Logo}.astro`
- Modify: `src/pages/index.astro` (memakai `Base`)

**Interfaces:**
- Produces:
  - `contrastRatio(fg: string, bg: string): number`: rumus luminansi relatif WCAG 2.1 untuk hex `#RRGGBB`
  - Token `@theme` di `global.css` (nama wajib persis, karena Tailwind 4 menurunkannya menjadi kelas `bg-daun`, `text-muted`, `rounded-card`, dan seterusnya):
    - `--color-cream: #F6EFE4`, `--color-surface: #FFFBF5`, `--color-ink: #2B211C`, `--color-muted: #6B5B50`, `--color-daun: #2F5D50`, `--color-daun-50: #E3EDE8`, `--color-bata: #A8502E`, `--color-senja: #E9C46A`, `--color-line: #8A7B6E`, `--color-line-soft: #E6DACB`, `--color-ok: #2E7D4F`, `--color-err: #B3261E`
    - `--font-display: "Fraunces Variable", Georgia, serif`, `--font-sans: "Plus Jakarta Sans Variable", system-ui, sans-serif`
    - `--radius-card: 1.25rem`, `--radius-control: 0.75rem`, `--radius-pill: 999px`
    - `--shadow-card: 0 1px 2px rgb(43 33 28 / .06), 0 8px 24px rgb(43 33 28 / .06)`
    - `--ease-out-soft: cubic-bezier(.2,.8,.2,1)`
    - `--text-display: clamp(2.25rem, 1.5rem + 3.5vw, 4rem)`
  - Gaya dasar: `body` memakai `bg-cream text-ink font-sans leading-[1.6]`; `h1–h3` memakai `font-display` bobot 600 dengan `leading-[1.15]`; `:focus-visible { outline: 3px solid var(--color-daun); outline-offset: 2px }`; serta blok `@media (prefers-reduced-motion: reduce)` yang membuat semua `transition-duration`/`animation-duration` menjadi `0.01ms`.
  - `Base.astro` props `{ title: string; description: string }`, berisi slot `head` (untuk `Seo` di Task 9) dan slot default. Font diimpor dari Fontsource (subset latin).
  - `Button.astro` props `{ variant: 'primary' | 'outline' | 'ghost'; href?: string; size?: 'md' | 'lg' }`: merender `<a>` jika ada `href`, selain itu `<button>`. Tinggi minimal 44px, radius `pill`. `primary` = `bg-daun text-white`, `outline` = border `daun` dengan teks `daun`.
  - `Chip.astro` props `{ active?: boolean }`: merender `<button aria-pressed>`. Saat aktif memakai `bg-daun-50 text-daun`, saat tidak aktif memakai border `line-soft` dengan teks `ink`.
  - `Icon.astro` props `{ name: 'leaf' | 'cart' | 'plus' | 'minus' | 'x' | 'map-pin' | 'clock' | 'menu' | 'instagram' | 'whatsapp'; size?: number }`: SVG Lucide inline dengan stroke 1.75, `currentColor`, dan `aria-hidden="true"`
  - `Logo.astro`: ikon `leaf` + wordmark "Kedai Teduh" dalam `font-display`, dibungkus `<a href="/" aria-label="Kedai Teduh, ke beranda">`

- [ ] **Step 1: Tulis test yang gagal** di `tests/unit/tokens.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { contrastRatio } from '../../src/lib/contrast';
const css = readFileSync('src/styles/global.css', 'utf8');
const t = (n: string) => css.match(new RegExp(`--color-${n}:\\s*(#[0-9A-Fa-f]{6})`))![1];

test('rumus kontras', () => {
  expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
  expect(contrastRatio('#2B211C', '#F6EFE4')).toBeCloseTo(13.75, 1);
});
test.each([
  ['ink', 'cream'], ['muted', 'cream'], ['muted', 'surface'], ['daun', 'cream'],
  ['bata', 'cream'], ['daun', 'daun-50'], ['ink', 'senja'], ['ok', 'surface'], ['err', 'surface'],
])('teks %s di %s ≥ 4.5', (fg, bg) => expect(contrastRatio(t(fg), t(bg))).toBeGreaterThanOrEqual(4.5));
test('teks putih di daun & bata ≥ 4.5', () => {
  expect(contrastRatio('#FFFFFF', t('daun'))).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio('#FFFFFF', t('bata'))).toBeGreaterThanOrEqual(4.5);
});
test('border kontrol ≥ 3', () => expect(contrastRatio(t('line'), t('surface'))).toBeGreaterThanOrEqual(3));
```

- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm test -- tokens`. Expected: FAIL (file/modul tidak ada).
- [ ] **Step 3: Implementasi `contrastRatio` dan `global.css`** dengan nilai token di atas. Pasang dependensi: `npm i @fontsource-variable/fraunces @fontsource-variable/plus-jakarta-sans`.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm test`. Expected: semua lulus.
- [ ] **Step 5: Implementasi `Base.astro` dan komponen `ui/`.** Sementara pasang contoh Button, Chip, dan Logo di `index.astro`. Run: `npm run build`. Expected: build sukses, dan `dist/` berisi file font `.woff2` dengan nama memuat `fraunces` dan `plus-jakarta-sans`.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "feat: design tokens, fonts, and base ui components"`

---

### Task 3: Konfigurasi situs + status jam buka

**Files:**
- Create: `src/config/site.ts`, `src/lib/hours.ts`, `tests/unit/hours.test.ts`

**Interfaces:**
- Produces:
  - `type DaySchedule = { open: string; close: string } | null` (format `"HH:MM"`, `close` > `open`, tidak melewati tengah malam)
  - `type WeeklySchedule = [DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule]` (indeks 0 = Minggu)
  - `getOpenStatus(now: Date, schedule: WeeklySchedule): { isOpen: boolean; label: string }`
  - `site` dari `src/config/site.ts`: `{ name: 'Kedai Teduh'; tagline: string; url: 'https://kedai-teduh.netlify.app'; whatsapp: '6281200000000'; address: { street, city, region, postalCode }; geo: { lat, lng }; instagram: string; schedule: WeeklySchedule; priceRange: 'Rp' }`
- Jadwal: Senin–Jumat `08:00–22:00`, Sabtu & Minggu `07:00–23:00`.

- [ ] **Step 1: Tulis test yang gagal.** Gunakan `new Date('…+07:00')`. Hasil harus sama di zona waktu mesin mana pun.

```ts
const S = site.schedule;
test('buka hari kerja', () => expect(getOpenStatus(new Date('2026-12-14T10:00:00+07:00'), S))
  .toEqual({ isOpen: true, label: 'Buka · tutup pukul 22.00' }));
test('belum buka pagi ini', () => expect(getOpenStatus(new Date('2026-12-14T06:30:00+07:00'), S))
  .toEqual({ isOpen: false, label: 'Tutup · buka pukul 08.00' }));
test('sudah tutup, buka besok', () => expect(getOpenStatus(new Date('2026-12-18T22:00:00+07:00'), S))
  .toEqual({ isOpen: false, label: 'Tutup · buka Sabtu pukul 07.00' }));
test('jam tutup eksklusif, jam buka inklusif', () =>
  expect(getOpenStatus(new Date('2026-12-14T08:00:00+07:00'), S).isOpen).toBe(true));
test('hari libur (null) dilewati', () => {
  const s = [...S] as WeeklySchedule; s[1] = null; // Senin libur
  expect(getOpenStatus(new Date('2026-12-13T23:30:00+07:00'), s).label).toBe('Tutup · buka Selasa pukul 08.00');
});
```

- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm test -- hours`. Expected: FAIL.
- [ ] **Step 3: Implementasi `getOpenStatus`.** Ambil hari dan jam di `Asia/Jakarta` via `Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts`. Nama hari: `['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu']`. Jam ditulis dengan titik (`22.00`). Cari hari buka berikutnya maksimal 7 hari ke depan. Jika semua `null`, kembalikan `{ isOpen: false, label: 'Tutup' }`.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm test`. Expected: semua lulus.
- [ ] **Step 5: Commit.** `git commit -am "feat: site config and opening-hours status"` (tambahkan file baru dengan `git add` dulu)

---

### Task 4: Koleksi menu + section Menu dengan filter kategori

**Files:**
- Create: `src/content.config.ts`, `src/content/menu/*.json` (16 file), `src/components/MenuSection.astro`, `src/components/MenuCard.astro`, `src/scripts/menu-filter.ts`, `src/assets/images/menu/*`, `CREDITS.md`, `playwright.config.ts`, `tests/e2e/menu.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `formatRupiah`, `Base`, `Chip`, `Button`, `Icon` (Task 2)
- Produces:
  - `type Category = 'kopi' | 'non-kopi' | 'makanan' | 'camilan'`. Label tampilan: Kopi, Non-Kopi, Makanan, Camilan.
  - Skema koleksi `menu`: `{ id: string (slug), name: string, category: Category, price: z.number().int().positive(), description: z.string().max(120), image: image(), tags: z.array(z.string()).default([]), available: z.boolean().default(true) }`
  - Markup kartu (dipakai Task 7 dan e2e): `<article data-menu-item data-id={id} data-category={category}>`, tombol `<button data-add-to-cart data-id={id}>Tambah</button>` (diberi `disabled` dan label "Habis" jika `available` false)
  - Di dalam kartu, wadah `<div data-qty-stepper data-id={id} hidden>` berisi `<button data-qty-dec aria-label="Kurangi">`, `<output data-qty>`, dan `<button data-qty-inc aria-label="Tambah satu">`. Task 7 menukar tombol "Tambah" dengan stepper ini.
  - Tombol filter: `Chip` dengan `data-filter="semua|kopi|non-kopi|makanan|camilan"`, di dalam baris `[data-filter-bar]` yang sticky (`top` = tinggi header) dan bisa di-scroll horizontal di mobile.
  - Tata letak kartu sesuai spesifikasi visual: grid 1/2/3/4 kolom (lihat Global Constraints). Di < 640px kartu horizontal dengan foto 96px, di ukuran lain foto 4:3 di atas. Nama memakai `font-display`. Deskripsi `text-muted` dibatasi 2 baris (`line-clamp-2`). Harga `tabular-nums`. Tag "Best Seller" berupa pil `bg-bata text-white`. Item habis: foto `grayscale`. Kartu memakai `rounded-card shadow-card bg-surface` dan naik 2px saat hover.
- `playwright.config.ts`: `webServer: { command: 'npm run build && npm run preview', port: 4321 }`, project `chromium` dan `mobile` (`devices['Pixel 7']`).

- [ ] **Step 1: Tulis e2e yang gagal** di `tests/e2e/menu.spec.ts`:
  - `menampilkan 16 item`: `expect(page.locator('[data-menu-item]')).toHaveCount(16)`
  - `filter kopi`: klik `[data-filter=kopi]`, lalu semua item yang terlihat punya `data-category="kopi"`, dan tombol itu `aria-pressed="true"`
  - `item habis tidak bisa ditambah`: minimal satu `[data-add-to-cart][disabled]` dengan teks "Habis"
  - `harga terformat`: kartu "Es Kopi Susu Teduh" berisi `Rp 22.000`
  - `grid responsif`: di viewport 1280, dua kartu pertama berada pada `boundingBox().y` yang sama dan kartu ke-5 berada di baris kedua (4 kolom). Di 375, `x` setiap kartu sama (1 kolom).
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm run test:e2e -- menu`. Expected: FAIL.
- [ ] **Step 3: Isi 16 item menu** (4 per kategori), termasuk `es-kopi-susu-teduh` (harga 22000, tags `["Best Seller"]`) dan satu item `available: false`. Gunakan foto bebas lisensi dan catat sumbernya di `CREDITS.md`.
- [ ] **Step 4: Implementasi komponen dan filter.** Tanpa JS, semua item tetap tampil. Filter cukup mengatur atribut `hidden` pada kartu. Gunakan `<Image>` dari `astro:assets` dengan `widths={[320, 640]}`, `sizes`, dan `loading="lazy"`.
- [ ] **Step 5: Jalankan, pastikan lulus.** Run: `npm run test:e2e -- menu`. Expected: PASS di kedua project.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "feat: menu collection and filterable menu section"`

---

### Task 5: Logika keranjang

**Files:**
- Create: `src/lib/cart.ts`, `tests/unit/cart.test.ts`

**Interfaces:**
- Produces:
  - `const CART_KEY = 'kedai-teduh:cart:v1'`, `const MAX_QTY = 20`
  - `type CartLine = { id: string; qty: number }`, `type Cart = CartLine[]`
  - `type MenuRef = { id: string; name: string; price: number; available: boolean }`
  - `type ResolvedLine = { id: string; name: string; price: number; qty: number; lineTotal: number }`
  - `addItem(cart: Cart, id: string): Cart`: qty +1, dibatasi `MAX_QTY`
  - `setQty(cart: Cart, id: string, qty: number): Cart`: dibulatkan ke bawah. Jika ≤ 0 atau `NaN`, item dihapus. Jika > 20, dibatasi 20.
  - `removeItem(cart: Cart, id: string): Cart`
  - `cartCount(cart: Cart): number`
  - `resolveCart(cart: Cart, menu: MenuRef[]): ResolvedLine[]`: urutan mengikuti keranjang. Item yang tidak ada/habis dibuang. Harga diambil dari `menu` (yang terbaru).
  - `subtotal(lines: ResolvedLine[]): number`
  - `loadCart(storage: Pick<Storage, 'getItem'> | null): Cart`
  - `saveCart(storage: Pick<Storage, 'setItem'> | null, cart: Cart): void`
- Semua fungsi murni (tidak mengubah argumen).

- [ ] **Step 1: Tulis test yang gagal:**
  - `addItem` menambah baris baru `{id,qty:1}`, menaikkan qty yang sudah ada, dan berhenti di 20
  - `setQty(c,'a',0)` dan `setQty(c,'a',-3)` menghapus. `setQty(c,'a',2.7)` menghasilkan qty 2. `setQty(c,'a',99)` menghasilkan 20.
  - `addItem` tidak mengubah array input (`expect(original).toEqual(snapshotSebelum)`)
  - `resolveCart` membuang id yang tidak dikenal dan item `available:false`, serta memakai harga menu terbaru: keranjang `[{id:'a',qty:2}]` dengan menu harga 25000 menghasilkan `lineTotal` 50000
  - `subtotal` dari dua baris (2×22000, 1×28000) = 72000
  - `loadCart` mengembalikan `[]` untuk: `null` storage, `getItem` yang melempar error, string `'{bukan json'`, `'{"a":1}'` (bukan array), dan `'[{"id":5,"qty":"x"}]'` (bentuk salah). Baris valid tetap dipertahankan, dan qty di luar 1–20 dinormalisasi lewat aturan `setQty`.
  - `saveCart` tidak melempar error ketika `setItem` melempar `QuotaExceededError`
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm test -- cart`. Expected: FAIL.
- [ ] **Step 3: Implementasi di `src/lib/cart.ts`.**
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm test`. Expected: semua lulus.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: pure cart logic with safe persistence"`

---

### Task 6: Pesan & URL WhatsApp

**Files:**
- Create: `src/lib/whatsapp.ts`, `tests/unit/whatsapp.test.ts`

**Interfaces:**
- Consumes: `ResolvedLine`, `subtotal` (Task 5), `formatRupiah` (Task 1)
- Produces:
  - `type OrderDetails = { name: string; method: 'pickup' | 'delivery'; address?: string; note?: string }`
  - `type OrderError = { field: 'cart' | 'name' | 'address' | 'note'; message: string }`
  - `validateOrder(lines: ResolvedLine[], d: OrderDetails): OrderError[]`. Pesan kesalahan:
    - cart: `Keranjang masih kosong.`
    - name (kosong setelah trim): `Nama wajib diisi.`
    - address (delivery dan alamat kosong setelah trim): `Alamat wajib diisi untuk pengantaran.`
    - note (> 200 karakter): `Catatan maksimal 200 karakter.`
  - `buildOrderMessage(lines: ResolvedLine[], d: OrderDetails): string`
  - `buildWhatsAppUrl(phone: string, message: string): string`, yaitu `https://wa.me/${phone}?text=${encodeURIComponent(message)}`

- [ ] **Step 1: Tulis test yang gagal:**
  - `buildOrderMessage` untuk 2×"Es Kopi Susu Teduh" @22000 + 1×"Croissant Cokelat" @28000, pickup, nama "Rina", tanpa catatan, menghasilkan **persis** teks berikut:

```
Halo Kedai Teduh, saya mau pesan:

1. Es Kopi Susu Teduh x2 — Rp 44.000
2. Croissant Cokelat x1 — Rp 28.000

Subtotal: Rp 72.000
Nama: Rina
Metode: Ambil di tempat
Catatan: -
```
  - Delivery menghasilkan baris `Metode: Antar ke: Jl. Melati No. 5`. Nama dan alamat di-trim.
  - Karakter khusus: nama `"Budi & Sari #2?"`, catatan `"less sugar\nno ice 🧊"`. Hasilnya: `new URL(url).searchParams.get('text') === buildOrderMessage(...)`, dan `url` hanya memiliki satu `?` serta tidak memuat `#` mentah.
  - `validateOrder`: keranjang kosong, nama `"   "`, delivery tanpa alamat, dan catatan 201 karakter masing-masing menghasilkan error dengan field dan pesan di atas. Catatan 200 karakter lolos.
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm test -- whatsapp`. Expected: FAIL.
- [ ] **Step 3: Implementasi di `src/lib/whatsapp.ts`.** Template mengikuti spesifikasi. Pisahkan baris dengan `\n`.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm test`. Expected: semua lulus.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: whatsapp order message and validation"`

---

### Task 7: Drawer keranjang (UI)

**Files:**
- Create: `src/components/CartDrawer.astro`, `src/scripts/cart-ui.ts`, `tests/e2e/order.spec.ts`
- Modify: `src/pages/index.astro`, `src/components/MenuSection.astro` (menyisipkan data menu sebagai `<script type="application/json" id="menu-data">` berisi `MenuRef[]`)

**Interfaces:**
- Consumes: semua fungsi dari Task 5 dan 6, `site.whatsapp`, markup `[data-add-to-cart]` dan `[data-qty-stepper]` dari Task 4, `Button`/`Icon` dari Task 2
- Produces (dipakai Header di Task 8 dan e2e):
  - Tombol pembuka `<button data-cart-open aria-controls="cart-drawer" aria-expanded>` berisi `<span data-cart-count>`
  - Drawer `<dialog id="cart-drawer">` (memakai `showModal()` agar focus trap dan Esc bawaan berfungsi)
  - Field: `name="customer-name"`, radio `name="method"` (`pickup`/`delivery`), `name="address"` (tampil hanya untuk delivery), `name="note"` (`maxlength=200` + penghitung karakter)
  - Setiap error dirender di `<p data-error-for="<field>" role="alert">`
  - Tombol kirim `<button data-order-submit>Pesan via WhatsApp</button>`
  - Stepper di kartu: jika qty item > 0, `[data-add-to-cart]` disembunyikan dan `[data-qty-stepper]` ditampilkan dengan `[data-qty]` = qty. Jika "−" ditekan saat qty 1, item dihapus dan tombol "Tambah" kembali.
  - Bar keranjang mobile `<div data-cart-bar>`: hanya tampil di < 768px saat `cartCount > 0`. Teks `"<n> item · <subtotal>"` dan tombol "Lihat Keranjang" (`data-cart-open`). Posisi `fixed bottom-0` dengan padding `env(safe-area-inset-bottom)`.
  - Tampilan drawer: < 768px berupa bottom sheet (`max-h-[90vh]`, sudut atas `rounded-card`), ≥ 768px berupa panel kanan selebar 420px. Metode pemesanan berupa segmented control (dua radio bergaya pil). Penghitung catatan `<span data-note-count>0/200</span>`. Tombol kirim sticky di dasar panel. Saat keranjang kosong: `[data-cart-empty]` berisi teks "Keranjangmu masih kosong." dan tombol "Lihat Menu" (`href="#menu"`, menutup drawer).
  - Badge `[data-cart-count]` memakai `bg-senja text-ink` dan mendapat kelas `animate-bump` (scale 1→1.2→1, 200ms) setiap kali jumlah berubah.
  - `cart-ui.ts` mengekspor `initCart(): void`. Fungsi ini membaca `#menu-data` dan mengikat event. Setiap perubahan memanggil `saveCart` lalu merender ulang.

- [ ] **Step 1: Tulis e2e yang gagal** di `tests/e2e/order.spec.ts`. Stub `window.open` via `page.addInitScript` agar URL yang dibuka tercatat di `window.__opened`:
  - `alur lengkap`: tambah Es Kopi Susu Teduh dua kali dan Croissant Cokelat sekali. Badge menunjukkan `3`. Buka drawer, subtotal `Rp 72.000`. Isi nama "Rina", lalu kirim. `__opened[0]` diawali `https://wa.me/6281200000000?text=` dan teks hasil decode memuat `Subtotal: Rp 72.000`.
  - `validasi`: kirim dengan keranjang kosong menampilkan `Keranjang masih kosong.` dan `__opened` tetap kosong. Pilih Antar tanpa alamat menampilkan `Alamat wajib diisi untuk pengantaran.`
  - `persisten`: tambah item, reload, badge tetap `1`
  - `localStorage rusak`: `addInitScript` mengisi kunci dengan `'{bukan json'`. Halaman tetap dimuat, badge `0`, dan tidak ada error di console.
  - `aksesibilitas`: Esc menutup drawer dan fokus kembali ke `[data-cart-open]`
  - `stepper di kartu`: klik "Tambah" pada Es Kopi Susu Teduh menyembunyikan tombol itu dan menampilkan stepper dengan `[data-qty]` = `1`. Klik `+` → `2`. Klik `−` dua kali → stepper hilang dan "Tambah" kembali terlihat.
  - `bar mobile`: viewport 375 dengan keranjang kosong membuat `[data-cart-bar]` tersembunyi. Setelah tambah 1 item, bar terlihat berisi `1 item · Rp 22.000`. Di viewport 1280 bar tetap tersembunyi.
  - `keranjang kosong`: buka drawer tanpa item, `[data-cart-empty]` memuat "Keranjangmu masih kosong."
  - `penghitung catatan`: ketik 5 karakter di `note` membuat `[data-note-count]` = `5/200`
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm run test:e2e -- order`. Expected: FAIL.
- [ ] **Step 3: Implementasi `CartDrawer.astro` dan `initCart`.** Buka WA dengan `window.open(url, '_blank', 'noopener')`. Jangan kosongkan keranjang setelah dikirim.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm run test:e2e`. Expected: PASS.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: cart drawer with whatsapp checkout"`

---

### Task 8: Header, Hero, Tentang, Lokasi, FAQ, Footer + responsif

**Files:**
- Create: `src/components/{Header,Hero,About,Location,Faq,Footer}.astro`, `src/scripts/open-status.ts`, `tests/e2e/layout.spec.ts`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Consumes: `site`, `getOpenStatus`, tombol `[data-cart-open]` (Task 7), `Base`/`Button`/`Icon`/`Logo` (Task 2)
- Tampilan sesuai `kedai-teduh-visual-design.md`, "Pola UX per bagian":
  - Header sticky, transparan di atas hero. Setelah `scrollY > 8`, header mendapat `data-scrolled` dengan latar `cream` dan border bawah `line-soft`.
  - Hero dua kolom ≥ 1024px (teks kiri, foto 4:5 kanan dengan `rounded-[2.5rem]`), satu kolom di mobile dengan foto di atas. Judul `text-display`: "Ruang teduh untuk kopi yang jujur." Pil status (titik `bg-ok`/`bg-err` + label) di atas judul. CTA `Button primary` "Lihat Menu" (`#menu`) dan `Button outline` "Lokasi" (`#lokasi`).
  - Lokasi: tabel jam buka dengan baris hari ini ditebalkan (`aria-current="date"`, diatur oleh `open-status.ts`).
  - FAQ: ikon `plus` yang berputar 45° saat `<details open>`.
  - Footer: `bg-daun text-cream`.
  - Jarak section `py-14 md:py-20`, kontainer `max-w-[1200px] px-5 md:px-8`.
- Produces: section dengan `id="menu"`, `id="tentang"`, `id="lokasi"`, `id="faq"`. Badge `<span data-open-status>` di Hero diisi oleh `open-status.ts` di klien. Status jangan dihitung saat build, karena hasilnya akan membeku sesuai waktu build.
- Peta: tombol "Tampilkan peta" menyisipkan `<iframe loading="lazy" title="Peta lokasi Kedai Teduh">` saat diklik. Tanpa JS, tampilkan tautan ke Google Maps.

- [ ] **Step 1: Tulis e2e yang gagal:**
  - `tanpa JS`: `test.use({ javaScriptEnabled: false })`. 16 `[data-menu-item]` terlihat, `#lokasi` memuat alamat, dan tautan Google Maps ada.
  - `320px tanpa scroll horizontal`: viewport 320×640, lalu `document.documentElement.scrollWidth <= 320`
  - `navigasi mobile`: viewport 375. Hamburger membuka nav, dan klik "Lokasi" menggulir ke `#lokasi`.
  - `status buka`: `page.clock.setFixedTime(new Date('2026-12-14T10:00:00+07:00'))` membuat `[data-open-status]` bertuliskan `Buka · tutup pukul 22.00`
  - `disclaimer`: footer memuat "Kedai Teduh adalah bisnis fiktif untuk keperluan portofolio."
  - `header saat scroll`: `header` tidak memiliki `data-scrolled` di posisi atas, lalu memilikinya setelah `window.scrollTo(0, 400)`.
  - `target sentuh`: di viewport 375, setiap `a, button` yang terlihat di dalam `header`, `[data-filter-bar]`, dan `#cart-drawer` memiliki `boundingBox` tinggi ≥ 44.
  - `reduced motion`: `page.emulateMedia({ reducedMotion: 'reduce' })` membuat `getComputedStyle` pada `[data-menu-item]` mengembalikan `transitionDuration` ≤ `0.01ms`.
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm run test:e2e -- layout`. Expected: FAIL.
- [ ] **Step 3: Implementasi komponen.** Pakai hanya token dan komponen dari Task 2. Gambar hero: `loading="eager"` + `fetchpriority="high"`.
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm run test:e2e`. Expected: semua spec PASS.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "feat: landing sections, responsive layout, open status"`

---

### Task 9: SEO, sitemap, dan anggaran Lighthouse

**Files:**
- Create: `src/components/Seo.astro`, `public/robots.txt`, `public/og-image.jpg` (1200×630), `lighthouserc.json`, `tests/e2e/seo.spec.ts`, `README.md`
- Modify: `astro.config.mjs` (`site: 'https://kedai-teduh.netlify.app'`, integrasi `@astrojs/sitemap`), `src/layouts/Base.astro`

**Interfaces:**
- Consumes: `site`, `site.schedule`
- Produces: `<Seo title description />` di `<head>`

- [ ] **Step 1: Tulis e2e yang gagal** di `tests/e2e/seo.spec.ts`:
  - Ada satu `<h1>`, `<title>` memuat "Kedai Teduh", meta description panjangnya 120–160 karakter, `link[rel=canonical]`, `og:title`, `og:image`, `twitter:card="summary_large_image"`
  - JSON-LD dapat di-parse dengan `@type: "CafeOrCoffeeShop"`, `telephone: "+6281200000000"`, `priceRange`, `hasMenu` berakhiran `#menu`, `address.addressLocality`, dan 7 hari tercakup di `openingHoursSpecification`
  - `GET /sitemap-index.xml` dan `GET /robots.txt` merespons 200, dan robots memuat `Sitemap:`
  - Setiap `<img>` memiliki `alt` serta `width` dan `height`
- [ ] **Step 2: Jalankan, pastikan gagal.** Run: `npm run test:e2e -- seo`. Expected: FAIL.
- [ ] **Step 3: Implementasi `Seo.astro`, sitemap, dan robots.** JSON-LD dibangun dari `site` (tanpa duplikasi data).
- [ ] **Step 4: Jalankan, pastikan lulus.** Run: `npm run test:e2e`. Expected: PASS.
- [ ] **Step 5: Konfigurasi Lighthouse CI.** Isi `lighthouserc.json`: `collect.staticDistDir: "./dist"`, `numberOfRuns: 3`, preset mobile default, dan `assert.assertions` sesuai Global Constraints (`categories:performance` minScore 0.95, `accessibility` 0.95, `best-practices` 0.95, `seo` 1).
  Run: `npm run build && npm run lhci`. Expected: semua assertion lulus. Jika ada yang gagal, perbaiki penyebabnya (ukuran gambar, CLS, kontras) dan jangan turunkan ambang.
- [ ] **Step 6: Tulis README** untuk studi kasus portofolio: masalah, solusi, tangkapan layar desktop dan mobile, skor Lighthouse, keputusan teknis (Astro statis, logika murni yang dites, WA tanpa backend), dan cara mengganti data untuk klien nyata (`src/config/site.ts`, `src/content/menu/`).
- [ ] **Step 7: Commit.** `git add -A && git commit -m "feat: seo, sitemap, lighthouse budget, readme"`
