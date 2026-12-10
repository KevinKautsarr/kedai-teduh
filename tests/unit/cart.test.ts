import {
  addItem, setQty, removeItem, cartCount, resolveCart, subtotal, loadCart, saveCart,
  CART_KEY, MAX_QTY, type Cart, type MenuRef,
} from '../../src/lib/cart';

const menu: MenuRef[] = [
  { id: 'a', name: 'Es Kopi Susu Teduh', price: 22000, available: true },
  { id: 'b', name: 'Croissant Cokelat', price: 28000, available: true },
  { id: 'c', name: 'Kue Cubit Pandan', price: 15000, available: false },
];

describe('addItem', () => {
  test('menambah baris baru', () => expect(addItem([], 'a')).toEqual([{ id: 'a', qty: 1 }]));
  test('menaikkan qty yang ada', () => expect(addItem([{ id: 'a', qty: 2 }], 'a')).toEqual([{ id: 'a', qty: 3 }]));
  test('berhenti di MAX_QTY', () => {
    expect(MAX_QTY).toBe(20);
    expect(addItem([{ id: 'a', qty: 20 }], 'a')).toEqual([{ id: 'a', qty: 20 }]);
  });
  test('tidak mengubah input', () => {
    const original: Cart = [{ id: 'a', qty: 1 }];
    const before = structuredClone(original);
    addItem(original, 'a');
    expect(original).toEqual(before);
  });
});

describe('setQty', () => {
  const c: Cart = [{ id: 'a', qty: 3 }, { id: 'b', qty: 1 }];
  test('0 menghapus', () => expect(setQty(c, 'a', 0)).toEqual([{ id: 'b', qty: 1 }]));
  test('negatif menghapus', () => expect(setQty(c, 'a', -3)).toEqual([{ id: 'b', qty: 1 }]));
  test('NaN menghapus', () => expect(setQty(c, 'a', NaN)).toEqual([{ id: 'b', qty: 1 }]));
  test('dibulatkan ke bawah', () => expect(setQty(c, 'a', 2.7)[0]).toEqual({ id: 'a', qty: 2 }));
  test('dibatasi 20', () => expect(setQty(c, 'a', 99)[0]).toEqual({ id: 'a', qty: 20 }));
  test('menambah id baru bila qty valid', () => expect(setQty([], 'a', 2)).toEqual([{ id: 'a', qty: 2 }]));
});

test('removeItem', () => expect(removeItem([{ id: 'a', qty: 1 }, { id: 'b', qty: 2 }], 'a')).toEqual([{ id: 'b', qty: 2 }]));
test('cartCount', () => expect(cartCount([{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }])).toBe(3));

describe('resolveCart', () => {
  test('membuang id tak dikenal dan item habis', () => {
    const lines = resolveCart([{ id: 'x', qty: 1 }, { id: 'c', qty: 1 }, { id: 'b', qty: 1 }], menu);
    expect(lines.map((l) => l.id)).toEqual(['b']);
  });
  test('memakai harga menu terbaru', () => {
    const lines = resolveCart([{ id: 'a', qty: 2 }], [{ ...menu[0], price: 25000 }]);
    expect(lines[0]).toEqual({ id: 'a', name: 'Es Kopi Susu Teduh', price: 25000, qty: 2, lineTotal: 50000 });
  });
});

test('subtotal', () => {
  const lines = resolveCart([{ id: 'a', qty: 2 }, { id: 'b', qty: 1 }], menu);
  expect(subtotal(lines)).toBe(72000);
});

describe('loadCart', () => {
  const store = (v: string | null) => ({ getItem: (k: string) => (k === CART_KEY ? v : null) });
  test('kunci', () => expect(CART_KEY).toBe('kedai-teduh:cart:v1'));
  test('storage null', () => expect(loadCart(null)).toEqual([]));
  test('getItem melempar', () => expect(loadCart({ getItem: () => { throw new Error('blocked'); } })).toEqual([]));
  test('JSON tidak valid', () => expect(loadCart(store('{bukan json'))).toEqual([]));
  test('bukan array', () => expect(loadCart(store('{"a":1}'))).toEqual([]));
  test('bentuk salah', () => expect(loadCart(store('[{"id":5,"qty":"x"}]'))).toEqual([]));
  test('baris valid dipertahankan dan dinormalisasi', () =>
    expect(loadCart(store('[{"id":"a","qty":2},{"id":5},{"id":"b","qty":50},{"id":"c","qty":0}]'))).toEqual([
      { id: 'a', qty: 2 },
      { id: 'b', qty: 20 },
    ]));
});

describe('saveCart', () => {
  test('menyimpan JSON', () => {
    let saved = '';
    saveCart({ setItem: (k, v) => { expect(k).toBe(CART_KEY); saved = v; } }, [{ id: 'a', qty: 1 }]);
    expect(JSON.parse(saved)).toEqual([{ id: 'a', qty: 1 }]);
  });
  test('tidak melempar saat kuota penuh', () =>
    expect(() =>
      saveCart({ setItem: () => { throw new DOMException('full', 'QuotaExceededError'); } }, []),
    ).not.toThrow());
  test('storage null', () => expect(() => saveCart(null, [])).not.toThrow());
});
