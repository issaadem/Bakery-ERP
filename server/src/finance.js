import { Router } from "express";
import jwt from "jsonwebtoken";

const monthOf = (d) => d.toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" }).slice(0, 7);

export default function financeRouter(db) {
  const router = Router();
  const safe = (fn) => (req, res, next) => fn(req, res, next).catch(next);
  const owner = safe(async (req, res, next) => {
    let user = null;
    try {
      const { id } = jwt.verify((req.headers.authorization || "").slice(7), process.env.JWT_SECRET);
      user = await db.user.findUnique({ where: { id } });
    } catch {}
    if (!user) return res.status(401).json({ error: "Please sign in" });
    if (user.role !== "OWNER") return res.status(403).json({ error: "Owner only" });
    next();
  });

  router.get("/finances", owner, safe(async (req, res) => {
    const [y, m] = monthOf(new Date()).split("-").map(Number);
    const months = [5, 4, 3, 2, 1, 0].map((i) => ({
      key: new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7), revenue: 0, expenses: 0
    }));
    const from = new Date(Date.UTC(y, m - 6, 1) - 86400000);
    const sales = await db.sale.findMany({ where: { createdAt: { gte: from } } });
    const spent = await db.expense.findMany({ where: { date: { gte: from } } });
    const categories = {};
    for (const s of sales) {
      const month = months.find((x) => x.key === monthOf(s.createdAt));
      if (month) month.revenue += Number(s.total);
    }
    for (const e of spent) {
      const month = months.find((x) => x.key === e.date.toISOString().slice(0, 7));
      if (!month) continue;
      month.expenses += Number(e.amount);
      if (month === months[5]) categories[e.category] = (categories[e.category] || 0) + Number(e.amount);
    }
    const log = await db.expense.findMany({ orderBy: [{ date: "desc" }, { id: "desc" }], take: 100 });
    res.json({ months, categories, log });
  }));

  router.post("/expenses", owner, safe(async (req, res) => {
    const { date, amount, category, note } = req.body;
    if (isNaN(Date.parse(date)) || !(Number(amount) > 0 && Number(amount) < 1e9) || !category)
      return res.status(400).json({ error: "Please check the date and amount" });
    res.json(await db.expense.create({ data: {
      date: new Date(date), amount: Number(amount), category: String(category), note: String(note || "").trim()
    } }));
  }));

  router.delete("/expenses/:id", owner, safe(async (req, res) => {
    res.json(await db.expense.delete({ where: { id: Number(req.params.id) } }));
  }));
  return router;
}