import { products } from './data/products.js';
import { state, count, cartTotal } from './store.js';
import { Header } from '../components/header.js';
import { Footer } from '../components/footer.js';
import { fmt } from '../components/productCard.js';
import { renderCheckoutCard, bindCheckoutForm } from '../components/checkoutCard.js';
import { initTheme, bindThemeSwitcher } from './theme.js';
import { clearSession } from './auth.js';
import { STORE } from '../components/location.js';

initTheme();

const API_BASE = window.KITTY_API_URL || 'http://localhost:3001';
const SHIPPING_COST = 2500; // costo envío a domicilio (retiro = 0)

$('#header') && ($('#header').innerHTML = Header('productos', ''));
$('#footer') && ($('#footer').innerHTML = Footer());
bindThemeSwitcher();

function $(s) {
  return document.querySelector(s);
}

function cartItems() {
  return Object.entries(state.cart)
    .map(([key, q]) => {
      const id = Number(key.split(':')[0]);
      const p = products.find((x) => x.id === id);
      if (!p) return null;
      const size = key.includes(':') ? key.split(':')[1] : null;
      return { p, q, key, size };
    })
    .filter(Boolean);
}

function getFulfillment() {
  return document.querySelector('input[name="fulfillment"]:checked')?.value || 'pickup';
}

function subtotal() {
  return cartTotal(products);
}

function shippingFee() {
  return getFulfillment() === 'delivery' ? SHIPPING_COST : 0;
}

function grandTotal() {
  return subtotal() + shippingFee();
}

function updateTotalsUI() {
  const fee = shippingFee();
  const shipLine = $('#ship-line');
  const totalEl = $('#grand-total');
  const payBtn = $('#pay-form [type="submit"]');
  if (shipLine) {
    shipLine.innerHTML =
      fee > 0
        ? `<span>Envío a domicilio</span><span>${fmt(fee)}</span>`
        : `<span>Retiro en local</span><span>Gratis</span>`;
  }
  if (totalEl) totalEl.textContent = fmt(grandTotal());
  if (payBtn) payBtn.textContent = `Pagar ${fmt(grandTotal())}`;

  const shipFields = $('#ship-fields');
  if (shipFields) shipFields.hidden = getFulfillment() !== 'delivery';
}

function render() {
  const root = $('#checkout-root');
  const items = cartItems();
  const sub = subtotal();

  if (!items.length) {
    root.innerHTML = `
      <div class="empty-cart-msg">
        <p>Tu carrito está vacío.</p>
        <a class="btn" href="productos.html" style="margin-top:1rem">Ver productos</a>
      </div>`;
    return;
  }

  root.innerHTML = `
<div class="checkout-layout">
  <div>
    <div id="card-mount"></div>
    <form class="pay-form" id="pay-form" novalidate>
      <h2>Entrega</h2>
      <div class="fulfill-options">
        <label class="fulfill-option">
          <input type="radio" name="fulfillment" value="pickup" checked>
          <div>
            <strong>Retiro en el local</strong>
            <span>${STORE.address}<br>${STORE.hours}</span>
          </div>
        </label>
        <label class="fulfill-option">
          <input type="radio" name="fulfillment" value="delivery">
          <div>
            <strong>Envío a domicilio</strong>
            <span>Costo fijo ${fmt(SHIPPING_COST)} · a todo el país</span>
          </div>
        </label>
      </div>

      <div id="ship-fields" class="ship-fields" hidden>
        <div class="field">
          <label for="shipName">Nombre completo</label>
          <input id="shipName" name="shipName" autocomplete="name" placeholder="Quién recibe">
        </div>
        <div class="field">
          <label for="shipPhone">Teléfono</label>
          <input id="shipPhone" name="shipPhone" type="tel" autocomplete="tel" placeholder="Ej. 11 5555-5555">
        </div>
        <div class="field">
          <label for="shipAddress">Dirección</label>
          <input id="shipAddress" name="shipAddress" autocomplete="street-address" placeholder="Calle, número, piso, depto">
        </div>
        <div class="field-row">
          <div class="field">
            <label for="shipCity">Ciudad</label>
            <input id="shipCity" name="shipCity" autocomplete="address-level2" placeholder="Ciudad">
          </div>
          <div class="field">
            <label for="shipZip">CP</label>
            <input id="shipZip" name="shipZip" autocomplete="postal-code" placeholder="Código postal">
          </div>
        </div>
      </div>

      <h2 style="margin-top:1.25rem">Datos de pago</h2>
      <div class="field">
        <label for="email">Email (confirmación del pedido)</label>
        <input id="email" name="email" type="email" autocomplete="email" required placeholder="tunombre@email.com">
      </div>
      <div class="field">
        <label for="cardName">Nombre en la tarjeta</label>
        <input id="cardName" name="cardName" autocomplete="cc-name" required placeholder="Como figura en la tarjeta">
      </div>
      <div class="field">
        <label for="cardNumber">Número de tarjeta</label>
        <input id="cardNumber" name="cardNumber" inputmode="numeric" autocomplete="cc-number" required placeholder="#### #### #### ####" maxlength="19">
      </div>
      <div class="field-row">
        <div class="field">
          <label for="cardExp">Vencimiento</label>
          <input id="cardExp" name="cardExp" inputmode="numeric" autocomplete="cc-exp" required placeholder="MM/AA" maxlength="5">
        </div>
        <div class="field">
          <label for="cardCvv">CVV</label>
          <input id="cardCvv" name="cardCvv" inputmode="numeric" autocomplete="cc-csc" required placeholder="•••" maxlength="4">
        </div>
      </div>
      <button type="submit" class="btn dark">Pagar ${fmt(sub)}</button>
      <p class="form-msg" aria-live="polite"></p>
    </form>
  </div>
  <aside class="checkout-summary">
    <h2>Resumen del pedido</h2>
    ${items
      .map(
        ({ p, q, size }) => `
      <div class="checkout-line">
        <span>${q}× ${p.name}${size ? ` (${size})` : ''}</span>
        <span>${fmt(p.price * q)}</span>
      </div>`
      )
      .join('')}
    <div class="checkout-line" id="ship-line">
      <span>Retiro en local</span><span>Gratis</span>
    </div>
    <div class="checkout-total">
      <span>Total</span>
      <span id="grand-total">${fmt(sub)}</span>
    </div>
  </aside>
</div>`;

  renderCheckoutCard($('#card-mount'));
  updateTotalsUI();

  document.querySelectorAll('input[name="fulfillment"]').forEach((r) => {
    r.addEventListener('change', updateTotalsUI);
  });

  bindCheckoutForm($('#pay-form'), async (payload, form) => {
    const msg = form.querySelector('.form-msg');
    const btn = form.querySelector('[type="submit"]');
    const fulfillment = getFulfillment();

    if (fulfillment === 'delivery') {
      const addr = form.shipAddress?.value?.trim();
      const city = form.shipCity?.value?.trim();
      if (!addr || !city) {
        msg.className = 'form-msg error';
        msg.textContent = 'Completá la dirección de envío.';
        return;
      }
    }

    btn.disabled = true;
    btn.textContent = 'Procesando…';
    msg.className = 'form-msg';
    msg.textContent = '';

    const order = {
      email: payload.email,
      customerName: payload.cardName,
      cardLast4: payload.cardNumberLast4,
      fulfillment,
      shipping:
        fulfillment === 'delivery'
          ? {
              name: form.shipName?.value?.trim() || payload.cardName,
              phone: form.shipPhone?.value?.trim() || '',
              address: form.shipAddress?.value?.trim() || '',
              city: form.shipCity?.value?.trim() || '',
              zip: form.shipZip?.value?.trim() || '',
              cost: SHIPPING_COST
            }
          : {
              method: 'pickup',
              store: STORE.address,
              cost: 0
            },
      items: items.map(({ p, q, size }) => ({
        id: p.id,
        name: p.name,
        price: p.price,
        qty: q,
        size: size || null
      })),
      subtotal: subtotal(),
      shippingCost: shippingFee(),
      total: grandTotal(),
      currency: 'ARS'
    };

    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) throw new Error(data.error || 'No se pudo completar el pedido');

      state.cart = {};
      try {
        localStorage.setItem('kcart', '{}');
      } catch {}

      btn.classList.add('success');
      btn.textContent = '¡Pedido confirmado!';
      const how =
        fulfillment === 'delivery'
          ? 'Te lo enviamos a domicilio'
          : `Retiro en ${STORE.name}`;
      msg.className = 'form-msg ok';
      msg.textContent = data.emailSent
        ? `Confirmación enviada a ${payload.email}. ${how}.`
        : `Pedido #${data.orderId || '—'} registrado. ${how}.`;

      setTimeout(() => {
        location.href = 'productos.html';
      }, 2800);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = `Pagar ${fmt(grandTotal())}`;
      msg.className = 'form-msg error';
      msg.textContent =
        err.message +
        ' (¿está corriendo el backend en ' +
        API_BASE +
        '?)';
    }
  });
}

render();
document.querySelectorAll('[data-count]').forEach((el) => {
  el.textContent = count();
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-cart]')) {
    e.preventDefault();
    location.href = 'productos.html#carrito';
  }
  if (e.target.closest('[data-logout]')) {
    clearSession();
    location.href = 'cuenta.html';
  }
});
