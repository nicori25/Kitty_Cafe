import { Thumb, fmt } from './productCard.js';
import { FREE_SHIPPING_THRESHOLD } from '../src/store.js';

/**
 * Contenido del drawer del carrito + barra de progreso de envío gratis.
 * items: [{ p, q, key }]
 */
export function CartContent(items, total) {
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - total);
  const progress = Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100);
  const complete = remaining === 0 && total > 0;

  const shippingHTML = `
<div class="shipping-bar${complete ? ' complete' : ''}" aria-live="polite">
  <p>
    ${
      complete
        ? '¡Envío gratis desbloqueado! 🎀'
        : total === 0
          ? `Sumá productos para envío gratis desde ${fmt(FREE_SHIPPING_THRESHOLD)}`
          : `Te faltan <strong>${fmt(remaining)}</strong> para envío gratis`
    }
  </p>
  <div class="track">
    <div class="fill" style="width:${progress}%"></div>
    <span class="kitty-icon" style="left:${progress}%" aria-hidden="true">🎀</span>
  </div>
</div>`;

  const list = items.length
    ? items
        .map(
          ({ p, q, key }) => `
  <div class="item" style="--t:${p.tint || '#ffe4ec'}">
    <div class="thumb">${Thumb(p)}</div>
    <div>
      <b>${p.name}</b>
      ${key.includes(':') ? `<br><small class="muted">Talle ${key.split(':')[1]}</small>` : ''}
      <br><small class="muted">${fmt(p.price)}${q >= p.stock ? ' (máximo disponible)' : ''}</small>
    </div>
    <div class="qty">
      <button type="button" data-qty="${key}" data-d="-1" aria-label="Quitar uno">−</button>
      ${q}
      <button type="button" data-qty="${key}" data-d="1" aria-label="Sumar uno" ${q >= p.stock ? 'disabled' : ''}>+</button>
    </div>
  </div>`
        )
        .join('')
    : `<p class="empty">Tu carrito está vacío 🥺<br>Sumá algo de la colección.</p>`;

  return `
<form method="dialog" class="cart-head">
  <h2>Tu carrito</h2>
  <button type="submit" class="round" aria-label="Cerrar carrito">✕</button>
</form>
${shippingHTML}
<div class="items">${list}</div>
<div class="total"><span>Total</span><b>${fmt(total)}</b></div>
<button type="button" class="btn dark" data-checkout ${items.length ? '' : 'disabled'}>
  Finalizar compra
</button>`;
}
