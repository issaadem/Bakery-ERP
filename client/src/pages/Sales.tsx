import { useEffect, useState } from "react";
import { ShoppingCart, Receipt, Search } from "lucide-react";
import { call } from "../Auth";
import { Header, Empty, card, input, label, money, primary } from "../ui";

export default function Sales() {
  const [products, setProducts] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [cart, setCart] = useState<Record<number, number>>({});
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState("Cash");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = async () => { setProducts(await call("/products")); setSales(await call("/sales")); };
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  const active = products.filter((p) => p.active);
  const lines = active.filter((p) => cart[p.id]);
  const total = lines.reduce((s, p) => s + Number(p.price) * cart[p.id], 0);
  const change = (p: any, by: number) => setCart({ ...cart, [p.id]: Math.max(0, Math.min(p.stock, (cart[p.id] ?? 0) + by)) });

  async function record() {
    setBusy(true); setError("");
    try {
      const items = lines.map((p) => ({ id: p.id, qty: cart[p.id] }));
      await call("/sales", { method: "POST", body: JSON.stringify({ items, payment, note }) });
      setCart({}); setNote(""); await load();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const head = (title: string, sub: string) => <div className="border-b border-line p-6"><h2 className="font-serif text-xl font-bold">{title}</h2><p className="text-sm text-muted">{sub}</p></div>;

  return (
    <>
      <Header title="Sales / POS" sub="Ring up a sale and see recent transactions." />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
        <div className={card}>
          {head("Pick products", "Tap a product to add it to the sale")}
          <label className="m-6 flex gap-3 rounded-2xl border border-line px-4 py-3 text-muted"><Search size={20} />
            <input className="w-full bg-transparent outline-none" placeholder="Search the catalogue..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          {!active.length ? <Empty Icon={ShoppingCart} title="No products to sell yet" text="Add products in the Products page first." /> : (
            <div className="grid gap-3 p-6 pt-0 sm:grid-cols-2">
              {active.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())).map((p) => (
                <button key={p.id} disabled={!p.stock} onClick={() => change(p, 1)} className="rounded-2xl border border-line p-4 text-left hover:border-clay disabled:opacity-50">
                  <div className="font-semibold">{p.name}</div><div className="text-clay">{money(p.price)}</div><div className="text-sm text-muted">{p.stock} in stock</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={card}>
          {head("Current sale", lines.length + " lines")}
          {!lines.length && <Empty Icon={Receipt} title="Cart is empty" text="Pick products to start a sale." />}
          {lines.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-6 py-3">
              <span>{p.name}</span>
              <span className="flex items-center gap-3">
                <button onClick={() => change(p, -1)} aria-label="Less">-</button>{cart[p.id]}
                <button onClick={() => change(p, 1)} aria-label="More">+</button>
                <b>{money(Number(p.price) * cart[p.id])}</b>
              </span>
            </div>
          ))}
          <div className="space-y-4 border-t border-line p-6">
            <div className="flex justify-between text-muted">Total <b className="font-serif text-3xl text-ink">{money(total)}</b></div>
            <label className={label}>Payment method
              <select className={input + " mt-2"} value={payment} onChange={(e) => setPayment(e.target.value)}>
                {["Cash", "Telebirr", "Bank transfer", "Card"].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <label className={label}>Note (optional)
              <input className={input + " mt-2"} placeholder="e.g. walk-in, table 2" value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            {error && <p className="text-red-700">{error}</p>}
            <button className={primary + " w-full"} disabled={!lines.length || busy} onClick={record}>{"Record sale \u00b7 " + money(total)}</button>
          </div>
        </div>
      </div>
      <div className={card + " mt-8"}>
        {head("Recent sales", "Newest first")}
        {!sales.length && <Empty Icon={Receipt} title="No sales yet" text="Every sale you record appears here." />}
        {sales.map((s) => (
          <div key={s.id} className="flex justify-between gap-4 border-b border-line p-5">
            <div>{s.items.map((i: any) => i.qty + " x " + i.name).join(", ")}
              <div className="text-sm text-muted">{new Date(s.createdAt).toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })} | {s.payment} {s.note && "| " + s.note}</div>
            </div>
            <b className="whitespace-nowrap">{money(s.total)}</b>
          </div>
        ))}
      </div>
    </>
  );
}