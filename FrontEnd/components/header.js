import { ThemeSwitcherHTML } from '../src/theme.js';
import { count } from '../src/store.js';
import { getUser, isAdmin } from '../src/auth.js';

export const BOW_SVG = `
<svg viewBox="0 0 48 32" aria-hidden="true" style="width:32px;height:22px;display:inline-block;vertical-align:middle">
  <g fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" opacity="0.9">
    <path d="M24 16C17 3 4 2 3 14c-1 9 11 14 21 2z" fill="var(--pink)"/>
    <path d="M24 16c7-13 20-14 21-2 1 9-11 14-21 2z" fill="var(--pink)"/>
    <circle cx="24" cy="16" r="5" fill="var(--gold)"/>
  </g>
</svg>`;

/**
 * @param {string} active - inicio | productos | admin | cuenta
 * @param {string} base
 */
export function Header(active = 'inicio', base = '') {
  const user = getUser();
  const adminLink = isAdmin()
    ? `<a href="${base}admin.html" ${active === 'admin' ? 'aria-current="page"' : ''}>Admin</a>`
    : '';

  const account = user
    ? `<div class="user-menu">
         <span class="user-chip" title="${user.email}">${user.name || user.email}</span>
         ${isAdmin() ? `<a class="btn ghost" href="${base}admin.html" style="padding:.45rem .8rem;font-size:.85rem">Admin</a>` : ''}
         <button type="button" class="btn ghost" data-logout style="padding:.45rem .8rem;font-size:.85rem">Salir</button>
       </div>`
    : `<a class="btn ghost" href="${base}cuenta.html" style="padding:.45rem .9rem;font-size:.9rem">Ingresar</a>`;

  return `
<header class="header">
  <div class="wrap bar">
    <a class="logo" href="${base}index.html">
      ${BOW_SVG} Kitty Café
    </a>
    <nav class="nav" aria-label="Principal">
      <a href="${base}index.html" ${active === 'inicio' ? 'aria-current="page"' : ''}>Inicio</a>
      <a href="${base}productos.html" ${active === 'productos' ? 'aria-current="page"' : ''}>Productos</a>
      <a href="${base}index.html#ubicacion">Ubicación</a>
      <a href="${base}index.html#comentarios">Comentarios</a>
      ${adminLink}
    </nav>
    <div class="header-actions">
      ${ThemeSwitcherHTML()}
      ${account}
      <button type="button" class="btn dark" data-cart aria-label="Abrir carrito">
        🛒 <span class="badge" data-count>${count()}</span>
      </button>
    </div>
  </div>
</header>`;
}
