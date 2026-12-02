/**
 * Usuarios en memoria + seed de admin.
 * En producción: base de datos.
 */
import bcrypt from 'bcryptjs';

const users = new Map(); // email -> user

function seed() {
  if (users.size) return;
  const adminPass = process.env.ADMIN_PASSWORD || 'admin123';
  const hash = bcrypt.hashSync(adminPass, 10);
  users.set('admin@kittycafe.com', {
    id: 1,
    email: 'admin@kittycafe.com',
    name: 'Administrador',
    passwordHash: hash,
    role: 'admin',
    createdAt: new Date().toISOString()
  });
}

seed();

let nextId = 2;

export function findByEmail(email) {
  return users.get(String(email).toLowerCase().trim()) || null;
}

export function findById(id) {
  for (const u of users.values()) {
    if (u.id === Number(id)) return u;
  }
  return null;
}

export async function register({ email, password, name }) {
  const key = String(email).toLowerCase().trim();
  if (!key || !password || password.length < 6) {
    const err = new Error('Email y contraseña (mín. 6 caracteres) son obligatorios');
    err.status = 400;
    throw err;
  }
  if (users.has(key)) {
    const err = new Error('Ya existe una cuenta con ese email');
    err.status = 409;
    throw err;
  }
  const user = {
    id: nextId++,
    email: key,
    name: (name || key.split('@')[0]).trim(),
    passwordHash: await bcrypt.hash(password, 10),
    role: 'customer',
    createdAt: new Date().toISOString()
  };
  users.set(key, user);
  return publicUser(user);
}

export async function authenticate(email, password) {
  const user = findByEmail(email);
  if (!user) {
    const err = new Error('Email o contraseña incorrectos');
    err.status = 401;
    throw err;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error('Email o contraseña incorrectos');
    err.status = 401;
    throw err;
  }
  return publicUser(user);
}

export function publicUser(u) {
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

export function listUsers() {
  return [...users.values()].map(publicUser);
}
