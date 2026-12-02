/**
 * Lógica de pedidos (en memoria para demo).
 * En producción: persistir en DB.
 */
import { sendOrderConfirmation } from './mail.js';
import { orderStatistics } from './statistics.js';

const orders = new Map();
let seq = 1000;

export async function createOrder(body) {
  const { email, customerName, items, total, cardLast4 } = body || {};

  if (!email || !customerName || !Array.isArray(items) || !items.length) {
    const err = new Error('Datos de pedido incompletos');
    err.status = 400;
    throw err;
  }

  if (typeof total !== 'number' || total <= 0) {
    const err = new Error('Total inválido');
    err.status = 400;
    throw err;
  }

  const orderId = String(++seq);
  const order = {
    orderId,
    email: String(email).trim(),
    customerName: String(customerName).trim(),
    items: items.map((i) => ({
      id: i.id,
      name: i.name,
      price: i.price,
      qty: i.qty,
      size: i.size || null
    })),
    total,
    cardLast4: cardLast4 || null,
    createdAt: new Date().toISOString()
  };

  orders.set(orderId, order);

  const mailResult = await sendOrderConfirmation(order);

  return {
    orderId,
    emailSent: Boolean(mailResult.sent),
    dryRun: Boolean(mailResult.dryRun),
    order
  };
}

export function getOrder(id) {
  return orders.get(String(id)) || null;
}

export function getOrderStatistics(products) {
  return orderStatistics(orders.values(), products);
}
