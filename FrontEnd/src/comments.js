/**
 * Comentarios / reseñas — API backend con fallback a localStorage.
 */
const KEY = 'kitty-comments';
const API = () => window.KITTY_API_URL || 'http://localhost:3001';

const SEED = [
  {
    id: 1,
    name: 'Lucía M.',
    stars: 5,
    text: 'Llegó todo hermoso y rapidísimo. El peluche es más suave de lo que esperaba 🎀',
    date: '2026-11-12'
  },
  {
    id: 2,
    name: 'Sofi R.',
    stars: 5,
    text: 'Compré la tote bag y el set de stickers. Calidad genial y el packaging es re kawaii.',
    date: '2026-11-18'
  },
  {
    id: 3,
    name: 'Valen P.',
    stars: 4,
    text: 'Muy linda la remera oversize. Tardó un poquito el envío pero valió la pena.',
    date: '2026-11-22'
  }
];

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(SEED));
      return [...SEED];
    }
    return JSON.parse(raw);
  } catch {
    return [...SEED];
  }
}

function writeLocal(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function starsHtml(n) {
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

/** Lista comentarios desde el backend; si falla, usa localStorage */
export async function listComments() {
  try {
    const res = await fetch(`${API()}/api/comments`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    const list = data.comments || [];
    writeLocal(list);
    return list;
  } catch {
    return readLocal().sort((a, b) => (a.date < b.date ? 1 : -1));
  }
}

/** Publica en el backend; si falla, guarda en localStorage */
export async function addComment({ name, stars, text }) {
  const payload = {
    name: String(name || 'Anónimo').trim().slice(0, 40),
    stars: Math.min(5, Math.max(1, Number(stars) || 5)),
    text: String(text || '').trim().slice(0, 400)
  };
  if (!payload.text) throw new Error('Escribí un comentario');

  try {
    const res = await fetch(`${API()}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo publicar');
    const list = readLocal();
    list.push(data);
    writeLocal(list);
    return data;
  } catch (err) {
    // Fallback offline
    if (err.message && !err.message.includes('Failed') && !err.message.includes('fetch') && !err.message.includes('Network')) {
      // error de validación del server
      if (!String(err.message).includes('conectar') && !String(err).includes('Failed to fetch')) {
        // still try local if network
      }
    }
    // Network / backend down → local
    const isNetwork =
      err instanceof TypeError ||
      /failed to fetch|network|conectar/i.test(String(err.message || err));
    if (!isNetwork && err.message === 'Escribí un comentario') throw err;
    if (!isNetwork && err.message && !/HTTP|fetch|network|conectar/i.test(err.message)) {
      throw err;
    }

    const list = readLocal();
    const item = {
      id: Date.now(),
      ...payload,
      name: payload.name || 'Anónimo',
      date: new Date().toISOString().slice(0, 10)
    };
    list.push(item);
    writeLocal(list);
    return item;
  }
}

/** Borrar (solo admin, requiere token) */
export async function deleteComment(id, token) {
  const res = await fetch(`${API()}/api/comments/${id}`, {
    method: 'DELETE',
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'No se pudo borrar');
  return data;
}
