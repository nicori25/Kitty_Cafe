# Kitty Café — Backend

API mínima para registrar pedidos y enviar el email de confirmación.

## Estructura

```
Backend/
├── .env.example      # Plantilla de variables de entorno
├── package.json
├── README.md
└── src/
    ├── server.js     # Express: rutas y arranque
    ├── orders.js     # Crear / obtener pedidos
    └── mail.js       # Nodemailer + plantilla HTML/texto
```

## Configuración

```bash
cp .env.example .env
# Editá .env con tu SMTP real
npm install
npm start
```

### Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `PORT` | Puerto del API (default `3001`) |
| `FRONTEND_ORIGIN` | Origen permitido por CORS |
| `SMTP_HOST` | Host SMTP |
| `SMTP_PORT` | Puerto (587 / 465) |
| `SMTP_SECURE` | `true` si usás 465 |
| `SMTP_USER` / `SMTP_PASS` | Credenciales |
| `MAIL_FROM` | Remitente visible |
| `MAIL_DRY_RUN` | `true` = no envía, imprime en consola |

## Endpoints

- `GET /api/health` — estado y flags de mail
- `POST /api/orders` — body JSON con `email`, `customerName`, `items[]`, `total`
- `GET /api/orders/:id` — detalle del pedido

El frontend (`checkout.js`) apunta por defecto a `http://localhost:3001`.
Podés sobreescribir con `window.KITTY_API_URL` antes de cargar el script.

## Auth y Admin

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registro cliente |
| POST | `/api/auth/login` | Login → `{ user, token }` |
| GET | `/api/auth/me` | Usuario actual (Bearer) |
| GET | `/api/products` | Listado público |
| POST/PUT/DELETE | `/api/admin/products` | CRUD (solo admin) |
| GET | `/api/admin/users` | Usuarios (solo admin) |

Admin por defecto: `admin@kittycafe.com` / `admin123`  
(cambiar con `ADMIN_PASSWORD` y `JWT_SECRET` en `.env`)
