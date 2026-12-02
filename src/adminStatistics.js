import { fmt } from '../components/productCard.js';

const periods = { day: 'Día', month: 'Mes', year: 'Año' };
const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
const dateFormat = new Intl.DateTimeFormat('es-AR', {
  timeZone: 'America/Argentina/Buenos_Aires',
  dateStyle: 'short',
  timeStyle: 'short'
});

export function renderStatistics(panel, { orderCount, series, units, inventory, recent }) {
  const totals = Object.values(series).map((values) => fmt(values.reduce((sum, value) => sum + value, 0)));
  const metrics = [['Hoy', totals[0]], ['Este mes', totals[1]], ['Este año', totals[2]], ['Unidades vendidas', units]];
  panel.innerHTML = `
    <h2>Estadísticas</h2>
    <p class="muted">${orderCount} pedidos · ${inventory.length} productos</p>
    <dl class="admin-stats-metrics">
      ${metrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
    </dl>
    <section class="admin-stats-section">
      <h3>Importe de pedidos</h3>
      <div class="admin-stats-filters" role="group" aria-label="Período">
        ${Object.entries(periods).map(([period, label]) => `
          <button type="button" class="btn ghost" data-period="${period}">${label}</button>`).join('')}
      </div>
      <div class="admin-stats-chart" aria-live="polite"></div>
    </section>
    <section class="admin-stats-section">
      <h3>Inventario</h3>
      <label>Ordenar por
        <select class="admin-stats-sort">
          <option value="most">Más vendidos</option>
          <option value="least">Menos vendidos</option>
          <option value="stock">Menor stock</option>
        </select>
      </label>
      <div class="admin-stats-table">
        <table class="admin-table">
          <thead><tr><th>Producto</th><th>Categoría</th><th>Stock</th><th>Vendidos</th></tr></thead>
          <tbody data-inventory></tbody>
        </table>
      </div>
    </section>
    <section class="admin-stats-section">
      <h3>Últimos pedidos</h3>
      <div class="admin-stats-table">
        <table class="admin-table">
          <thead><tr><th>Pedido</th><th>Fecha</th><th>Total</th></tr></thead>
          <tbody data-recent></tbody>
        </table>
      </div>
    </section>`;

  const chart = panel.querySelector('.admin-stats-chart');
  const filters = [...panel.querySelectorAll('[data-period]')];
  function showPeriod(period) {
    for (const button of filters) {
      button.setAttribute('aria-pressed', String(button.dataset.period === period));
    }
    drawChart(chart, series[period], period);
  }
  for (const button of filters) {
    button.addEventListener('click', () => showPeriod(button.dataset.period));
  }
  showPeriod('day');

  const sort = panel.querySelector('.admin-stats-sort');
  const inventoryBody = panel.querySelector('[data-inventory]');
  const comparisons = {
    most: (a, b) => b.sold - a.sold,
    least: (a, b) => a.sold - b.sold,
    stock: (a, b) => a.stock - b.stock
  };
  function showInventory() {
    const rows = inventory.slice().sort(comparisons[sort.value]);
    fillTable(inventoryBody, rows.map((p) => [p.name, p.cat, p.stock, p.sold]), 4, 'Sin productos');
  }
  sort.addEventListener('change', showInventory);
  showInventory();

  fillTable(panel.querySelector('[data-recent]'),
    recent.map((order) => [order.id, dateFormat.format(new Date(order.date)), fmt(order.total)]),
    3, 'Sin pedidos');
}

function drawChart(chart, values, period) {
  const maximum = Math.max(...values);
  if (!maximum) {
    chart.innerHTML = '<p class="muted">Sin importes registrados en este período.</p>';
    return;
  }
  const width = 600;
  const columnWidth = width / values.length;
  const step = Math.ceil(values.length / 12);
  const bars = values.map((value, index) => {
    const label = period === 'day' ? `${index} h` : period === 'month' ? index + 1 : months[index];
    const height = value / maximum * 135;
    const x = columnWidth * (index + 0.5);
    return `
      <rect x="${x - columnWidth * 0.35}" y="${140 - height}" width="${columnWidth * 0.7}" height="${height}" rx="2">
        <title>${label} · ${fmt(value)}</title>
      </rect>
      ${index % step === 0 ? `<text x="${x}" y="157" text-anchor="middle">${label}</text>` : ''}`;
  }).join('');

  chart.innerHTML = `
    <p class="muted">Total del período <strong>${fmt(values.reduce((sum, value) => sum + value, 0))}</strong></p>
    <svg viewBox="0 0 ${width} 165" role="img" aria-label="Importes por ${{ day: 'hora', month: 'día', year: 'mes' }[period]}">
      <line x1="0" x2="${width}" y1="140" y2="140"></line>
      ${bars}
    </svg>`;
}

function fillTable(body, rows, columns, empty) {
  body.replaceChildren();
  if (!rows.length) {
    const cell = body.insertRow().insertCell();
    cell.colSpan = columns;
    cell.textContent = empty;
    return;
  }
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value ?? '';
  }
}
