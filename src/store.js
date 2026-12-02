// Estado compartido (carrito y favoritos) guardado en localStorage
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};

export const FREE_SHIPPING_THRESHOLD = 50000;

export const state = {
  cart: read('kcart', {}),
  favs: new Set(read('kfavs', []))
};

const listeners = new Set();
export const subscribe = (fn) => listeners.add(fn);

const emit = () => {
  write('kcart', state.cart);
  write('kfavs', [...state.favs]);
  listeners.forEach((fn) => fn());
};

export const count = () =>
  Object.values(state.cart).reduce((a, q) => a + q, 0);

export function cartTotal(products) {
  return products
    .filter((p) => state.cart[p.id])
    .reduce((a, p) => a + p.price * state.cart[p.id], 0);
}

export function addToCart(p, size = null) {
  const key = size ? `${p.id}:${size}` : String(p.id);
  const q = state.cart[key] || 0;
  if (q >= p.stock) return false;
  state.cart[key] = q + 1;
  emit();
  return true;
}

export function changeQty(idOrKey, d, products) {
  const key = String(idOrKey);
  const productId = Number(key.split(':')[0]);
  const p = products?.find((x) => x.id === productId);
  const n = (state.cart[key] || 0) + d;
  if (p && n > p.stock) return;
  if (n <= 0) delete state.cart[key];
  else state.cart[key] = n;
  emit();
}

export function toggleFav(id) {
  state.favs.has(id) ? state.favs.delete(id) : state.favs.add(id);
  emit();
}

/** Micro-interacción: corazones / destellos al agregar al carrito */
export function spawnSparkles(x, y) {
  const symbols = ['💖', '✨', '💕', '⭐', '🎀'];
  for (let i = 0; i < 5; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle';
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${x + (Math.random() - 0.5) * 40}px`;
    el.style.top = `${y + (Math.random() - 0.5) * 20}px`;
    el.style.setProperty('--sx', `${(Math.random() - 0.5) * 60}px`);
    el.style.animationDelay = `${i * 0.05}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}
