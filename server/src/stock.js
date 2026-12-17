import { Router } from "express";
import jwt from "jsonwebtoken";

const specs = {
  products: { model: "product", text: ["name", "category", "unit"], numbers: ["cost", "price", "stock", "reorderLevel"], whole: ["stock", "reorderLevel"] },
  ingredients: { model: "ingredient", text: ["name", "unit"], numbers: ["stock", "reorderLevel"], whole: [] }
};

export default function stockRouter(db) {
  const router = Router();
  const safe = (fn) => (req, res, next) => fn(req, res, next).catch((e) => {
    if (e.code === "P2002") return res.status(400).json({ error: "That name already exists" });
    next(e);
  });

  const auth = safe(async (req, res, next) => {
    let user = null;
    try {
      const token = (req.headers.authorization || "").replace("Bearer ", "");
      const { id } = jwt.verify(token, process.env.JWT_SECRET);
      user = await db.user.findUnique({ where: { id } });
    } catch {}
    if (!user) return res.status(401).json({ error: "Please sign in" });
    if (req.method !== "GET" && user.role !== "OWNER")
      return res.status(403).json({ error: "Only the owner can change this" });
    next();
  });

  function read(spec, body = {}) {
    const data = {};
    for (const k of spec.text) {
      data[k] = String(body[k] ?? "").trim();
      if (!data[k]) return null;
    }
    for (const k of spec.numbers) {
      const n = Number(body[k]);
      if (body[k] === "" || !Number.isFinite(n) || n < 0) return null;
      if (spec.whole.includes(k) && !Number.isInteger(n)) return null;
      data[k] = n;
    }
    if (spec.model === "product") data.active = body.active === true; return data;
  }

  const path = "/:kind(products|ingredients)";

  router.get(path, auth, safe(async (req, res) => {
    res.json(await db[specs[req.params.kind].model].findMany({ orderBy: { name: "asc" } }));
  }));

  const save = safe(async (req, res) => {
    const spec = specs[req.params.kind];
    const data = read(spec, req.body);
    if (!data) return res.status(400).json({ error: "Please check the values" });
    const id = Number(req.params.id);
    res.json(id
      ? await db[spec.model].update({ where: { id }, data })
      : await db[spec.model].create({ data }));
  });
  router.post(path, auth, save);
  router.put(path + "/:id", auth, save);

  router.delete(path + "/:id", auth, safe(async (req, res) => {
    await db[specs[req.params.kind].model].delete({ where: { id: Number(req.params.id) } });
    res.json({ ok: true });
  }));

  return router;
}