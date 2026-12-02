/**
 * Catálogo en memoria (editable desde el admin).
 * Se inicializa con el listado del frontend; el admin puede CRUD.
 */
const seed = [
  { id: 1, name: 'Taza Clásica Hello Kitty', price: 3500, cat: 'Tazas', stock: 24, emoji: '☕', tint: '#ffc9b5', tag: 'Clásico', image: '', altImage: '', description: 'Taza de cerámica blanca.', sizes: null },
  { id: 2, name: 'Remera Oversize Sanrio', price: 8900, cat: 'Remeras', stock: 15, emoji: '👚', tint: '#b8e0d2', tag: 'Nuevo', image: '', altImage: '', description: 'Algodón suave.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 3, name: 'Buzo Hoodie Rosa Pastel', price: 15400, cat: 'Buzos', stock: 8, emoji: '🧥', tint: '#e0c3fc', tag: 'Popular', image: '', altImage: '', description: 'Capucha y bolsillo canguro.', sizes: ['S', 'M', 'L', 'XL'] },
  { id: 4, name: 'Tote Bag Canvas Kawaii', price: 5500, cat: 'Accesorios', stock: 22, emoji: '👜', tint: '#a8e6c8', tag: 'Tote', image: '', altImage: '', description: 'Bolso de tela resistente.', sizes: null },
  { id: 5, name: 'Lámpara LED Silicona', price: 9900, cat: 'Hogar', stock: 9, emoji: '💡', tint: '#a8d4ff', tag: 'LED', image: '', altImage: '', description: 'Luz cálida táctil.', sizes: null },
  { id: 6, name: 'Peluche Hello Kitty 25cm', price: 11900, cat: 'Peluches', stock: 17, emoji: '🧸', tint: '#ffb3d1', tag: 'Suave', image: '', altImage: '', description: 'Textura extra suave.', sizes: null }
];

let products = seed.map((p) => ({ ...p }));
let nextId = Math.max(...products.map((p) => p.id)) + 1;

export function listProducts() {
  return products.map((p) => ({ ...p }));
}

export function getProduct(id) {
  return products.find((p) => p.id === Number(id)) || null;
}

export function createProduct(data) {
  const p = normalize(data, nextId++);
  products.push(p);
  return { ...p };
}

export function updateProduct(id, data) {
  const idx = products.findIndex((p) => p.id === Number(id));
  if (idx < 0) return null;
  products[idx] = normalize({ ...products[idx], ...data, id: Number(id) }, Number(id));
  return { ...products[idx] };
}

export function deleteProduct(id) {
  const before = products.length;
  products = products.filter((p) => p.id !== Number(id));
  return products.length < before;
}

function normalize(data, id) {
  return {
    id,
    name: String(data.name || 'Sin nombre').trim(),
    price: Number(data.price) || 0,
    cat: String(data.cat || 'Accesorios').trim(),
    stock: Number(data.stock) || 0,
    emoji: data.emoji || '🎀',
    tint: data.tint || '#ffe4ec',
    tag: data.tag || null,
    image: data.image || '',
    altImage: data.altImage || '',
    description: data.description || '',
    sizes: Array.isArray(data.sizes) ? data.sizes : data.sizes ? String(data.sizes).split(',').map((s) => s.trim()).filter(Boolean) : null
  };
}
