# Prompt Foto Gemini — Kedai Teduh

Prompt untuk membuat 19 foto realistis di **Google Gemini** (model gambar, mis. Gemini 2.5 Flash Image / "Nano Banana") yang mengikuti identitas visual Kedai Teduh: hangat, rindang, krem + hijau daun + terakota.

Prompt ditulis dalam bahasa Inggris, karena model gambar biasanya lebih akurat dengan bahasa Inggris. Penjelasan untuk Anda ditulis dalam bahasa Indonesia.

## Cara pakai

1. Buka Gemini, pilih mode pembuatan gambar.
2. **Kirim dulu "Gaya Dasar" di bawah** dengan kalimat: *"Use this as the style guide for every image I ask for in this chat. Reply OK."* Setelah itu kirim prompt foto satu per satu **di chat yang sama**, supaya meja, cahaya, dan warnanya konsisten.
3. Setiap prompt sudah menyebut rasio. Jika Gemini mengabaikannya, tambahkan *"Aspect ratio 4:3"* (atau 4:5) di akhir.
4. Unduh dengan resolusi tertinggi dan beri nama **persis** sesuai kolom *Nama file*. Simpan di folder `photos-raw/` di root proyek (folder ini tidak ikut ter-commit).
5. Jalankan `npm run photos` (dibuat oleh rencana [`2026-12-11-foto-gemini.md`](superpowers/plans/2026-12-11-foto-gemini.md)) untuk memotong, mengecilkan, dan memasang foto ke situs.

### Aturan penting

- **Subjek harus di tengah.** Di HP, foto menu dipotong menjadi **persegi** dan hero menjadi **4:3**. Jika subjek di pinggir, subjeknya akan terpotong.
- **Tanpa teks, logo, atau merek** di foto (termasuk di gelas dan kemasan).
- **Tanpa wajah orang.** Foto barista cukup tangan dan apron, supaya tidak terlihat seperti orang sungguhan yang bekerja di kafe fiktif.
- Gambar Gemini memiliki watermark SynthID tak terlihat. Kita juga mencantumkan "Foto dibuat dengan AI (Google Gemini)" di `CREDITS.md`. Ini jujur dan aman untuk portofolio.

---

## Gaya Dasar (kirim pertama kali)

```text
STYLE GUIDE — "Kedai Teduh", a small, calm neighborhood café in Bandung, Indonesia.
Photorealistic editorial food & café photography, shot on a full-frame camera with a 50mm lens at f/2.8, shallow depth of field, natural soft daylight from a window on the left, gentle dappled leaf shadows ("teduh" = shade under a tree) falling across the scene.
Color palette: warm cream (#F6EFE4), deep leaf green (#2F5D50), terracotta (#A8502E), muted mustard (#E9C46A), dark coffee brown (#2B211C). Warm, slightly muted, natural color grading — no oversaturation, no HDR look.
Props & surfaces: weathered teak wood table, cream linen napkin, handmade terracotta and cream glazed ceramics, a few green leaves (monstera or ketapang) at the edge of frame, rattan details.
Composition: single hero subject, perfectly centered, occupying about 55% of the frame, generous even margin on all sides, 45-degree camera angle unless stated, clean uncluttered background softly out of focus.
Strictly no text, no letters, no logos, no brand names, no watermarks, no people's faces, no plastic packaging.
Mood: honest, homemade, unhurried, inviting.
```

---

## 1. Hero (1 foto)

| Nama file | Rasio | Dipakai di |
|---|---|---|
| `hero.jpg` | 4:5 (potret) | Hero (desktop 4:5, HP dipotong 4:3) |

```text
Using the Kedai Teduh style guide: a steaming cup of hot coffee in a handmade cream ceramic cup with a terracotta rim on a saucer, resting on a weathered teak table on a café terrace. Soft morning light, wisps of steam visible against a darker background, dappled shade from a large ketapang tree overhead, blurred green plants and rattan chairs in the background. A few coffee beans and a small leaf on the table. The cup is centered with plenty of space above and below. Portrait orientation, aspect ratio 4:5.
```

## 2. Tentang (2 foto)

| Nama file | Rasio | Alt text di situs |
|---|---|---|
| `about-1.jpg` | 4:5 | Sudut duduk Kedai Teduh yang dikelilingi tanaman |
| `about-2.jpg` | 4:5 | Barista Kedai Teduh menyiapkan pesanan |

**about-1.jpg**
```text
Using the Kedai Teduh style guide: interior corner of a cozy small café terrace — a teak wood table with two rattan chairs, surrounded by lush potted plants (monstera, pothos, a small ketapang tree), cream walls, terracotta floor tiles, warm afternoon sunlight filtering through leaves creating dappled shadows. No people. Calm and inviting. Eye-level angle. Portrait orientation, aspect ratio 4:5.
```

**about-2.jpg**
```text
Using the Kedai Teduh style guide: close-up of a barista's hands in a deep green canvas apron pouring steamed milk into a cup of espresso to make latte art, at a wooden café counter. Only hands, forearms and apron are visible — face out of frame. Soft window light, warm tones, blurred espresso machine and plants in the background. No logos on any equipment. Portrait orientation, aspect ratio 4:5.
```

## 3. Menu (16 foto)

Semua **rasio 4:3 (lanskap)** dengan subjek di tengah. Nama file harus sama dengan `id` menu.

### Kopi

**`es-kopi-susu-teduh.jpg`** (Best Seller)
```text
Using the Kedai Teduh style guide: a tall clear glass of Indonesian iced palm sugar coffee (es kopi susu gula aren) — dark amber palm sugar syrup at the bottom, creamy milk in the middle, espresso slowly cascading on top creating beautiful layers, ice cubes, condensation droplets on the glass. A small terracotta dish of palm sugar shavings beside it. Centered, aspect ratio 4:3.
```

**`kopi-tubruk-gayo.jpg`**
```text
Using the Kedai Teduh style guide: traditional Indonesian kopi tubruk — thick black coffee with fine grounds settling, in a small white enamel cup with a thin terracotta rim on a matching saucer, a few lumps of raw cane sugar and scattered roasted Gayo arabica beans on the teak table. Centered, aspect ratio 4:3.
```

**`americano.jpg`**
```text
Using the Kedai Teduh style guide: a cup of americano with a thin golden crema in a matte cream ceramic cup on a terracotta saucer, a small cream jug of hot water beside it, soft steam rising. Centered, aspect ratio 4:3.
```

**`v60-manual-brew.jpg`**
```text
Using the Kedai Teduh style guide: pour-over coffee brewing — a ceramic V60 dripper with paper filter on a clear glass server, a thin stream of water from a matte black gooseneck kettle spout (kettle partially in frame), coffee bloom visible, amber coffee in the server. Centered, aspect ratio 4:3.
```

### Non-Kopi

**`matcha-latte.jpg`**
```text
Using the Kedai Teduh style guide: an iced matcha latte in a clear glass — vivid green matcha swirling into white milk with ice cubes, a small bamboo matcha whisk and a little ceramic bowl of matcha powder beside it. Centered, aspect ratio 4:3.
```

**`cokelat-rempah.jpg`**
```text
Using the Kedai Teduh style guide: a terracotta ceramic mug of hot spiced chocolate, rich and thick, topped with a light dusting of cinnamon, a cinnamon stick, a star anise and a few slices of fresh ginger on the table next to it, gentle steam. Centered, aspect ratio 4:3.
```

**`teh-sereh-madu.jpg`**
```text
Using the Kedai Teduh style guide: a clear glass cup of golden jasmine tea with a bruised fresh lemongrass stalk inside, a small glass teapot behind it, a wooden honey dipper resting on a little dish of dark forest honey. Centered, aspect ratio 4:3.
```

**`es-jeruk-kelapa.jpg`**
```text
Using the Kedai Teduh style guide: a tall glass of iced orange and young coconut water drink — pale orange, with strips of tender young coconut flesh, ice, and an orange slice on the rim, a halved fresh orange and a piece of green coconut beside it. Bright but warm. Centered, aspect ratio 4:3.
```

### Makanan

**`nasi-goreng-kampung.jpg`** (Best Seller)
```text
Using the Kedai Teduh style guide: Indonesian nasi goreng kampung (village-style shrimp-paste fried rice) on a handmade terracotta plate, topped with a sunny-side-up egg with crispy lacy edges, a few prawn crackers (kerupuk udang), sliced cucumber and tomato, a sprinkle of fried shallots and a red chili. Centered, aspect ratio 4:3.
```

**`roti-bakar-srikaya.jpg`**
```text
Using the Kedai Teduh style guide: thick-cut Indonesian roti bakar — toasted bread with golden buttery edges, sliced into fingers, generously spread with green pandan srikaya (kaya) jam, on a cream ceramic plate, a small bowl of extra srikaya on the side. Centered, aspect ratio 4:3.
```

**`croissant-cokelat.jpg`**
```text
Using the Kedai Teduh style guide: a flaky golden butter croissant torn open to reveal melted dark chocolate inside, crumbs on a cream ceramic plate, a few dark chocolate pieces beside it. Centered, aspect ratio 4:3.
```

**`mie-nyemek.jpg`**
```text
Using the Kedai Teduh style guide: a terracotta bowl of Javanese mie nyemek — saucy, slightly soupy stir-fried noodles in a sweet-spicy broth with cabbage, mustard greens, scrambled egg, sliced chili, topped with fried shallots and celery leaves, steam rising, a pair of wooden chopsticks resting on the bowl. Centered, aspect ratio 4:3.
```

### Camilan

**`pisang-goreng-madu.jpg`**
```text
Using the Kedai Teduh style guide: crispy Indonesian fried bananas (pisang goreng kepok), golden batter, cut and arranged on a banana leaf on a terracotta plate, drizzled with honey and topped with finely grated cheese. Centered, aspect ratio 4:3.
```

**`tahu-cabai-garam.jpg`**
```text
Using the Kedai Teduh style guide: crispy salt-and-chili fried tofu cubes, golden and crunchy, tossed with fried garlic, sliced red and green chilies and chopped spring onion, served in a cream ceramic bowl. Centered, aspect ratio 4:3.
```

**`kue-cubit-pandan.jpg`**
```text
Using the Kedai Teduh style guide: several small round green pandan kue cubit (Indonesian mini pancakes), half-cooked with soft molten tops and golden edges, arranged on a piece of banana leaf on a small rattan tray. Centered, aspect ratio 4:3.
```

**`singkong-keju.jpg`**
```text
Using the Kedai Teduh style guide: golden fried cassava (singkong goreng) pieces — cracked crispy exterior, fluffy interior visible — piled on a terracotta plate and topped with grated cheese, a small bowl of chili sauce beside it. Centered, aspect ratio 4:3.
```

---

## Jika hasilnya kurang pas

| Masalah | Tambahkan di akhir prompt |
|---|---|
| Terlalu jenuh/"plastik" | `More natural, film-like, subtle grain, muted colors.` |
| Ada teks atau logo | `Remove all text and logos completely.` |
| Subjek tidak di tengah | `Center the subject with equal empty space on all sides.` |
| Gaya antarfoto tidak konsisten | `Match the table, lighting and color grading of the previous images in this chat.` |
| Makanan terlihat tidak Indonesia | `Authentic Indonesian home-style presentation, not Western fusion.` |
