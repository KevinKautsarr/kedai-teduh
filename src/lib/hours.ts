/** Jam buka satu hari dalam format "HH:MM". `null` berarti libur. */
export type DaySchedule = { open: string; close: string } | null;

/** Jadwal mingguan, indeks 0 = Minggu. */
export type WeeklySchedule = [
  DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule, DaySchedule,
];

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;

const WEEKDAY_INDEX: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const toLabel = (hhmm: string) => hhmm.replace(':', '.');

/** Hari (0 = Minggu) dan menit sejak tengah malam di Asia/Jakarta. */
export function jakartaNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { day: WEEKDAY_INDEX[get('weekday')], minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function getOpenStatus(now: Date, schedule: WeeklySchedule): { isOpen: boolean; label: string } {
  const { day, minutes } = jakartaNow(now);
  const today = schedule[day];

  if (today) {
    if (minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
      return { isOpen: true, label: `Buka · tutup pukul ${toLabel(today.close)}` };
    }
    if (minutes < toMinutes(today.open)) {
      return { isOpen: false, label: `Tutup · buka pukul ${toLabel(today.open)}` };
    }
  }

  for (let offset = 1; offset <= 7; offset++) {
    const next = (day + offset) % 7;
    const s = schedule[next];
    if (s) return { isOpen: false, label: `Tutup · buka ${DAY_NAMES[next]} pukul ${toLabel(s.open)}` };
  }
  return { isOpen: false, label: 'Tutup' };
}
