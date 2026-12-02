# Kitty Café — Frontend

Tienda Hello Kitty con estética rosa pastel, temas, vista rápida, carrito y checkout animado.

## Estructura

```
FrontEnd/
├── index.html
├── productos.html
├── checkout.html          ← pago + tarjeta 3D
├── assets/products/       ← tus imágenes (ver README.txt)
├── components/
│   ├── header.js
│   ├── productCard.js     ← quick view
│   ├── cartDrawer.js      ← barra envío gratis
│   ├── checkoutCard.js    ← animación de tarjeta
│   └── footer.js
└── src/
    ├── style/main.css
    ├── theme.js
    ├── store.js
    ├── data/products.js   ← catálogo (marcadores para imágenes)
    ├── main.js
    ├── productos.js
    └── checkout.js        ← llama al backend /api/orders
```

## Temas

Pastel (default) · Clásico · Nocturno — switcher en el header.

## Checkout

1. Agregá productos al carrito.
2. "Finalizar compra" → `checkout.html`.
3. Completá email + datos de tarjeta (formato automático, flip al CVV, badge al completar).
4. El formulario hace `POST` a `http://localhost:3001/api/orders` (configurable con `window.KITTY_API_URL`).

## Imágenes propias

En cada producto de `src/data/products.js` reemplazá:

```js
image: "./assets/products/mi-foto.jpg",
altImage: "./assets/products/mi-foto-alt.jpg",
```

## Probar frontend

```bash
npx serve .
# o
python -m http.server 8080
```

Backend: ver carpeta `../Backend`.

## Cuenta y Admin

- `cuenta.html` — Ingresar / Registrarme
- `admin.html` — Panel (productos CRUD + usuarios), solo rol `admin`
- Header muestra nombre, botón Admin y Salir cuando hay sesión

Credenciales demo admin: `admin@kittycafe.com` / `admin123`  
El backend debe estar corriendo en el puerto 3001.
