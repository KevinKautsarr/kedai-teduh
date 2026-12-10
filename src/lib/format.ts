/** Format integer rupiah sebagai "Rp 44.000" (titik ribuan, tanpa desimal). */
export function formatRupiah(amount: number): string {
  const digits = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp ${digits}`;
}
