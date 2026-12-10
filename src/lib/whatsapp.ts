import { subtotal, type ResolvedLine } from './cart';
import { formatRupiah } from './format';

export const NOTE_MAX = 200;

export type OrderDetails = { name: string; method: 'pickup' | 'delivery'; address?: string; note?: string };
export type OrderError = { field: 'cart' | 'name' | 'address' | 'note'; message: string };

export function validateOrder(lines: ResolvedLine[], d: OrderDetails): OrderError[] {
  const errors: OrderError[] = [];
  if (lines.length === 0) errors.push({ field: 'cart', message: 'Keranjang masih kosong.' });
  if (!d.name.trim()) errors.push({ field: 'name', message: 'Nama wajib diisi.' });
  if (d.method === 'delivery' && !d.address?.trim()) {
    errors.push({ field: 'address', message: 'Alamat wajib diisi untuk pengantaran.' });
  }
  if ((d.note ?? '').length > NOTE_MAX) {
    errors.push({ field: 'note', message: `Catatan maksimal ${NOTE_MAX} karakter.` });
  }
  return errors;
}

export function buildOrderMessage(lines: ResolvedLine[], d: OrderDetails): string {
  const items = lines.map((l, i) => `${i + 1}. ${l.name} x${l.qty} — ${formatRupiah(l.lineTotal)}`);
  const method = d.method === 'delivery' ? `Antar ke: ${d.address?.trim() ?? ''}` : 'Ambil di tempat';
  return [
    'Halo Kedai Teduh, saya mau pesan:',
    '',
    ...items,
    '',
    `Subtotal: ${formatRupiah(subtotal(lines))}`,
    `Nama: ${d.name.trim()}`,
    `Metode: ${method}`,
    `Catatan: ${d.note?.trim() || '-'}`,
  ].join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
