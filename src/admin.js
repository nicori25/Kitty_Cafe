import { Header } from '../components/header.js';
import { Footer } from '../components/footer.js';
import { initTheme, bindThemeSwitcher } from './theme.js';
import { getUser, isAdmin, clearSession, api, fetchMe } from './auth.js';
import { count } from './store.js';
import { fmt } from '../components/productCard.js';
import { renderStatistics } from './adminStatistics.js';

initTheme();

const $ = (s) => document.querySelector(s);
const root = $('#admin-root');

function paintChrome() {
  $('#header').innerHTML = Header('admin', '');
  $('#footer').innerHTML = Footer();
  bindThemeSwitcher();
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = count();
  });
}

let view = 'products';
let editing = null;
let products = [];
let users = [];

async function gate() {
  paintChrome();
  await fetchMe();
  if (!isAdmin()) {
    root.innerHTML = `
      <div class="gate-msg">
        <h2>Acceso restringido</h2>
        <p>Necesitás una cuenta de administrador.</p>
        <a class="btn" href="cuenta.html" style="margin-top:1rem">Ingresar</a>
      </div>`;
    return false;
  }
  return true;
}

async function loadProducts() {
  const data = await api('/api/products');
  products = data.products || [];
}

async function loadUsers() {
  const data = await api('/api/admin/users');
  users = data.users || [];
}

function layout() {
  root.innerHTML = `
<div class="admin-layout">
  <aside class="admin-side">
    <h2>Panel admin</h2>
    <nav class="admin-nav">
      <button type="button" data-view="products" aria-current="${view === 'products' || view === 'form'}">Productos</button>
      <button type="button" data-view="statistics" aria-current="${view === 'statistics'}">Estadísticas</button>
      <button type="button" data-view="users" aria-current="${view === 'users'}">Usuarios</button>
      <button type="button" data-view="new">+ Nuevo producto</button>
    </nav>
    <p class="muted" style="margin-top:1rem;font-size:.85rem">${getUser()?.email}</p>
  </aside>
  <section class="admin-panel" id="admin-panel"></section>
</div>`;
  renderPanel();
}

function renderPanel() {
  const panel = $('#admin-panel');
  if (!panel) return;

  if (view === 'statistics') {
    panel.innerHTML = '<p role="status">Cargando estadísticas…</p>';
    api('/api/admin/statistics')
      .then((data) => {
        if (panel.isConnected) renderStatistics(panel, data);
      })
      .catch(() => {
        if (panel.isConnected) {
          panel.innerHTML = '<p role="alert">No se pudieron cargar las estadísticas.</p><button type="button" class="btn ghost" data-view="statistics">Reintentar</button>';
        }
      });
    return;
  }

  if (view === 'users') {
    panel.innerHTML = `
      <h2>Usuarios</h2>
      <table class="admin-table">
        <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th></tr></thead>
        <tbody>
          ${users
            .map(
              (u) =>
                `<tr><td>${u.name}</td><td>${u.email}</td><td>${u.role}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>`;
    return;
  }

  if (view === 'form') {
    const p = editing || {
      name: '',
      price: 0,
      cat: 'Accesorios',
      stock: 0,
      emoji: '🎀',
      tint: '#ffe4ec',
      tag: '',
      image: '',
      altImage: '',
      description: '',
      sizes: ''
    };
    panel.innerHTML = `
      <h2>${editing ? 'Editar producto' : 'Nuevo producto'}</h2>
      <form id="product-form">
        <div class="admin-form-grid">
          <div class="field full">
            <label>Nombre</label>
            <input name="name" required value="${esc(p.name)}">
          </div>
          <div class="field">
            <label>Precio</label>
            <input name="price" type="number" min="0" required value="${p.price}">
          </div>
          <div class="field">
            <label>Stock</label>
            <input name="stock" type="number" min="0" required value="${p.stock}">
          </div>
          <div class="field">
            <label>Categoría</label>
            <input name="cat" value="${esc(p.cat)}">
          </div>
          <div class="field">
            <label>Emoji</label>
            <input name="emoji" value="${esc(p.emoji || '')}">
          </div>
          <div class="field">
            <label>Tag</label>
            <input name="tag" value="${esc(p.tag || '')}">
          </div>
          <div class="field">
            <label>Tint (color)</label>
            <input name="tint" value="${esc(p.tint || '#ffe4ec')}">
          </div>
          <div class="field full">
            <label>Imagen URL</label>
            <input name="image" placeholder="./assets/products/foto.jpg" value="${esc(p.image || '')}">
          </div>
          <div class="field full">
            <label>Imagen alternativa URL</label>
            <input name="altImage" value="${esc(p.altImage || '')}">
          </div>
          <div class="field full">
            <label>Talles (separados por coma)</label>
            <input name="sizes" placeholder="S, M, L" value="${esc(
              Array.isArray(p.sizes) ? p.sizes.join(', ') : p.sizes || ''
            )}">
          </div>
          <div class="field full">
            <label>Descripción</label>
            <input name="description" value="${esc(p.description || '')}">
          </div>
        </div>
        <div style="display:flex;gap:.5rem;margin-top:1rem">
          <button type="submit" class="btn dark">${editing ? 'Guardar' : 'Crear'}</button>
          <button type="button" class="btn ghost" data-view="products">Cancelar</button>
        </div>
        <p class="form-msg" aria-live="polite"></p>
      </form>`;
    return;
  }

  // products list
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap;margin-bottom:1rem">
      <h2 style="margin:0">Productos (${products.length})</h2>
      <button type="button" class="btn" data-view="new">+ Nuevo</button>
    </div>
    <div style="overflow:auto">
      <table class="admin-table">
        <thead>
          <tr>
            <th>ID</th><th>Nombre</th><th>Cat</th><th>Precio</th><th>Stock</th><th></th>
          </tr>
        </thead>
        <tbody>
          ${products
            .map(
              (p) => `
            <tr>
              <td>${p.id}</td>
              <td>${esc(p.name)}</td>
              <td>${esc(p.cat)}</td>
              <td>${fmt(p.price)}</td>
              <td>${p.stock}</td>
              <td class="admin-actions">
                <button type="button" class="btn ghost" data-edit="${p.id}">Editar</button>
                <button type="button" class="btn ghost" data-del="${p.id}">Borrar</button>
              </td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>`;
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function formData(form) {
  const fd = new FormData(form);
  const sizesRaw = String(fd.get('sizes') || '').trim();
  return {
    name: fd.get('name'),
    price: Number(fd.get('price')),
    stock: Number(fd.get('stock')),
    cat: fd.get('cat'),
    emoji: fd.get('emoji'),
    tag: fd.get('tag') || null,
    tint: fd.get('tint'),
    image: fd.get('image'),
    altImage: fd.get('altImage'),
    description: fd.get('description'),
    sizes: sizesRaw ? sizesRaw.split(',').map((s) => s.trim()).filter(Boolean) : null
  };
}

root.addEventListener('click', async (e) => {
  const v = e.target.closest('[data-view]');
  if (v) {
    const name = v.dataset.view;
    if (name === 'new') {
      editing = null;
      view = 'form';
    } else {
      view = name;
      editing = null;
      if (view === 'users') await loadUsers();
    }
    layout();
    return;
  }

  const edit = e.target.closest('[data-edit]');
  if (edit) {
    editing = products.find((p) => p.id === Number(edit.dataset.edit));
    view = 'form';
    layout();
    return;
  }

  const del = e.target.closest('[data-del]');
  if (del) {
    if (!confirm('¿Borrar este producto?')) return;
    try {
      await api(`/api/admin/products/${del.dataset.del}`, { method: 'DELETE' });
      await loadProducts();
      view = 'products';
      layout();
    } catch (err) {
      alert(err.message);
    }
  }
});

root.addEventListener('submit', async (e) => {
  if (e.target.id !== 'product-form') return;
  e.preventDefault();
  const msg = e.target.querySelector('.form-msg');
  const btn = e.target.querySelector('[type="submit"]');
  btn.disabled = true;
  msg.textContent = 'Guardando…';
  try {
    const body = formData(e.target);
    if (editing) {
      await api(`/api/admin/products/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify(body)
      });
    } else {
      await api('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    }
    await loadProducts();
    view = 'products';
    editing = null;
    layout();
  } catch (err) {
    msg.className = 'form-msg error';
    msg.textContent = err.message;
    btn.disabled = false;
  }
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-logout]')) {
    clearSession();
    location.href = 'cuenta.html';
  }
  if (e.target.closest('[data-cart]')) {
    e.preventDefault();
    location.href = 'productos.html#carrito';
  }
});

(async () => {
  const ok = await gate();
  if (!ok) return;
  await loadProducts();
  layout();
})();
