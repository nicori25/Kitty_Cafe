import { Header } from '../components/header.js';
import { Footer } from '../components/footer.js';
import { LocationSection } from '../components/location.js';
import { CommentsSection } from '../components/comments.js';
import { initTheme, bindThemeSwitcher } from './theme.js';
import { count, subscribe } from './store.js';
import { clearSession } from './auth.js';
import { addComment, listComments, starsHtml } from './comments.js';

initTheme();

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(iso) {
  try {
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  } catch {
    return iso;
  }
}

async function renderCommentsList() {
  const list = document.getElementById('comments-list');
  if (!list) return;
  list.innerHTML = '<p class="muted">Cargando comentarios…</p>';
  const items = await listComments();
  if (!items.length) {
    list.innerHTML =
      '<p class="muted">Todavía no hay comentarios. ¡Sé la primera persona en dejar uno!</p>';
    return;
  }
  list.innerHTML = items
    .map(
      (c) => `
    <article class="comment-card">
      <div class="comment-meta">
        <strong>${escapeHtml(c.name)}</strong>
        <span class="comment-stars" aria-label="${c.stars} de 5">${starsHtml(c.stars)}</span>
        <time datetime="${c.date}">${formatDate(c.date)}</time>
      </div>
      <p class="comment-text">${escapeHtml(c.text)}</p>
    </article>`
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  const headerEl = document.querySelector('#header');
  if (headerEl) headerEl.innerHTML = Header('inicio', '');

  const footerEl = document.querySelector('#footer');
  if (footerEl) footerEl.innerHTML = Footer();

  const loc = document.querySelector('#location-root');
  if (loc) loc.innerHTML = LocationSection();

  const com = document.querySelector('#comments-root');
  if (com) com.innerHTML = CommentsSection();

  bindThemeSwitcher();
  await renderCommentsList();

  const updateBadge = () => {
    document.querySelectorAll('[data-count]').forEach((el) => {
      el.textContent = count();
    });
  };
  subscribe(updateBadge);
  updateBadge();

  let stars = 5;
  const starBox = document.getElementById('c-stars');
  starBox?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-star]');
    if (!btn) return;
    stars = Number(btn.dataset.star);
    starBox.querySelectorAll('[data-star]').forEach((b) => {
      const on = Number(b.dataset.star) <= stars;
      b.setAttribute('aria-checked', String(Number(b.dataset.star) === stars));
      b.classList.toggle('on', on);
    });
  });
  starBox?.querySelectorAll('[data-star]').forEach((b) => {
    b.classList.toggle('on', Number(b.dataset.star) <= 5);
  });

  document.getElementById('comment-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = e.target.querySelector('.form-msg');
    const btn = e.target.querySelector('[type="submit"]');
    const name = e.target.name.value;
    const text = e.target.text.value;
    btn.disabled = true;
    if (msg) {
      msg.className = 'form-msg';
      msg.textContent = 'Publicando…';
    }
    try {
      await addComment({ name, stars, text });
      e.target.reset();
      stars = 5;
      starBox?.querySelectorAll('[data-star]').forEach((b) => {
        b.classList.toggle('on', Number(b.dataset.star) <= 5);
        b.setAttribute('aria-checked', String(Number(b.dataset.star) === 5));
      });
      await renderCommentsList();
      if (msg) {
        msg.className = 'form-msg ok';
        msg.textContent = '¡Gracias por tu comentario!';
      }
    } catch (err) {
      if (msg) {
        msg.className = 'form-msg error';
        msg.textContent = err.message;
      }
    } finally {
      btn.disabled = false;
    }
  });
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-cart]')) {
    e.preventDefault();
    location.href = 'productos.html#carrito';
  }
  if (e.target.closest('[data-logout]')) {
    clearSession();
    location.reload();
  }
});
