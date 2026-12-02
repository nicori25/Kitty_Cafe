/**
 * Comentarios de la tienda (archivo JSON en data/).
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
mkdirSync(DATA, { recursive: true });
const FILE = join(DATA, 'comments.json');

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

function load() {
  if (!existsSync(FILE)) {
    writeFileSync(FILE, JSON.stringify(SEED, null, 2));
    return [...SEED];
  }
  try {
    return JSON.parse(readFileSync(FILE, 'utf8'));
  } catch {
    return [...SEED];
  }
}

function save(list) {
  writeFileSync(FILE, JSON.stringify(list, null, 2));
}

let comments = load();
let nextId = comments.reduce((m, c) => Math.max(m, c.id), 0) + 1;

export function listComments() {
  return [...comments].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function addComment({ name, stars, text }) {
  const item = {
    id: nextId++,
    name: String(name || 'Anónimo').trim().slice(0, 40) || 'Anónimo',
    stars: Math.min(5, Math.max(1, Number(stars) || 5)),
    text: String(text || '').trim().slice(0, 400),
    date: new Date().toISOString().slice(0, 10)
  };
  if (!item.text) {
    const err = new Error('Escribí un comentario');
    err.status = 400;
    throw err;
  }
  comments.push(item);
  save(comments);
  return item;
}

export function deleteComment(id) {
  const before = comments.length;
  comments = comments.filter((c) => c.id !== Number(id));
  if (comments.length === before) return false;
  save(comments);
  return true;
}
