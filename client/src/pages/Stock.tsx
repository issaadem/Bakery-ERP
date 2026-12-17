import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { call, useAuth } from "../Auth";

type Row = Record<string, any>;
const config = {
  products: { title: "Products", fields: [["name", "Name"], ["price", "Price (ETB)"], ["stock", "In stock"], ["reorderLevel", "Reorder level"]] },
  ingredients: { title: "Inventory", fields: [["name", "Ingredient"], ["unit", "Unit (kg, l, pcs)"], ["stock", "In stock"], ["reorderLevel", "Reorder level"]] }
};

export default function Stock({ kind }: { kind: "products" | "ingredients" }) {
  const { title, fields } = config[kind];
  const owner = useAuth().user.role === "OWNER";
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [error, setError] = useState("");

  const run = async (task: () => Promise<unknown>) => {
    setError("");
    try { await task(); setRows(await call("/" + kind)); }
    catch (e) { setError((e as Error).message); }
  };
  useEffect(() => { run(async () => {}); }, []);

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    run(async () => {
      await call("/" + kind + (editing!.id ? "/" + editing!.id : ""), { method: editing!.id ? "PUT" : "POST", body });
      setEditing(null);
    });
  }

  function remove(row: Row) {
    if (window.confirm("Delete " + row.name + "?"))
      run(() => call("/" + kind + "/" + row.id, { method: "DELETE" }));
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-4xl font-bold">{title}</h1>
        {owner && <button onClick={() => setEditing({})} className="rounded-xl bg-clay px-6 py-3 font-semibold text-white">Add new</button>}
      </div>
      {error && <p className="mt-4 text-red-700">{error}</p>}

      {editing && (
        <form key={editing.id ?? "new"} onSubmit={save} className="mt-6 grid gap-4 rounded-3xl border border-line bg-white p-6 md:grid-cols-4">
          {fields.map(([key, label]) => (
            <label key={key} className="text-sm text-muted">{label}
              <input name={key} required defaultValue={editing[key] ?? ""}
                type={key === "name" || key === "unit" ? "text" : "number"} min="0"
                step={key === "price" ? "0.01" : kind === "products" ? "1" : "0.001"}
                className="mt-1 w-full rounded-xl border border-line px-3 py-2 text-ink" />
            </label>
          ))}
          <div className="flex gap-4 md:col-span-4">
            <button className="rounded-xl bg-clay px-6 py-2 text-white">Save</button>
            <button type="button" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto rounded-3xl border border-line bg-white">
        <table className="w-full text-left">
          <thead className="text-sm text-muted">
            <tr>{fields.map(([k, label]) => <th key={k} className="p-4">{label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className={"border-t border-line " + (Number(row.stock) <= Number(row.reorderLevel) ? "bg-orange-50" : "")}>
                {fields.map(([k]) => <td key={k} className="p-4">{row[k]}</td>)}
                <td className="p-4 text-right">
                  {owner && <>
                    <button onClick={() => setEditing(row)} className="mr-4 text-clay">Edit</button>
                    <button onClick={() => remove(row)} className="text-red-700">Delete</button>
                  </>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="p-8 text-center text-muted">Nothing here yet. Add your first item.</p>}
      </div>
    </>
  );
}