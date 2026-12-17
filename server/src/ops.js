import { Router } from "express";
import jwt from "jsonwebtoken";

const fail = (message, status = 400) => { throw Object.assign(new Error(message), { status }); };
const str = (v) => String(v ?? "").trim();
const need = (v) => str(v) || fail("Please fill in all required fields");
const num = (v) => (str(v) !== "" && Number(v) >= 0 && Number(v) < 1e9 ? Number(v) : fail("Please check the numbers"));
const date = (v) => (isNaN(Date.parse(v)) ? fail("Please check the date") : new Date(v));

const specs = {
  suppliers: ["supplier", (b) => ({ name: need(b.name), phone: str(b.phone) })],
  ingredients: ["ingredient", (b) => ({ name: need(b.name), unit: need(b.unit), cost: num(b.cost), stock: num(b.stock),
    reorderLevel: num(b.reorderLevel), supplierId: Number(b.supplierId) || null })],
  staff: ["staff", (b) => ({ name: need(b.name), role: need(b.role), phone: str(b.phone), salary: num(b.salary),
    hireDate: date(b.hireDate), status: need(b.status) })]
};

export default function opsRouter(db) {
  const router = Router();
  const safe = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
    if (e.status) return res.status(e.status).json({ error: e.message });
    if (e.code === "P2002") return res.status(400).json({ error: "That name already exists" });
    next(e);
  });
  const auth = (ownerOnly) => safe(async (req, res, next) => {
    let id;
    try { id = jwt.verify((req.headers.authorization || "").slice(7), process.env.JWT_SECRET).id; }
    catch { fail("Please sign in", 401); }
    const user = await db.user.findUnique({ where: { id } });
    if (!user) fail("Please sign in", 401);
    if (ownerOnly && user.role !== "OWNER") fail("Owner only", 403);
    next();
  });

  for (const [path, [model, read]] of Object.entries(specs)) {
    router.get("/" + path, auth(path === "staff"), safe(async (req, res) =>
      res.json(await db[model].findMany({ orderBy: { name: "asc" } }))));
    router.post("/" + path, auth(true), safe(async (req, res) =>
      res.json(await db[model].create({ data: read(req.body) }))));
    router.put("/" + path + "/:id", auth(true), safe(async (req, res) =>
      res.json(await db[model].update({ where: { id: Number(req.params.id) }, data: read(req.body) }))));
    router.delete("/" + path + "/:id", auth(true), safe(async (req, res) =>
      res.json(await db[model].delete({ where: { id: Number(req.params.id) } }))));
  }

  router.get("/sales", auth(), safe(async (req, res) =>
    res.json(await db.sale.findMany({ orderBy: { id: "desc" }, take: 30 }))));
  router.post("/sales", auth(), safe(async (req, res) => {
    const { items, payment, note } = req.body;
    if (!Array.isArray(items) || !items.length) fail("The cart is empty");
    res.json(await db.$transaction(async (tx) => {
      const lines = []; let cents = 0;
      for (const { id, qty } of items) {
        if (!Number.isInteger(qty) || qty < 1) fail("Please check the quantities");
        const done = await tx.product.updateMany({ where: { id, active: true, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (!done.count) fail("Not enough stock for one of the items");
        const p = await tx.product.findUnique({ where: { id } });
        lines.push({ name: p.name, qty, price: Number(p.price) });
        cents += Math.round(Number(p.price) * 100) * qty;
      }
      return tx.sale.create({ data: { items: lines, total: cents / 100, payment: need(payment), note: str(note) } });
    }));
  }));

  router.get("/orders", auth(), safe(async (req, res) =>
    res.json(await db.order.findMany({ orderBy: { dueDate: "asc" } }))));
  router.post("/orders", auth(), safe(async (req, res) => {
    const b = req.body;
    if (!Array.isArray(b.items) || !b.items.length) fail("Add at least one item");
    const items = b.items.map((i) => ({ name: need(i.name), qty: num(i.qty) || fail("Quantity must be above 0"), price: num(i.price) }));
    const total = Math.round(items.reduce((s, i) => s + i.qty * i.price, 0) * 100) / 100;
    const deposit = num(b.deposit);
    if (deposit > total) fail("Deposit is more than the total");
    res.json(await db.order.create({ data: { customer: need(b.customer), phone: str(b.phone), dueDate: date(b.dueDate), deposit, items, total, note: str(b.note) } }));
  }));
  router.put("/orders/:id", auth(), safe(async (req, res) => {
    if (!["New", "In progress", "Ready", "Delivered", "Cancelled"].includes(req.body.status)) fail("Unknown status");
    res.json(await db.order.update({ where: { id: Number(req.params.id) }, data: { status: req.body.status } }));
  }));
  return router;
}