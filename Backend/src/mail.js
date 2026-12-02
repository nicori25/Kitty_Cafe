/**
 * Envío de emails de confirmación de pedido.
 * Configuración vía variables de entorno (ver .env.example).
 */
import nodemailer from 'nodemailer';

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR');
}

export function createTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const secure = String(process.env.SMTP_SECURE || 'false') === 'true';

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass }
  });
}

export function buildOrderEmail({ orderId, email, customerName, items, total }) {
  const lines = items
    .map(
      (i) =>
        `  • ${i.qty}× ${i.name}${i.size ? ` (${i.size})` : ''} — ${fmt(i.price * i.qty)}`
    )
    .join('\n');

  const text = `
¡Hola ${customerName}!

Gracias por tu compra en Kitty Café 🎀

Pedido: #${orderId}
Email: ${email}

Resumen:
${lines}

Total: ${fmt(total)}

Te avisaremos cuando despachemos tu pedido.
Si tenés dudas, respondé a este correo.

Con cariño,
El equipo de Kitty Café
`.trim();

  const rows = items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #f3d5e0">${i.qty}× ${escapeHtml(i.name)}${i.size ? ` <small>(${escapeHtml(i.size)})</small>` : ''}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #f3d5e0;text-align:right">${fmt(i.price * i.qty)}</td>
        </tr>`
    )
    .join('');

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:system-ui,sans-serif;background:#fff5f8;color:#3d2a3a;padding:24px">
  <div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #f3d5e0">
    <h1 style="margin:0 0 8px;font-size:1.5rem">¡Gracias por tu compra! 🎀</h1>
    <p style="color:#8a6f7e">Hola <strong>${escapeHtml(customerName)}</strong>, recibimos tu pedido <strong>#${escapeHtml(String(orderId))}</strong>.</p>
    <table style="width:100%;border-collapse:collapse;margin:20px 0">${rows}</table>
    <p style="font-size:1.2rem;font-weight:700;text-align:right">Total: ${fmt(total)}</p>
    <p style="color:#8a6f7e;font-size:.9rem;margin-top:24px">Te avisaremos cuando despachemos. Cualquier duda, respondé este correo.</p>
    <p style="margin-top:16px">Con cariño,<br><strong>Kitty Café</strong></p>
  </div>
</body>
</html>`.trim();

  return { text, html };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Envía el mail de confirmación.
 * Si MAIL_DRY_RUN=true o no hay SMTP, solo loguea y devuelve { sent: false, dryRun: true }.
 */
export async function sendOrderConfirmation(order) {
  const dryRun = String(process.env.MAIL_DRY_RUN || 'false') === 'true';
  const from = process.env.MAIL_FROM || 'Kitty Café <noreply@kittycafe.example>';
  const { text, html } = buildOrderEmail(order);
  const subject = `Confirmación de pedido #${order.orderId} — Kitty Café`;

  if (dryRun) {
    console.log('\n[MAIL_DRY_RUN] No se envía email real.\n');
    console.log('To:', order.email);
    console.log('Subject:', subject);
    console.log(text);
    console.log('');
    return { sent: false, dryRun: true };
  }

  const transport = createTransport();
  if (!transport) {
    console.warn('[mail] SMTP no configurado. Definí SMTP_HOST, SMTP_USER, SMTP_PASS.');
    return { sent: false, dryRun: false, reason: 'smtp_not_configured' };
  }

  await transport.sendMail({
    from,
    to: order.email,
    subject,
    text,
    html
  });

  return { sent: true, dryRun: false };
}
