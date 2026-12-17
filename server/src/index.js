import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

import stockRouter from "./stock.js"; import opsRouter from "./ops.js"; import financeRouter from "./finance.js"; const db = new PrismaClient();
const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

const safe = (fn) => (req, res, next) => fn(req, res).catch(next);
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });
const session = (u) => ({
  token: jwt.sign({ id: u.id }, process.env.JWT_SECRET, { expiresIn: "8h" }),
  user: publicUser(u)
});

app.get("/api/health", safe(async (req, res) => {
  const users = await db.user.count();
  res.json({ ok: true, needsSetup: users === 0 });
}));

// Creates the first owner account. Closed once any user exists.
app.post("/api/auth/setup", safe(async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (!name || !email || typeof password !== "string" || password.length < 8)
    return res.status(400).json({ error: "Name, email and an 8+ character password are required" });
  if (await db.user.count()) return res.status(403).json({ error: "Setup is already done" });
  const user = await db.user.create({ data: {
    name, email: email.toLowerCase(), role: "OWNER",
    passwordHash: await bcrypt.hash(password, 12)
  }});
  res.status(201).json(session(user));
}));

app.post("/api/auth/login", safe(async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = await db.user.findUnique({ where: { email: String(email).toLowerCase() } });
  if (!user || !(await bcrypt.compare(String(password), user.passwordHash)))
    return res.status(401).json({ error: "Wrong email or password" });
  res.json(session(user));
}));

app.get("/api/auth/me", safe(async (req, res) => {
  let id;
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    id = jwt.verify(token, process.env.JWT_SECRET).id;
  } catch {
    return res.status(401).json({ error: "Please sign in" });
  }
  const user = await db.user.findUnique({ where: { id } });
  if (!user) return res.status(401).json({ error: "Please sign in" });
  res.json(publicUser(user));
}));

app.use("/api", financeRouter(db)); app.use("/api", opsRouter(db)); app.use("/api", stockRouter(db)); app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

app.listen(4000, () => console.log("API running on http://localhost:4000"));