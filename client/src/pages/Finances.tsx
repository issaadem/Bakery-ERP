import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Wallet } from "lucide-react";
import { call } from "../Auth";
import { Header, Empty, Modal, card, input, label, money, today } from "../ui";

const categories = ["Ingredients", "Rent", "Utilities", "Salaries", "Equipment", "Transport", "Other"];

export default function Finances() {
  const [data, setData] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const fail = (e: Error) => setError(e.message);
  const load = async () => setData(await call("/finances"));
  useEffect(() => { load().catch(fail); }, []);
  const open = () => { setError(""); setAdding(true); };

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    call("/expenses", { method: "POST", body }).then(() => { setAdding(false); return load(); }).catch(fail);
  }
  function remove(id: number) {
    if (window.confirm("Delete this expense?")) call("/expenses/" + id, { method: "DELETE" }).then(load).catch(fail);
  }

  if (!data) return <p className="text-muted">{error || "Loading..."}</p>;
  const now = data.months[5];
  const peak = Math.max(0, ...data.months.flatMap((m: any) => [m.revenue, m.expenses]));
  const height = (v: number) => Math.max(4, peak ? (v / peak) * 200 : 0);
  const head = (title: string, sub: string) => <div className="border-b border-line p-6"><h2 className="font-serif text-xl font-bold">{title}</h2><p className="text-sm text-muted">{sub}</p></div>;

  return (
    <>
      <Header title="Finances" sub="Money in, money out, and what is left." action="Log expense" onAction={open} />
      {error && !adding && <p className="mt-4 text-red-700">{error}</p>}

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {[["Revenue this month", now.revenue, "From recorded sales", "text-ink"],
          ["Expenses this month", now.expenses, "Everything logged below", "text-ink"],
          ["Profit this month", now.revenue - now.expenses, "Revenue minus expenses", now.revenue < now.expenses ? "text-red-700" : "text-leaf"]
        ].map(([name, value, note, color]) => (
          <div key={name as string} className={card + " p-7"}>
            <div className="text-sm font-semibold uppercase tracking-wider text-muted">{name}</div>
            <div className={"mt-2 font-serif text-3xl font-bold " + color}>{money(value)}</div>
            <div className="mt-2 text-sm text-muted">{note}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[3fr_2fr]">
        <div className={card}>
          {head("Last 6 months", "Revenue vs expenses")}
          <div className="p-6">
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span><span className="text-clay">{"\u25cf"}</span> Revenue <span className="ml-4 text-stone-700">{"\u25cf"}</span> Expenses</span>
              <span className="text-muted">peak {money(peak)}</span>
            </div>
            <div className="mt-6 flex h-60 items-end justify-around">
              {data.months.map((m: any) => (
                <div key={m.key} className="flex flex-col items-center gap-2">
                  <div className="flex items-end gap-1">
                    <div title={money(m.revenue)} className="w-4 rounded-t bg-clay sm:w-8" style={{ height: height(m.revenue) }} />
                    <div title={money(m.expenses)} className="w-4 rounded-t bg-stone-700 sm:w-8" style={{ height: height(m.expenses) }} />
                  </div>
                  <span className="text-sm text-muted">{new Date(m.key + "-15").toLocaleString("en", { month: "short" })}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={card}>
          {head("Expenses by category", "This month")}
          {!now.expenses && <Empty Icon={Wallet} title="No expenses this month" text="Log rent, utilities, ingredient purchases and salaries to see where the money goes." />}
          {Object.entries(data.categories as Record<string, number>).sort((a, b) => b[1] - a[1]).map(([name, value]) => (
            <div key={name} className="px-6 py-3">
              <div className="flex justify-between"><span>{name}</span><b>{money(value)}</b></div>
              <div className="mt-2 h-2 rounded bg-stone-100"><div className="h-2 rounded bg-clay" style={{ width: (value / now.expenses) * 100 + "%" }} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className={card + " mt-8"}>
        {head("Expense log", "Newest first")}
        {!data.log.length && <Empty Icon={Wallet} title="No expenses logged" text="Record what the shop spends, and the profit figures above stay accurate." action="Log the first expense" onAction={open} />}
        {data.log.map((x: any) => (
          <div key={x.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-5">
            <div><b>{x.category}</b> {x.note}<div className="text-sm text-muted">{x.date.slice(0, 10)}</div></div>
            <div className="flex gap-4"><b>{money(x.amount)}</b><button className="text-red-700" onClick={() => remove(x.id)}>Delete</button></div>
          </div>
        ))}
      </div>

      {adding && (
        <Modal title="Log an expense" submit="Log expense" error={error} onClose={() => setAdding(false)} onSubmit={save}>
          <label className={label}>Date<input name="date" type="date" required defaultValue={today()} className={input + " mt-2"} /></label>
          <label className={label}>Amount (ETB)<input name="amount" type="number" min="0.01" step="0.01" required autoFocus placeholder="0.00" className={input + " mt-2"} /></label>
          <label className={label + " sm:col-span-2"}>Category
            <select name="category" className={input + " mt-2"}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className={label + " sm:col-span-2"}>Note<input name="note" placeholder="e.g. 50kg flour from Addis Grain" className={input + " mt-2"} /></label>
        </Modal>
      )}
    </>
  );
}