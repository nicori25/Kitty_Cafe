/**
 * Tarjeta de crédito animada (3D flip + formato + feedback)
 * Uso: renderCheckoutCard(container) y bindCheckoutForm(form, onSubmit)
 */

export function renderCheckoutCard(container) {
  container.innerHTML = `
<div class="card-scene" aria-hidden="true">
  <div class="card-3d" id="card-3d">
    <div class="card-face front">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div class="card-chip"></div>
        <span class="card-brand">KITTY</span>
      </div>
      <div class="card-number-display" data-card-number>#### #### #### ####</div>
      <div class="card-row">
        <div>
          <span>Titular</span>
          <strong data-card-name>TU NOMBRE</strong>
        </div>
        <div style="text-align:right">
          <span>Vence</span>
          <strong data-card-exp>MM/AA</strong>
        </div>
      </div>
    </div>
    <div class="card-face back">
      <div class="card-stripe"></div>
      <div style="display:flex;justify-content:flex-end;padding:0 1.5rem">
        <div>
          <span style="font-size:.7rem;opacity:.8">CVV</span>
          <div class="card-cvv-box" data-card-cvv>•••</div>
        </div>
      </div>
      <p style="font-size:.7rem;opacity:.6;padding:0 1.5rem 0;margin:0">Kitty Café · Solo demo</p>
    </div>
    <div class="card-complete-badge">✓ Completa</div>
  </div>
</div>`;
}

function onlyDigits(s) {
  return (s || '').replace(/\D/g, '');
}

function formatCardNumber(raw) {
  const d = onlyDigits(raw).slice(0, 16);
  return d.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function formatExpiry(raw) {
  const d = onlyDigits(raw).slice(0, 4);
  if (d.length <= 2) return d;
  return d.slice(0, 2) + '/' + d.slice(2);
}

function detectBrand(num) {
  if (/^4/.test(num)) return 'VISA';
  if (/^5[1-5]/.test(num)) return 'MC';
  if (/^3[47]/.test(num)) return 'AMEX';
  return 'KITTY';
}

/**
 * Vincula inputs del formulario con la tarjeta visual.
 * onSubmit(payload) se llama cuando el form es válido.
 */
export function bindCheckoutForm(form, onSubmit) {
  const card3d = document.getElementById('card-3d');
  const numEl = form.querySelector('[name="cardNumber"]');
  const nameEl = form.querySelector('[name="cardName"]');
  const expEl = form.querySelector('[name="cardExp"]');
  const cvvEl = form.querySelector('[name="cardCvv"]');
  const emailEl = form.querySelector('[name="email"]');

  const dispNum = document.querySelector('[data-card-number]');
  const dispName = document.querySelector('[data-card-name]');
  const dispExp = document.querySelector('[data-card-exp]');
  const dispCvv = document.querySelector('[data-card-cvv]');
  const brandEl = document.querySelector('.card-brand');

  const fields = [numEl, nameEl, expEl, cvvEl, emailEl].filter(Boolean);

  function markActive(el) {
    fields.forEach((f) => f.classList.remove('active-field'));
    if (el) el.classList.add('active-field');
  }

  function updateComplete() {
    const numOk = onlyDigits(numEl.value).length >= 15;
    const nameOk = (nameEl.value || '').trim().length >= 3;
    const expOk = onlyDigits(expEl.value).length === 4;
    const cvvOk = onlyDigits(cvvEl.value).length >= 3;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl?.value || '');
    const ok = numOk && nameOk && expOk && cvvOk && emailOk;
    card3d?.classList.toggle('complete', ok);
    return ok;
  }

  numEl?.addEventListener('input', () => {
    const formatted = formatCardNumber(numEl.value);
    numEl.value = formatted;
    dispNum.textContent = formatted.padEnd(19, '#').replace(/#/g, (c, i) =>
      formatted[i] !== undefined ? formatted[i] : '#'
    ) || '#### #### #### ####';
    if (brandEl) brandEl.textContent = detectBrand(onlyDigits(formatted));
    updateComplete();
  });

  nameEl?.addEventListener('input', () => {
    dispName.textContent = (nameEl.value || 'TU NOMBRE').toUpperCase().slice(0, 26);
    updateComplete();
  });

  expEl?.addEventListener('input', () => {
    expEl.value = formatExpiry(expEl.value);
    dispExp.textContent = expEl.value || 'MM/AA';
    updateComplete();
  });

  cvvEl?.addEventListener('focus', () => card3d?.classList.add('flipped'));
  cvvEl?.addEventListener('blur', () => card3d?.classList.remove('flipped'));
  cvvEl?.addEventListener('input', () => {
    const d = onlyDigits(cvvEl.value).slice(0, 4);
    cvvEl.value = d;
    dispCvv.textContent = d ? d.replace(/./g, '•').slice(0, -1) + (d.slice(-1) || '') : '•••';
    if (d) dispCvv.textContent = d;
    updateComplete();
  });

  emailEl?.addEventListener('input', updateComplete);

  fields.forEach((f) => {
    f.addEventListener('focus', () => markActive(f));
    f.addEventListener('blur', () => markActive(null));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!updateComplete()) {
      const msg = form.querySelector('.form-msg');
      if (msg) {
        msg.className = 'form-msg error';
        msg.textContent = 'Completá todos los campos correctamente.';
      }
      return;
    }
    const payload = {
      email: emailEl.value.trim(),
      cardName: nameEl.value.trim(),
      cardNumberLast4: onlyDigits(numEl.value).slice(-4),
      cardExp: expEl.value
    };
    await onSubmit(payload, form);
  });
}
