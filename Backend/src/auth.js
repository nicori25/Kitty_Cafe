/**
 * JWT helpers y middleware de autenticación.
 */
import jwt from 'jsonwebtoken';
import { findById, publicUser } from './users.js';

const SECRET = process.env.JWT_SECRET || 'kitty-dev-secret-change-me';
const EXPIRES = process.env.JWT_EXPIRES || '7d';

export function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    SECRET,
    { expiresIn: EXPIRES }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

/** Middleware: requiere token válido */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'No autenticado' });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Sesión inválida o expirada' });
  }
  const user = findById(payload.sub);
  if (!user) {
    return res.status(401).json({ error: 'Usuario no encontrado' });
  }
  req.user = publicUser(user);
  next();
}

/** Middleware: requiere rol admin */
export function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Solo administradores' });
    }
    next();
  });
}
