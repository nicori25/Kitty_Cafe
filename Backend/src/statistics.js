const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Argentina/Buenos_Aires',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  hourCycle: 'h23'
});

function dateParts(date) {
  return calendar.format(date).match(/\d+/g).map(Number);
}

function amount(value) {
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

export function orderStatistics(orders, products, now = new Date()) {
  const [year, month, day] = dateParts(now);
  const series = {
    day: Array(24).fill(0),
    month: Array(new Date(Date.UTC(year, month, 0)).getUTCDate()).fill(0),
    year: Array(12).fill(0)
  };
  const sold = new Map();
  const recent = [];
  let units = 0;
  let orderCount = 0;

  for (const order of orders) {
    orderCount++;
    const total = amount(order.total);
    const date = new Date(order.createdAt);
    if (Number.isFinite(date.getTime())) {
      const [orderYear, orderMonth, orderDay, hour] = dateParts(date);
      if (orderYear === year) {
        series.year[orderMonth - 1] += total;
        if (orderMonth === month) {
          series.month[orderDay - 1] += total;
          if (orderDay === day) series.day[hour] += total;
        }
      }
      recent.push({
        id: String(order.orderId ?? ''),
        date: date.toISOString(),
        total
      });
    }
    for (const item of Array.isArray(order.items) ? order.items : []) {
      const quantity = amount(item?.qty);
      if (!quantity) continue;
      const id = String(item.id);
      units += quantity;
      sold.set(id, (sold.get(id) ?? 0) + quantity);
    }
  }

  return {
    orderCount,
    series,
    units,
    inventory: products.map(({ id, name, cat, stock }) => ({
      name, cat, stock: amount(stock), sold: sold.get(String(id)) ?? 0
    })),
    recent: recent.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20)
  };
}
