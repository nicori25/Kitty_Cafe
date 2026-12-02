/**
 * Kitty Café API — sin dependencias (solo Node.js)
 * Uso:  node server-simple.mjs
 */
import http from 'node:http';
import { orderStatistics } from './src/statistics.js';
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dir = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3001);
const SECRET = process.env.JWT_SECRET || 'kitty-dev-secret-change-me';
const DATA = join(__dir, 'data');
mkdirSync(DATA, { recursive: true });

/* ---------- helpers ---------- */
const json = (res, status, body) => {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
  });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 200_000) {
        reject(new Error('body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
  });

const hash = (password, salt = randomBytes(16).toString('hex')) => {
  const h = scryptSync(password, salt, 32).toString('hex');
  return `${salt}:${h}`;
};

const verifyPass = (password, stored) => {
  const [salt, h] = stored.split(':');
  const check = scryptSync(password, salt, 32).toString('hex');
  try {
    return timingSafeEqual(Buffer.from(h, 'hex'), Buffer.from(check, 'hex'));
  } catch {
    return false;
  }
};

const b64url = (buf) =>
  Buffer.from(buf)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

const signToken = (payload) => {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(
    JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 3600 * 1000 })
  );
  const sig = b64url(
    createHmac('sha256', SECRET).update(`${header}.${body}`).digest()
  );
  return `${header}.${body}.${sig}`;
};

const verifyToken = (token) => {
  try {
    const [header, body, sig] = token.split('.');
    const expected = b64url(
      createHmac('sha256', SECRET).update(`${header}.${body}`).digest()
    );
    if (sig !== expected) return null;
    const payload = JSON.parse(Buffer.from(body.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

/* ---------- storage ---------- */
const load = (file, fallback) => {
  const p = join(DATA, file);
  if (!existsSync(p)) return fallback;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
};
const save = (file, data) => writeFileSync(join(DATA, file), JSON.stringify(data, null, 2));

let users = load('users.json', []);
let products = load('products.json', [
  { id: 1, name: 'Taza Clásica Hello Kitty', price: 3500, cat: 'Tazas', stock: 24, emoji: '☕', tint: '#ffc9b5', tag: 'Clásico', image: '', altImage: '', description: 'Taza de cerámica.', sizes: null },
  { id: 2, name: 'Remera Oversize Sanrio', price: 8900, cat: 'Remeras', stock: 15, emoji: '👚', tint: '#b8e0d2', tag: 'Nuevo', image: '', altImage: '', description: 'Algodón suave.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 3, name: 'Buzo Hoodie Rosa Pastel', price: 15400, cat: 'Buzos', stock: 8, emoji: '🧥', tint: '#e0c3fc', tag: 'Popular', image: '', altImage: '', description: 'Capucha y canguro.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 4, name: 'Tote Bag Canvas Kawaii', price: 5500, cat: 'Accesorios', stock: 22, emoji: '👜', tint: '#a8e6c8', tag: 'Tote', image: '', altImage: '', description: 'Bolso de tela.', sizes: null },
  { id: 5, name: 'Lámpara LED Silicona', price: 9900, cat: 'Hogar', stock: 9, emoji: '💡', tint: '#a8d4ff', tag: 'LED', image: '', altImage: '', description: 'Luz cálida.', sizes: null },
  { id: 6, name: 'Peluche Hello Kitty 25cm', price: 11900, cat: 'Peluches', stock: 17, emoji: '🧸', tint: '#ffb3d1', tag: 'Suave', image: '', altImage: '', description: 'Extra suave.', sizes: null }
]);
let orders = load('orders.json', []);
let comments = load('comments.json', [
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
]);
let nextUserId = users.reduce((m, u) => Math.max(m, u.id), 1) + 1;
let nextProductId = products.reduce((m, p) => Math.max(m, p.id), 0) + 1;
let nextOrderId = 1000 + orders.length;
let nextCommentId = comments.reduce((m, c) => Math.max(m, c.id), 0) + 1;

// seed admin
if (!users.find((u) => u.email === 'admin@kittycafe.com')) {
  users.push({
    id: 1,
    email: 'admin@kittycafe.com',
    name: 'Administrador',
    passwordHash: hash(process.env.ADMIN_PASSWORD || 'admin123'),
    role: 'admin',
    createdAt: new Date().toISOString()
  });
  nextUserId = Math.max(nextUserId, 2);
  save('users.json', users);
}

const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, role: u.role });

const authUser = (req) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  return users.find((u) => u.id === payload.sub) || null;
};

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    return json(res, 204, {});
  }

  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method || 'GET';

  try {
    if (method === 'GET' && path === '/api/health') {
      return json(res, 200, { ok: true, simple: true });
    }

    /* Auth */
    if (method === 'POST' && path === '/api/auth/register') {
      const body = await readBody(req);
      const email = String(body.email || '').toLowerCase().trim();
      const password = String(body.password || '');
      const name = String(body.name || email.split('@')[0]).trim();
      if (!email || password.length < 6) {
        return json(res, 400, { error: 'Email y contraseña (mín. 6) son obligatorios' });
      }
      if (users.find((u) => u.email === email)) {
        return json(res, 409, { error: 'Ya existe una cuenta con ese email' });
      }
      const user = {
        id: nextUserId++,
        email,
        name,
        passwordHash: hash(password),
        role: 'customer',
        createdAt: new Date().toISOString()
      };
      users.push(user);
      save('users.json', users);
      const pub = publicUser(user);
      return json(res, 201, { user: pub, token: signToken({ sub: user.id, email, role: user.role }) });
    }

    if (method === 'POST' && path === '/api/auth/login') {
      const body = await readBody(req);
      const email = String(body.email || '').toLowerCase().trim();
      const user = users.find((u) => u.email === email);
      if (!user || !verifyPass(String(body.password || ''), user.passwordHash)) {
        return json(res, 401, { error: 'Email o contraseña incorrectos' });
      }
      const pub = publicUser(user);
      return json(res, 200, { user: pub, token: signToken({ sub: user.id, email, role: user.role }) });
    }

    if (method === 'GET' && path === '/api/auth/me') {
      const u = authUser(req);
      if (!u) return json(res, 401, { error: 'No autenticado' });
      return json(res, 200, { user: publicUser(u) });
    }

    /* Products public */
    if (method === 'GET' && path === '/api/products') {
      return json(res, 200, { products });
    }
    if (method === 'GET' && path.startsWith('/api/products/')) {
      const id = Number(path.split('/').pop());
      const p = products.find((x) => x.id === id);
      if (!p) return json(res, 404, { error: 'Producto no encontrado' });
      return json(res, 200, p);
    }

    /* Admin products */
    if (path.startsWith('/api/admin/')) {
      const u = authUser(req);
      if (!u) return json(res, 401, { error: 'No autenticado' });
      if (u.role !== 'admin') return json(res, 403, { error: 'Solo administradores' });

      if (method === 'GET' && path === '/api/admin/statistics') {
        return json(res, 200, orderStatistics(orders, products));
      }

      if (method === 'GET' && path === '/api/admin/users') {
        return json(res, 200, { users: users.map(publicUser) });
      }

      if (method === 'POST' && path === '/api/admin/products') {
        const body = await readBody(req);
        const p = {
          id: nextProductId++,
          name: String(body.name || 'Sin nombre'),
          price: Number(body.price) || 0,
          cat: String(body.cat || 'Accesorios'),
          stock: Number(body.stock) || 0,
          emoji: body.emoji || '🎀',
          tint: body.tint || '#ffe4ec',
          tag: body.tag || null,
          image: body.image || '',
          altImage: body.altImage || '',
          description: body.description || '',
          sizes: Array.isArray(body.sizes) ? body.sizes : null
        };
        products.push(p);
        save('products.json', products);
        return json(res, 201, p);
      }

      if (method === 'PUT' && path.startsWith('/api/admin/products/')) {
        const id = Number(path.split('/').pop());
        const idx = products.findIndex((x) => x.id === id);
        if (idx < 0) return json(res, 404, { error: 'Producto no encontrado' });
        const body = await readBody(req);
        products[idx] = { ...products[idx], ...body, id };
        save('products.json', products);
        return json(res, 200, products[idx]);
      }

      if (method === 'DELETE' && path.startsWith('/api/admin/products/')) {
        const id = Number(path.split('/').pop());
        const before = products.length;
        products = products.filter((x) => x.id !== id);
        if (products.length === before) return json(res, 404, { error: 'Producto no encontrado' });
        save('products.json', products);
        return json(res, 200, { ok: true });
      }
    }

    /* Comments */
    if (method === 'GET' && path === '/api/comments') {
      const sorted = [...comments].sort((a, b) => (a.date < b.date ? 1 : -1));
      return json(res, 200, { comments: sorted });
    }

    if (method === 'POST' && path === '/api/comments') {
      const body = await readBody(req);
      const name = String(body.name || 'Anónimo').trim().slice(0, 40);
      const text = String(body.text || '').trim().slice(0, 400);
      const stars = Math.min(5, Math.max(1, Number(body.stars) || 5));
      if (!text) {
        return json(res, 400, { error: 'Escribí un comentario' });
      }
      const item = {
        id: nextCommentId++,
        name: name || 'Anónimo',
        stars,
        text,
        date: new Date().toISOString().slice(0, 10)
      };
      comments.push(item);
      save('comments.json', comments);
      return json(res, 201, item);
    }

    if (method === 'DELETE' && path.startsWith('/api/comments/')) {
      const u = authUser(req);
      if (!u || u.role !== 'admin') {
        return json(res, 403, { error: 'Solo administradores' });
      }
      const id = Number(path.split('/').pop());
      const before = comments.length;
      comments = comments.filter((c) => c.id !== id);
      if (comments.length === before) {
        return json(res, 404, { error: 'Comentario no encontrado' });
      }
      save('comments.json', comments);
      return json(res, 200, { ok: true });
    }

    /* Orders */
    if (method === 'POST' && path === '/api/orders') {
      const body = await readBody(req);
      if (!body.email || !body.items?.length) {
        return json(res, 400, { error: 'Datos de pedido incompletos' });
      }
      const order = {
        orderId: String(++nextOrderId),
        ...body,
        createdAt: new Date().toISOString()
      };
      orders.push(order);
      save('orders.json', orders);
      console.log('\n[PEDIDO]', order.orderId, order.email, 'total:', order.total);
      console.log('(MAIL_DRY_RUN) Email de confirmación simulado\n');
      return json(res, 201, {
        orderId: order.orderId,
        emailSent: false,
        dryRun: true,
        message: 'Pedido creado (email en modo dry-run)'
      });
    }

    if (method === 'GET' && path.startsWith('/api/orders/')) {
      const id = path.split('/').pop();
      const o = orders.find((x) => x.orderId === id);
      if (!o) return json(res, 404, { error: 'Pedido no encontrado' });
      return json(res, 200, o);
    }

    json(res, 404, { error: 'Ruta no encontrada' });
  } catch (err) {
    console.error(err);
    json(res, 500, { error: err.message || 'Error interno' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\nKitty Café API (simple) → http://localhost:${PORT}`);
  console.log(`Admin: admin@kittycafe.com / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
  console.log(`Probá: curl http://localhost:${PORT}/api/health\n`);
});
