const HEART = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/></svg>`;

export const fmt = (n) => '$' + n.toLocaleString('es-AR');

export const Thumb = (p, className = '') =>
  p.image
    ? `<img class="${className}" src="${p.image}" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${p.emoji || '🎀'}'))">`
    : p.emoji || '🎀';

/**
 * Tarjeta de producto con vista rápida (hover):
 * - Segunda imagen alternativa
 * - Selector de talla (si aplica)
 * - Botón de agregar al carrito sin salir de la grilla
 */
export function ProductCard(p, { fav = false, qty = 0 } = {}) {
  const out = p.stock <= 0;
  const low = !out && p.stock <= 5;
  const max = qty >= p.stock;
  const stockText = out
    ? 'Agotado'
    : low
      ? `¡Quedan ${p.stock}!`
      : `${p.stock} en stock`;

  const sizesHTML = p.sizes?.length
    ? `<div class="size-select" role="group" aria-label="Elegí talle">
        ${p.sizes
          .map(
            (s, i) =>
              `<button type="button" class="size-btn" data-size="${s}" data-product="${p.id}" aria-pressed="${i === 0}">${s}</button>`
          )
          .join('')}
      </div>`
    : '';

  const altSrc = p.altImage || p.image;

  return `
<article class="card${out ? ' out' : ''}" style="--t:${p.tint || '#ffe4ec'}" data-id="${p.id}">
  <div class="media">
    ${Thumb(p, 'img-main')}
    ${altSrc ? `<img class="img-alt" src="${altSrc}" alt="" loading="lazy">` : ''}
    ${p.tag && !out ? `<span class="tag">${p.tag}</span>` : ''}
    <button class="fav" data-fav="${p.id}" aria-pressed="${fav}" aria-label="Favorito: ${p.name}">${HEART}</button>
    <div class="quick-view">
      ${sizesHTML}
      <button type="button" class="btn" data-add="${p.id}" ${out || max ? 'disabled' : ''}>
        ${out ? 'Agotado' : max ? 'Al máximo' : 'Agregar al carrito'}
      </button>
    </div>
  </div>
  <div class="info">
    <h3>${p.name}</h3>
    <p class="stock${low ? ' low' : ''}">${stockText}${qty ? ` (${qty} en tu carrito)` : ''}</p>
    <div class="buy">
      <span class="price">${fmt(p.price)}</span>
      <button type="button" class="btn" data-add="${p.id}" ${out || max ? 'disabled' : ''}>
        ${out ? 'Agotado' : max ? 'Al máximo' : 'Agregar'}
      </button>
    </div>
  </div>
</article>`;
}
