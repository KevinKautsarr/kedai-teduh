import { getOpenStatus, type WeeklySchedule } from '../../src/lib/hours';
import { site } from '../../src/config/site';

const S = site.schedule;

test('buka hari kerja', () =>
  expect(getOpenStatus(new Date('2026-12-14T10:00:00+07:00'), S)).toEqual({
    isOpen: true,
    label: 'Buka · tutup pukul 22.00',
  }));

test('belum buka pagi ini', () =>
  expect(getOpenStatus(new Date('2026-12-14T06:30:00+07:00'), S)).toEqual({
    isOpen: false,
    label: 'Tutup · buka pukul 08.00',
  }));

test('sudah tutup, buka besok', () =>
  expect(getOpenStatus(new Date('2026-12-18T22:00:00+07:00'), S)).toEqual({
    isOpen: false,
    label: 'Tutup · buka Sabtu pukul 07.00',
  }));

test('jam buka inklusif', () =>
  expect(getOpenStatus(new Date('2026-12-14T08:00:00+07:00'), S).isOpen).toBe(true));

test('hari libur (null) dilewati', () => {
  const s = [...S] as WeeklySchedule;
  s[1] = null; // Senin libur
  expect(getOpenStatus(new Date('2026-12-13T23:30:00+07:00'), s).label).toBe(
    'Tutup · buka Selasa pukul 08.00',
  );
});

test('semua hari libur', () =>
  expect(
    getOpenStatus(new Date('2026-12-14T10:00:00+07:00'), [null, null, null, null, null, null, null]),
  ).toEqual({ isOpen: false, label: 'Tutup' }));
