/**
 * API Kitty Café
 * - Auth: register / login / me
 * - Orders + email
 * - Admin products CRUD
 */
import { createRequire } from "module";
const require = createRequire(import.meta.url);
try {
  require("dotenv").config();
} catch {
  /* sin .env sigue con defaults */
}

import express from "express";
import cors from "cors";
import { createOrder, getOrder, getOrderStatistics } from "./orders.js";
import { register, authenticate, listUsers } from "./users.js";
import { signToken, requireAuth, requireAdmin } from "./auth.js";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "./productsStore.js";
import { listComments, addComment, deleteComment } from "./commentsStore.js";

const app = express();
const PORT = Number(process.env.PORT || 3001);

// CORS permisivo en desarrollo (Failed to fetch suele ser CORS o API caído)
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    mailDryRun: String(process.env.MAIL_DRY_RUN || "false") === "true",
    smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER),
  });
});

/* ---------- Auth ---------- */
app.post("/api/auth/register", async (req, res) => {
  try {
    const user = await register(req.body || {});
    const token = signToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const user = await authenticate(email, password);
    const token = signToken(user);
    res.json({ user, token });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

/* ---------- Products (público lectura) ---------- */
app.get("/api/products", (_req, res) => {
  res.json({ products: listProducts() });
});

app.get("/api/products/:id", (req, res) => {
  const p = getProduct(req.params.id);
  if (!p) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(p);
});

/* ---------- Admin products ---------- */
app.post("/api/admin/products", requireAdmin, (req, res) => {
  const p = createProduct(req.body || {});
  res.status(201).json(p);
});

app.put("/api/admin/products/:id", requireAdmin, (req, res) => {
  const p = updateProduct(req.params.id, req.body || {});
  if (!p) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(p);
});

app.delete("/api/admin/products/:id", requireAdmin, (req, res) => {
  const ok = deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: "Producto no encontrado" });
  res.json({ ok: true });
});

app.get("/api/admin/statistics", requireAdmin, (_req, res) => {
  res.json(getOrderStatistics(listProducts()));
});

app.get("/api/admin/users", requireAdmin, (_req, res) => {
  res.json({ users: listUsers() });
});


/* ---------- Comments ---------- */
app.get("/api/comments", (_req, res) => {
  res.json({ comments: listComments() });
});

app.post("/api/comments", (req, res) => {
  try {
    const item = addComment(req.body || {});
    res.status(201).json(item);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.delete("/api/comments/:id", requireAdmin, (req, res) => {
  const ok = deleteComment(req.params.id);
  if (!ok) return res.status(404).json({ error: "Comentario no encontrado" });
  res.json({ ok: true });
});

/* ---------- Orders ---------- */
app.post("/api/orders", async (req, res) => {
  try {
    const result = await createOrder(req.body);
    res.status(201).json({
      orderId: result.orderId,
      emailSent: result.emailSent,
      dryRun: result.dryRun,
      message: result.emailSent
        ? "Pedido creado y email enviado"
        : result.dryRun
          ? "Pedido creado (email en modo dry-run)"
          : "Pedido creado; email no enviado (revisá SMTP)",
    });
  } catch (err) {
    const status = err.status || 500;
    console.error("[orders]", err.message);
    res.status(status).json({ error: err.message || "Error interno" });
  }
});

app.get("/api/orders/:id", (req, res) => {
  const order = getOrder(req.params.id);
  if (!order) return res.status(404).json({ error: "Pedido no encontrado" });
  res.json(order);
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Kitty Café API → http://localhost:${PORT}`);
  console.log(
    `Admin: admin@kittycafe.com / ${process.env.ADMIN_PASSWORD || "admin123"}`
  );
});
