import { Link } from "react-router-dom";
import { ShoppingBag, TrendingUp, Wallet, Croissant, ClipboardList } from "lucide-react";

const stats = [
  { label: "Today's sales", note: "0 transactions today", Icon: ShoppingBag, color: "text-clay" },
  { label: "This month's revenue", note: "All sales since the 1st", Icon: TrendingUp, color: "text-ink" },
  { label: "This month's expenses", note: "Everything logged in Finances", Icon: Wallet, color: "text-ink" },
  { label: "Profit this month", note: "Revenue minus expenses", Icon: TrendingUp, color: "text-leaf" }
];

const panels = [
  { title: "Low stock", sub: "At or below the reorder level", link: "Inventory", to: "/inventory",
    Icon: Croissant, empty: "Everything is stocked", text: "Set reorder levels to get alerts here." },
  { title: "Open orders", sub: "New, in progress and ready", link: "All orders", to: "/orders",
    Icon: ClipboardList, empty: "No open orders", text: "Customer orders appear here until delivered." }
];

const card = "rounded-3xl border border-line bg-white/70 shadow-sm";

export default function Dashboard() {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl font-bold">Dashboard</h1>
          <p className="mt-2 text-muted">Today at a glance: sales, money, stock and orders.</p>
        </div>
        <Link to="/sales" className="flex gap-2 rounded-xl bg-clay px-6 py-4 font-semibold text-white">
          <ShoppingBag size={20} /> New sale
        </Link>
      </header>

      <section className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, note, Icon, color }) => (
          <div key={label} className={card + " p-7"}>
            <div className="flex justify-between text-sm font-semibold uppercase tracking-wider text-muted">
              {label} <Icon size={20} />
            </div>
            <div className={"mt-2 font-serif text-3xl font-bold " + color}>ETB 0.00</div>
            <div className="mt-3 text-sm text-muted">{note}</div>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-8 lg:grid-cols-2">
        {panels.map(({ title, sub, link, to, Icon, empty, text }) => (
          <div key={title} className={card}>
            <div className="flex items-center justify-between border-b border-line p-7">
              <div>
                <h2 className="font-serif text-xl font-bold">{title}</h2>
                <p className="text-muted">{sub}</p>
              </div>
              <Link to={to} className="font-semibold text-clay">{link}</Link>
            </div>
            <div className="flex flex-col items-center px-8 py-16 text-center">
              <div className="rounded-full bg-stone-100 p-5 text-muted"><Icon /></div>
              <h3 className="mt-6 font-serif text-xl font-bold">{empty}</h3>
              <p className="mt-2 text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}