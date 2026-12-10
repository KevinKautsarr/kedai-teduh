import { formatRupiah } from '../../src/lib/format';

test('format ribuan', () => expect(formatRupiah(44000)).toBe('Rp 44.000'));
test('jutaan', () => expect(formatRupiah(1250000)).toBe('Rp 1.250.000'));
test('nol', () => expect(formatRupiah(0)).toBe('Rp 0'));
test('di bawah seribu', () => expect(formatRupiah(500)).toBe('Rp 500'));
