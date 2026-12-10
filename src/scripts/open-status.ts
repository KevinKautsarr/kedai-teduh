import { getOpenStatus, jakartaNow } from '../lib/hours';
import { site } from '../config/site';

/** Mengisi badge buka/tutup di klien, karena status saat build akan membeku. */
export function initOpenStatus(): void {
  const now = new Date();
  const { isOpen, label } = getOpenStatus(now, site.schedule);

  const text = document.querySelector('[data-open-status]');
  if (text) text.textContent = label;

  const dot = document.querySelector('[data-open-dot]');
  dot?.classList.toggle('bg-ok', isOpen);
  dot?.classList.toggle('bg-err', !isOpen);

  const { day } = jakartaNow(now);
  document.querySelector(`[data-day="${day}"]`)?.setAttribute('aria-current', 'date');
}
