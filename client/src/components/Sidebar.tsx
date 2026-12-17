import { NavLink } from "react-router-dom"; import { useAuth } from "../Auth";
import { LayoutDashboard, Croissant, Boxes, ShoppingCart, ClipboardList,
  Users, Wallet, Settings, Download, LogOut } from "lucide-react";

const links = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/products", label: "Products", Icon: Croissant },
  { to: "/inventory", label: "Inventory", Icon: Boxes },
  { to: "/sales", label: "Sales / POS", Icon: ShoppingCart },
  { to: "/orders", label: "Orders", Icon: ClipboardList },
  { to: "/staff", label: "Staff", Icon: Users },
  { to: "/finances", label: "Finances", Icon: Wallet },
  { to: "/settings", label: "Settings", Icon: Settings }
];

export default function Sidebar() { const { user, signOut } = useAuth();
  return (
    <aside className="flex flex-col bg-crust text-stone-300 md:sticky md:top-0 md:h-screen md:w-72 md:overflow-y-auto">
      <div className="flex items-center gap-4 p-6">
        <div className="rounded-2xl bg-clay p-3 text-white"><Croissant /></div>
        <div>
          <div className="font-serif text-xl font-bold text-white">Bakery ERP</div>
          <div className="text-xs tracking-widest text-stone-400">SHOP OPERATIONS</div>
        </div>
      </div>
      <nav className="space-y-1 px-3">
        {links.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end className={({ isActive }) =>
            "flex items-center gap-4 rounded-xl px-4 py-3 font-medium " +
            (isActive ? "bg-cocoa text-white" : "hover:bg-white/5")}>
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-4 border-t border-white/10 p-7">
        <div className="font-semibold text-white">{user.name}</div><div className="text-sm">{user.email}</div>
        <button disabled className="flex gap-3"><Download size={20} /> Export to Excel</button>
        <button onClick={signOut} className="flex gap-3"><LogOut size={20} /> Sign out</button>
      </div>
    </aside>
  );
}