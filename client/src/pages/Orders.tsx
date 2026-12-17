import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { ClipboardList, Trash2 } from "lucide-react";
import { call } from "../Auth";
import { Header, Empty, Modal, card, input, label, money, pill, today } from "../ui";

const statuses = ["New", "In progress", "Ready", "Delivered", "Cancelled"];
const blank = () => ({ key: Math.random(), name: "", qty: "1", price: "" });

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [filter, setFilter] = useState("Open");
  const [adding, setAdding] = useState(false);
  const [lines, setLines] = useState([blank()]);
  const [error, setError] = useState("");
  const fail = (e: Error) => setError(e.message);
  const load = async () => setOrders(await call("/orders"));
  useEffect(() => { load().catch(fail); call("/products").then(setProducts).catch(fail); }, []);

  const open = () => { setError(""); setLines([blank()]); setAdding(true); };
  const set = (i: number, change: object) => setLines(lines.map((l, n) => (n === i ? { ...l, ...change } : l)));
  const total = lines.reduce((s, l) => s + Number(l.qty) * Number(l.price), 0);
  const shown = orders.filter((o) => filter === "All" || (filter === "Open" ? statuses.indexOf(o.status) < 3 : o.status === filter));

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify({ ...Object.fromEntries(new FormData(e.currentTarget)), items: lines });
    call("/orders", { method: "POST", body }).then(() => { setAdding(false); return load(); }).catch(fail);
  }
  const move = (id: number, status: string) => call("/orders/" + id, { method: "PUT", body: JSON.stringify({ status }) }).then(load).catch(fail);
  const field = (name: string, text: string, props: object) => <label className={label}>{text}<input name={name} className={input + " mt-2"} {...props} /></label>;

  return (
    <>
      <Header title="Orders" sub="Customer orders, from New to Delivered." action="New order" onAction={open} />
      <div className="mt-6 flex flex-wrap gap-3">{["Open", "All", ...statuses].map((s) => <button key={s} className={pill(filter === s)} onClick={() => setFilter(s)}>{s}</button>)}</div>
      {error && !adding && <p className="mt-4 text-red-700">{error}</p>}
      <div className={card + " mt-6"}>
        {!shown.length && <Empty Icon={ClipboardList} title={orders.length ? "No orders in this view" : "No orders yet"}
          text="Take a customer order and track it until it is delivered." action={orders.length ? undefined : "Create the first order"} onAction={open} />}
        {shown.map((o) => (
          <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line p-5">
            <div><b>{o.customer}</b> <span className="text-muted">{o.phone}</span>
              <div>{o.items.map((i: any) => i.qty + " x " + i.name).join(", ")}</div>
              <div className="text-sm text-muted">Due {o.dueDate.slice(0, 10)} | Balance {money(o.total - o.deposit)} {o.note && "| " + o.note}</div>
            </div>
            <div className="flex items-center gap-4"><b>{money(o.total)}</b>
              <select aria-label="Status" className="rounded-xl border border-line px-3 py-2" value={o.status} onChange={(e) => move(o.id, e.target.value)}>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>
      {adding && (
        <Modal title="New order" submit="Create order" error={error} onClose={() => setAdding(false)} onSubmit={save}>
          {field("customer", "Customer name", { required: true, autoFocus: true, placeholder: "e.g. Selam Tesfaye" })}
          {field("phone", "Phone", { placeholder: "+251 ..." })}
          {field("dueDate", "Due date", { type: "date", required: true, defaultValue: today() })}
          {field("deposit", "Deposit paid (ETB)", { type: "number", min: 0, step: "any", required: true, defaultValue: 0 })}
          <div className="space-y-3 sm:col-span-2">
            <div className="flex justify-between"><span className={label}>Items</span><button type="button" className="font-semibold text-clay" onClick={() => setLines([...lines, blank()])}>+ Add line</button></div>
            {lines.map((l, i) => (
              <div key={l.key} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-2">
                <select aria-label="Product" className={input} required value={l.name}
                  onChange={(e) => set(i, { name: e.target.value, price: String(products.find((p) => p.name === e.target.value)?.price ?? "") })}>
                  <option value="">Choose product</option>
                  {products.filter((p) => p.active).map((p) => <option key={p.id}>{p.name}</option>)}
                </select>
                <input aria-label="Quantity" className={input} type="number" min="1" required value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} />
                <input aria-label="Price" className={input} type="number" min="0" step="any" required placeholder="Price" value={l.price} onChange={(e) => set(i, { price: e.target.value })} />
                <button type="button" aria-label="Remove line" disabled={lines.length === 1} onClick={() => setLines(lines.filter((_, n) => n !== i))}><Trash2 size={18} /></button>
              </div>
            ))}
            <p className="text-right text-muted">Order total <b className="text-ink">{money(total)}</b></p>
          </div>
          <label className={label + " sm:col-span-2"}>Note<textarea name="note" rows={3} className={input + " mt-2"} placeholder="Message on the cake, delivery address..." /></label>
        </Modal>
      )}
    </>
  );
}