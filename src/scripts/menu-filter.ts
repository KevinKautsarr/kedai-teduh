/** Filter kategori menu: menyembunyikan kartu lewat atribut `hidden`. */
export function initMenuFilter(): void {
  const chips = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const cards = document.querySelectorAll<HTMLElement>('[data-menu-item]');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      cards.forEach((card) => {
        card.hidden = filter !== 'semua' && card.dataset.category !== filter;
      });
    });
  });
}
