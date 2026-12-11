import type { WeeklySchedule } from '../lib/hours';

const weekday = { open: '08:00', close: '22:00' };
const weekend = { open: '07:00', close: '23:00' };

/** Data kafe. Ganti file ini (dan src/content/menu/) untuk klien sungguhan. */
export const site = {
  name: 'Kedai Teduh',
  tagline: 'Ruang teduh untuk kopi yang jujur.',
  description:
    'Kedai Teduh, kafe rindang di Bandung. Kopi susu, manual brew, dan camilan hangat. Lihat menu dan pesan langsung lewat WhatsApp.',
  // Diisi dari `site` di astro.config.mjs (lihat src/config/site-url.mjs).
  url: (import.meta.env.SITE ?? '').replace(/\/+$/, ''),
  whatsapp: '6281200000000',
  address: {
    street: 'Jl. Teduh Raya No. 12',
    city: 'Bandung',
    region: 'Jawa Barat',
    postalCode: '40115',
  },
  geo: { lat: -6.9147, lng: 107.6098 },
  instagram: 'kedaiteduh.fiktif',
  priceRange: 'Rp',
  schedule: [weekend, weekday, weekday, weekday, weekday, weekday, weekend] as WeeklySchedule,
} as const;
