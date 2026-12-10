import { buildOrderMessage, buildWhatsAppUrl, validateOrder, type OrderDetails } from '../../src/lib/whatsapp';
import type { ResolvedLine } from '../../src/lib/cart';

const lines: ResolvedLine[] = [
  { id: 'a', name: 'Es Kopi Susu Teduh', price: 22000, qty: 2, lineTotal: 44000 },
  { id: 'b', name: 'Croissant Cokelat', price: 28000, qty: 1, lineTotal: 28000 },
];
const pickup: OrderDetails = { name: 'Rina', method: 'pickup' };

test('pesan pickup persis sesuai template', () => {
  expect(buildOrderMessage(lines, pickup)).toBe(
    [
      'Halo Kedai Teduh, saya mau pesan:',
      '',
      '1. Es Kopi Susu Teduh x2 — Rp 44.000',
      '2. Croissant Cokelat x1 — Rp 28.000',
      '',
      'Subtotal: Rp 72.000',
      'Nama: Rina',
      'Metode: Ambil di tempat',
      'Catatan: -',
    ].join('\n'),
  );
});

test('delivery dan trim', () => {
  const msg = buildOrderMessage(lines, {
    name: '  Rina  ',
    method: 'delivery',
    address: '  Jl. Melati No. 5 ',
    note: ' tanpa es ',
  });
  expect(msg).toContain('\nNama: Rina\n');
  expect(msg).toContain('\nMetode: Antar ke: Jl. Melati No. 5\n');
  expect(msg.endsWith('\nCatatan: tanpa es')).toBe(true);
});

test('karakter khusus tetap utuh di URL', () => {
  const d: OrderDetails = { name: 'Budi & Sari #2?', method: 'pickup', note: 'less sugar\nno ice 🧊' };
  const msg = buildOrderMessage(lines, d);
  const url = buildWhatsAppUrl('6281200000000', msg);
  expect(url.startsWith('https://wa.me/6281200000000?text=')).toBe(true);
  expect(new URL(url).searchParams.get('text')).toBe(msg);
  expect(url.split('?').length).toBe(2);
  expect(url).not.toContain('#');
});

describe('validateOrder', () => {
  test('valid', () => expect(validateOrder(lines, pickup)).toEqual([]));
  test('keranjang kosong', () =>
    expect(validateOrder([], pickup)).toEqual([{ field: 'cart', message: 'Keranjang masih kosong.' }]));
  test('nama kosong', () =>
    expect(validateOrder(lines, { ...pickup, name: '   ' })).toEqual([
      { field: 'name', message: 'Nama wajib diisi.' },
    ]));
  test('antar tanpa alamat', () =>
    expect(validateOrder(lines, { ...pickup, method: 'delivery', address: ' ' })).toEqual([
      { field: 'address', message: 'Alamat wajib diisi untuk pengantaran.' },
    ]));
  test('catatan 201 karakter', () =>
    expect(validateOrder(lines, { ...pickup, note: 'x'.repeat(201) })).toEqual([
      { field: 'note', message: 'Catatan maksimal 200 karakter.' },
    ]));
  test('catatan 200 karakter lolos', () => expect(validateOrder(lines, { ...pickup, note: 'x'.repeat(200) })).toEqual([]));
});
