import { products, CATS } from './data/products.js';
import {
  state,
  subscribe,
  count,
  addToCart,
  changeQty,
  toggleFav,
  cartTotal,
  spawnSparkles
} from './store.js';
import { Header } from '../components/header.js';
import { Footer } from '../components/footer.js';
import { ProductCard } from '../components/productCard.js';
import { CartContent } from '../components/cartDrawer.js';
import { ProductModalContent } from '../components/productModal.js';
import { initTheme, bindThemeSwitcher } from './theme.js';
import { clearSession } from './auth.js';

initTheme();

const $ = (s) => document.querySelector(s);
const byId = (id) => products.find((p) => p.id == id);

let dlg = $('#cart');
if (!dlg) {
  dlg = document.createElement('dialog');
  dlg.id = 'cart';
  document.body.appendChild(dlg);
}

let productDlg = $('#product-modal');
if (!productDlg) {
  productDlg = document.createElement('dialog');
  productDlg.id = 'product-modal';
  productDlg.className = 'product-modal';
  productDlg.setAttribute('aria-labelledby', 'pm-title');
  document.body.appendChild(productDlg);
}

let current = new URLSearchParams(location.search).get('cat') || 'Todos';
let modalProduct = null;
let modalQty = 1;

$('#header').innerHTML = Header('productos', '');
$('#footer').innerHTML = Footer();
bindThemeSwitcher();

const visible = () => {
  if (current === 'Todos') return products;
  if (current === 'Favoritos') return products.filter((p) => state.favs.has(p.id));
  return products.filter((p) => p.cat === current);
};

function qtyOf(id) {
  return Object.entries(state.cart).reduce((sum, [key, q]) => {
    if (key === String(id) || key.startsWith(`${id}:`)) return sum + q;
    return sum;
  }, 0);
}

function cartItems() {
  return Object.entries(state.cart)
    .map(([key, q]) => {
      const id = Number(key.split(':')[0]);
      const p = byId(id);
      return p ? { p, q, key } : null;
    })
    .filter(Boolean);
}

function openProductModal(p) {
  modalProduct = p;
  modalQty = 1;
  productDlg.innerHTML = ProductModalContent(p, { qtyInCart: qtyOf(p.id) });
  productDlg.showModal();
}

function selectedModalSize() {
  return (
    productDlg.querySelector('.size-btn[aria-pressed="true"]')?.dataset.pmSize ||
    null
  );
}

function render() {
  const filtersEl = $('#filters');
  if (filtersEl) {
    filtersEl.innerHTML = ['Todos', ...CATS, 'Favoritos']
      .map(
        (c) =>
          `<button type="button" class="chip" data-cat="${c}" aria-pressed="${c === current}">${
            c === 'Favoritos' ? `Favoritos (${state.favs.size})` : c
          }</button>`
      )
      .join('');
  }

  const list = visible();
  const grid = $('#grid') || $('#product-grid');
  if (grid) {
    grid.innerHTML = list.length
      ? list
          .map((p) =>
            ProductCard(p, {
              fav: state.favs.has(p.id),
              qty: qtyOf(p.id)
            })
          )
          .join('')
      : '<p class="empty">Todavía no tenés favoritos. Tocá el corazón de un producto para guardarlo.</p>';
  }

  const items = cartItems();
  const total = cartTotal(products);
  dlg.innerHTML = CartContent(items, total);

  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = count();
  });
}

document.addEventListener('click', (e) => {
  // Cerrar modal producto
  if (e.target.closest('[data-pm-close]')) {
    productDlg.close();
    return;
  }

  // Talle en modal
  const pmSize = e.target.closest('[data-pm-size]');
  if (pmSize) {
    productDlg.querySelectorAll('[data-pm-size]').forEach((b) =>
      b.setAttribute('aria-pressed', 'false')
    );
    pmSize.setAttribute('aria-pressed', 'true');
    return;
  }

  // Cantidad en modal
  const pmQty = e.target.closest('[data-pm-qty]');
  if (pmQty && modalProduct) {
    const d = Number(pmQty.dataset.pmQty);
    modalQty = Math.max(1, Math.min(modalProduct.stock, modalQty + d));
    const val = productDlg.querySelector('[data-pm-qty-val]');
    if (val) val.textContent = String(modalQty);
    return;
  }

  // Agregar desde modal
  if (e.target.closest('[data-pm-add]') && modalProduct) {
    if (modalProduct.stock <= 0) return;
    if (modalProduct.sizes?.length && !selectedModalSize()) {
      alert('Elegí un talle');
      return;
    }
    const size = selectedModalSize();
    let added = 0;
    for (let i = 0; i < modalQty; i++) {
      if (addToCart(modalProduct, size)) added++;
      else break;
    }
    if (added) {
      const rect = e.target.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
      productDlg.close();
    }
    return;
  }

  // Abrir modal al tocar la tarjeta (no fav / no botones internos de quick-add)
  const card = e.target.closest('.card[data-id]');
  if (card && !e.target.closest('.fav, [data-add], .size-btn, .quick-view')) {
    const p = byId(card.dataset.id);
    if (p) openProductModal(p);
    return;
  }

  // Quick-add desde hover sigue abriendo modal si hay talles, o agrega directo
  const addBtn = e.target.closest('[data-add]');
  if (addBtn) {
    e.preventDefault();
    e.stopPropagation();
    const p = byId(addBtn.dataset.add);
    if (!p) return;
    if (p.sizes?.length) {
      openProductModal(p);
      return;
    }
    if (addToCart(p, null)) {
      const rect = addBtn.getBoundingClientRect();
      spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    return;
  }

  // Talle en quick-view de la card
  const sizeBtn = e.target.closest('.size-btn[data-size]');
  if (sizeBtn) {
    e.stopPropagation();
    const group = sizeBtn.closest('.size-select');
    group?.querySelectorAll('.size-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    sizeBtn.setAttribute('aria-pressed', 'true');
    return;
  }

  const t = e.target.closest(
    '[data-cat],[data-fav],[data-qty],[data-cart],[data-checkout]'
  );
  if (!t) return;
  const d = t.dataset;

  if (d.cart !== undefined) {
    e.preventDefault();
    dlg.showModal();
    return;
  }
  if (d.cat) {
    current = d.cat;
    render();
    return;
  }
  if (d.fav) {
    e.stopPropagation();
    toggleFav(+d.fav);
    return;
  }
  if (d.qty) {
    changeQty(d.qty, +d.d, products);
    return;
  }
  if (d.checkout !== undefined) {
    location.href = 'checkout.html';
  }
});

// Cerrar dialogs al click en backdrop
dlg.addEventListener('click', (e) => {
  if (e.clientX < dlg.getBoundingClientRect().left) dlg.close();
});
productDlg.addEventListener('click', (e) => {
  const rect = productDlg.getBoundingClientRect();
  if (
    e.clientX < rect.left ||
    e.clientX > rect.right ||
    e.clientY < rect.top ||
    e.clientY > rect.bottom
  ) {
    productDlg.close();
  }
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-logout]')) {
    clearSession();
    location.reload();
  }
});

subscribe(render);
render();
if (location.hash === '#carrito') dlg.showModal();
