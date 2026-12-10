import {
  addItem, setQty, removeItem, cartCount, resolveCart, subtotal, loadCart, saveCart,
  type Cart, type MenuRef,
} from '../lib/cart';
import { buildOrderMessage, buildWhatsAppUrl, validateOrder, NOTE_MAX, type OrderDetails } from '../lib/whatsapp';
import { formatRupiah } from '../lib/format';
import { site } from '../config/site';

function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [
  ...root.querySelectorAll<T>(sel),
];

export function initCart(): void {
  const dataEl = $('#menu-data');
  const menu: MenuRef[] = dataEl ? JSON.parse(dataEl.textContent || '[]') : [];
  const storage = safeStorage();
  const dialog = $<HTMLDialogElement>('#cart-drawer');
  const form = $<HTMLFormElement>('[data-order-form]');
  const template = $<HTMLTemplateElement>('#cart-line-template');
  if (!dialog || !form || !template) return;

  // Pangkas item yang sudah tidak ada atau habis.
  let cart: Cart = resolveCart(loadCart(storage), menu).map(({ id, qty }) => ({ id, qty }));
  let lastCount = -1;

  const update = (next: Cart) => {
    cart = next;
    saveCart(storage, cart);
    render();
  };

  function render() {
    const lines = resolveCart(cart, menu);
    const count = cartCount(cart);
    const total = formatRupiah(subtotal(lines));

    // Badge
    $$('[data-cart-count]').forEach((badge) => {
      badge.textContent = String(count);
      if (lastCount !== -1 && count !== lastCount) {
        badge.classList.remove('animate-bump');
        void badge.offsetWidth;
        badge.classList.add('animate-bump');
      }
    });
    lastCount = count;

    // Stepper di kartu
    $$('[data-menu-item]').forEach((card) => {
      const id = card.dataset.id!;
      const qty = cart.find((l) => l.id === id)?.qty ?? 0;
      const add = $<HTMLButtonElement>('[data-add-to-cart]', card);
      const stepper = $('[data-qty-stepper]', card);
      if (!add || !stepper || add.disabled) return;
      add.hidden = qty > 0;
      stepper.hidden = qty === 0;
      $('[data-qty]', stepper)!.textContent = String(qty);
    });

    // Bar mobile
    const bar = $('[data-cart-bar]');
    if (bar) {
      bar.hidden = count === 0;
      $('[data-cart-bar-label]', bar)!.textContent = `${count} item · ${total}`;
    }

    // Isi drawer
    const empty = lines.length === 0;
    $('[data-cart-empty]', dialog!)!.hidden = !empty;
    $('[data-cart-filled]', dialog!)!.hidden = empty;
    $('[data-cart-footer]', dialog!)!.hidden = empty;
    $('[data-cart-subtotal]', dialog!)!.textContent = total;

    $('[data-cart-lines]', dialog!)!.replaceChildren(
      ...lines.map((line) => {
        const li = template!.content.firstElementChild!.cloneNode(true) as HTMLElement;
        li.dataset.id = line.id;
        $('[data-line-name]', li)!.textContent = line.name;
        $('[data-line-total]', li)!.textContent =
          `${formatRupiah(line.price)} × ${line.qty} = ${formatRupiah(line.lineTotal)}`;
        $('[data-line-qty]', li)!.textContent = String(line.qty);
        $('[data-line-dec]', li)!.setAttribute('aria-label', `Kurangi ${line.name}`);
        $('[data-line-inc]', li)!.setAttribute('aria-label', `Tambah satu ${line.name}`);
        $('[data-line-remove]', li)!.setAttribute('aria-label', `Hapus ${line.name}`);
        return li;
      }),
    );
  }

  // Kartu menu (delegasi event)
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const add = target.closest<HTMLButtonElement>('[data-add-to-cart]');
    if (add && !add.disabled) {
      update(addItem(cart, add.dataset.id!));
      add.closest('[data-menu-item]')?.querySelector<HTMLElement>('[data-qty-inc]')?.focus();
      return;
    }
    const stepper = target.closest<HTMLElement>('[data-qty-stepper]');
    if (!stepper) return;
    const id = stepper.dataset.id!;
    const qty = cart.find((l) => l.id === id)?.qty ?? 0;
    if (target.closest('[data-qty-inc]')) update(setQty(cart, id, qty + 1));
    if (target.closest('[data-qty-dec]')) {
      update(setQty(cart, id, qty - 1));
      if (qty - 1 <= 0) {
        stepper.closest('[data-menu-item]')?.querySelector<HTMLElement>('[data-add-to-cart]')?.focus();
      }
    }
  });

  // Baris di drawer
  $('[data-cart-lines]', dialog)!.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const li = target.closest<HTMLElement>('li[data-id]');
    if (!li) return;
    const id = li.dataset.id!;
    const qty = cart.find((l) => l.id === id)?.qty ?? 0;
    const control = target.closest<HTMLElement>('[data-line-inc], [data-line-dec], [data-line-remove]');
    if (!control) return;
    const siblingId = (li.nextElementSibling ?? li.previousElementSibling) as HTMLElement | null;

    if (control.matches('[data-line-inc]')) update(setQty(cart, id, qty + 1));
    else if (control.matches('[data-line-dec]')) update(setQty(cart, id, qty - 1));
    else update(removeItem(cart, id));

    // render() membangun ulang baris; kembalikan fokus agar pengguna keyboard tidak kehilangan posisi.
    const attr = [...control.attributes].find((a) => a.name.startsWith('data-line-'))!.name;
    const same = dialog.querySelector<HTMLElement>(`li[data-id="${id}"] [${attr}]`);
    const next = siblingId?.dataset.id
      ? dialog.querySelector<HTMLElement>(`li[data-id="${siblingId.dataset.id}"] [data-line-remove]`)
      : null;
    (same ?? next ?? dialog.querySelector<HTMLElement>('[data-cart-close]'))?.focus();
  });

  // Buka / tutup
  const setExpanded = (open: boolean) =>
    $$('[data-cart-open]').forEach((b) => b.setAttribute('aria-expanded', String(open)));

  $$('[data-cart-open]').forEach((btn) =>
    btn.addEventListener('click', () => {
      dialog.showModal();
      setExpanded(true);
    }),
  );
  $$('[data-cart-close]', dialog).forEach((btn) => btn.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close(); // klik backdrop
  });
  dialog.addEventListener('close', () => setExpanded(false));

  // Form
  const addressField = $('[data-address-field]', form)!;
  const noteCount = $('[data-note-count]', dialog)!;
  const note = form.elements.namedItem('note') as HTMLTextAreaElement;
  const syncAddress = () => {
    addressField.hidden = new FormData(form).get('method') !== 'delivery';
  };
  const syncNoteCount = () => {
    noteCount.textContent = `${note.value.length}/${NOTE_MAX}`;
  };
  form.addEventListener('change', syncAddress);
  note.addEventListener('input', syncNoteCount);
  // Browser bisa memulihkan isian form setelah reload/back: samakan tampilan dengan state itu.
  syncAddress();
  syncNoteCount();
  window.addEventListener('pageshow', () => {
    syncAddress();
    syncNoteCount();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const details: OrderDetails = {
      name: String(data.get('customer-name') ?? ''),
      method: data.get('method') === 'delivery' ? 'delivery' : 'pickup',
      address: String(data.get('address') ?? ''),
      note: String(data.get('note') ?? ''),
    };
    const lines = resolveCart(cart, menu);
    const errors = validateOrder(lines, details);

    $$('[data-error-for]', dialog).forEach((p) => {
      const err = errors.find((x) => x.field === p.dataset.errorFor);
      p.hidden = !err;
      p.textContent = err?.message ?? '';
    });
    if (errors.length > 0) {
      const fieldName = { cart: '', name: 'customer-name', address: 'address', note: 'note' }[errors[0].field];
      (form.elements.namedItem(fieldName) as HTMLElement | null)?.focus();
      return;
    }
    window.open(buildWhatsAppUrl(site.whatsapp, buildOrderMessage(lines, details)), '_blank', 'noopener');
  });

  render();
}
