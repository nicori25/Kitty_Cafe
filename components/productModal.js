import { Thumb, fmt } from './productCard.js';

/**
 * Contenido del dialog de producto (talles + cantidad + agregar).
 */
export function ProductModalContent(p, { qtyInCart = 0 } = {}) {
  const out = p.stock <= 0;
  const low = !out && p.stock <= 5;
  const stockText = out
    ? 'Agotado'
    : low
      ? `¡Quedan ${p.stock}!`
      : `${p.stock} en stock`;

  const sizes = p.sizes?.length
    ? `<div>
        <p class="muted" style="font-size:.85rem;margin-bottom:.4rem">Elegí talle</p>
        <div class="pm-sizes" role="group" aria-label="Talle">
          ${p.sizes
            .map(
              (s, i) =>
                `<button type="button" class="size-btn" data-pm-size="${s}" aria-pressed="${i === 0}">${s}</button>`
            )
            .join('')}
        </div>
      </div>`
    : `<p class="muted" style="font-size:.9rem">Talle único</p>`;

  return `
<div class="pm-grid" style="--t:${p.tint || '#ffe4ec'}">
  <div class="pm-media">
    ${
      p.image
        ? `<img src="${p.image}" alt="${p.name}" onerror="this.parentElement.innerHTML='<span class=emoji-lg>${p.emoji || '🎀'}</span>'">`
        : `<span class="emoji-lg">${p.emoji || '🎀'}</span>`
    }
    <button type="button" class="pm-close" data-pm-close aria-label="Cerrar">✕</button>
  </div>
  <div class="pm-body">
    ${p.tag ? `<span class="tag" style="position:static;align-self:flex-start">${p.tag}</span>` : ''}
    <h2 id="pm-title">${p.name}</h2>
    <p class="stock${low ? ' low' : ''}">${stockText}${qtyInCart ? ` · ${qtyInCart} en tu carrito` : ''}</p>
    <p class="muted">${p.description || ''}</p>
    <p class="pm-price">${fmt(p.price)}</p>
    ${sizes}
    <div>
      <p class="muted" style="font-size:.85rem;margin-bottom:.4rem">Cantidad</p>
      <div class="pm-qty">
        <button type="button" data-pm-qty="-1" aria-label="Menos">−</button>
        <span data-pm-qty-val>1</span>
        <button type="button" data-pm-qty="1" aria-label="Más">+</button>
      </div>
    </div>
    <button type="button" class="btn dark" data-pm-add ${out ? 'disabled' : ''} style="width:100%;margin-top:.5rem">
      ${out ? 'Agotado' : 'Agregar al carrito'}
    </button>
  </div>
</div>`;
}
