import { Header } from '../components/header.js';
import { Footer } from '../components/footer.js';
import { initTheme, bindThemeSwitcher } from './theme.js';
import { login, register, getUser, clearSession, isAdmin } from './auth.js';
import { count } from './store.js';

initTheme();

const $ = (s) => document.querySelector(s);

function paintHeader() {
  $('#header').innerHTML = Header('cuenta', '');
  $('#footer').innerHTML = Footer();
  bindThemeSwitcher();
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = count();
  });
}

paintHeader();

// Si ya está logueado, mostrar estado
const user = getUser();
if (user) {
  $('#auth-root').innerHTML = `
    <h1>Hola, ${user.name}</h1>
    <p class="lead">${user.email} · rol: <strong>${user.role}</strong></p>
    ${isAdmin() ? `<a class="btn" href="admin.html" style="width:100%;margin-bottom:.75rem">Ir al panel admin</a>` : ''}
    <button type="button" class="btn dark" data-logout style="width:100%">Cerrar sesión</button>
  `;
}

let mode = 'login';

document.querySelectorAll('[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.tab;
    document.querySelectorAll('[data-tab]').forEach((b) =>
      b.setAttribute('aria-selected', String(b === btn))
    );
    const nameField = $('#name-field');
    if (nameField) nameField.hidden = mode !== 'register';
    const submit = $('#auth-form [type="submit"]');
    if (submit) submit.textContent = mode === 'login' ? 'Ingresar' : 'Crear cuenta';
    const pwd = $('#password');
    if (pwd) pwd.autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  });
});

$('#auth-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('.form-msg');
  const btn = e.target.querySelector('[type="submit"]');
  const email = $('#email').value.trim();
  const password = $('#password').value;
  const name = $('#name')?.value.trim();
  btn.disabled = true;
  msg.className = 'form-msg';
  msg.textContent = '…';
  try {
    if (mode === 'register') await register(email, password, name);
    else await login(email, password);
    msg.className = 'form-msg ok';
    msg.textContent = 'Listo. Redirigiendo…';
    paintHeader();
    setTimeout(() => {
      location.href = isAdmin() ? 'admin.html' : 'productos.html';
    }, 600);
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
