import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Search, Croissant, X } from "lucide-react";
import { call, useAuth } from "../Auth";

type Row = Record<string, any>;
const categories = ["Bread", "Pastry", "Cake", "Beverage", "Other"];
const units = ["piece", "kg", "box", "pack", "cup", "bottle"];
const primary = "flex items-center justify-center gap-2 rounded-xl bg-clay px-6 py-3 font-semibold text-white";
const field = "mt-2 w-full rounded-xl border border-line bg-flour px-4 py-3 text-base font-normal normal-case tracking-normal text-ink outline-clay";
const label = "block text-sm font-semibold uppercase tracking-wider text-muted";

export default function Products() {
  const owner = useAuth().user.role === "OWNER";
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");

  const load = async () => setRows(await call("/products"));
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);

  const open = (row: Row) => { setError(""); setEditing(row); };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = JSON.stringify({ ...Object.fromEntries(form), active: form.has("active") });
    try {
      await call("/products" + (editing!.id ? "/" + editing!.id : ""), { method: editing!.id ? "PUT" : "POST", body });
      setEditing(null);
      await load();
    } catch (err) { setError((err as Error).message); }
  }

  async function remove(row: Row) {
    if (!window.confirm("Delete " + row.name + "?")) return;
    try { await call("/products/" + row.id, { method: "DELETE" }); await load(); }
    catch (err) { setError((err as Error).message); }
  }

  const shown = rows.filter((r) =>
    (category === "All" || r.category === category) &&
    r.name.toLowerCase().includes(search.toLowerCase()));

  const number = (name: string, text: string, step: string) => (
    <label className={label}>{text}
      <input className={field} name={name} type="number" min="0" step={step} required
        placeholder="0.00" defaultValue={editing![name] ?? (step === "1" ? 0 : "")} />
      {name === "reorderLevel" && <span className="mt-1 block text-sm font-normal normal-case tracking-normal">Alert when stock reaches this</span>}
    </label>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-bold">Products</h1>
          <p className="mt-2 text-muted">{"The sellable catalogue \u2014 prices, cost, stock and reorder levels."}</p>
        </div>
        {owner && <button className={primary} onClick={() => open({})}><Plus size={20} /> Add product</button>}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-line px-4 py-3 text-muted">
          <Search size={20} />
          <input className="w-full bg-transparent outline-none" placeholder="Search products..."
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
        {["All", ...categories].map((c) => (
          <button key={c} onClick={() => setCategory(c)}
            className={"rounded-full px-4 py-2 text-sm font-semibold " + (category === c ? "bg-clay text-white" : "bg-stone-200/60 text-muted")}>
            {c}
          </button>
        ))}
      </div>
      {error && !editing && <p className="mt-4 text-red-700">{error}</p>}

      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white/70 shadow-sm">
        {shown.length ? (
          <table className="w-full text-left">
            <thead className="text-sm text-muted">
              <tr>{["Name", "Category", "Price", "Cost", "Stock", ""].map((h) => <th key={h} className="p-4">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className={"border-t border-line " + (r.stock <= r.reorderLevel ? "bg-orange-50" : "")}>
                  <td className="p-4 font-semibold">{r.name}{!r.active && <span className="ml-2 text-sm text-muted">(inactive)</span>}</td>
                  <td className="p-4">{r.category}</td>
                  <td className="p-4">ETB {Number(r.price).toFixed(2)}</td>
                  <td className="p-4">ETB {Number(r.cost).toFixed(2)}</td>
                  <td className="p-4">{r.stock} {r.unit}</td>
                  <td className="p-4 text-right">
                    {owner && <>
                      <button className="mr-4 text-clay" onClick={() => open(r)}>Edit</button>
                      <button className="text-red-700" onClick={() => remove(r)}>Delete</button>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="flex flex-col items-center px-6 py-20 text-center">
            <div className="rounded-full bg-stone-100 p-6 text-muted"><Croissant /></div>
            <h3 className="mt-8 font-serif text-2xl font-bold">{rows.length ? "No matching products" : "No products yet"}</h3>
            <p className="mt-3 max-w-xl text-muted">{rows.length ? "Try another search or category." : "Add the breads, pastries, cakes and drinks you sell. Each product carries its selling price, cost, current stock and the level at which you want a low-stock alert."}</p>
            {owner && !rows.length && <button className={primary + " mt-8"} onClick={() => open({})}><Plus size={20} /> Add your first product</button>}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onKeyDown={(e) => e.key === "Escape" && setEditing(null)}>
          <form onSubmit={save} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-line p-7">
              <h2 className="font-serif text-2xl font-bold">{editing.id ? "Edit product" : "Add product"}</h2>
              <button type="button" aria-label="Close" onClick={() => setEditing(null)}><X /></button>
            </div>
            <div className="grid gap-5 p-7 sm:grid-cols-2">
              <label className={label + " sm:col-span-2"}>Name
                <input className={field} name="name" required autoFocus placeholder="e.g. Sourdough loaf" defaultValue={editing.name} />
              </label>
              <label className={label}>Category
                <select className={field} name="category" defaultValue={editing.category ?? "Bread"}>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </label>
              <label className={label}>Sold by
                <select className={field} name="unit" defaultValue={editing.unit ?? "piece"}>
                  {units.map((u) => <option key={u}>{u}</option>)}
                </select>
              </label>
              {number("price", "Selling price (ETB)", "0.01")}
              {number("cost", "Cost price (ETB)", "0.01")}
              {number("stock", "Stock on hand", "1")}
              {number("reorderLevel", "Reorder level", "1")}
              <label className="flex items-center gap-3 sm:col-span-2">
                <input type="checkbox" name="active" className="h-5 w-5 accent-clay" defaultChecked={editing.active ?? true} />
                {"Active \u2014 available to sell"}
              </label>
              {error && <p className="text-red-700 sm:col-span-2">{error}</p>}
              <div className="flex justify-end gap-3 sm:col-span-2">
                <button type="button" className="rounded-xl border border-line px-6 py-3 font-semibold" onClick={() => setEditing(null)}>Cancel</button>
                <button className={primary}>{editing.id ? "Save changes" : "Add product"}</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}