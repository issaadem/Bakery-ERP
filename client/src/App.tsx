import { Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Placeholder from "./pages/Placeholder"; import Stock from "./pages/Stock"; import Products from "./pages/Products";

const pages = ["Products", "Inventory", "Sales", "Orders", "Staff", "Finances", "Settings"];

export default function App() {
  return (
    <div className="min-h-screen md:flex">
      <Sidebar />
      <main className="flex-1 p-6 md:p-12">
        <Routes>
          <Route path="/" element={<Dashboard />} /><Route path="/products" element={<Products />} /><Route path="/inventory" element={<Stock key="i" kind="ingredients" />} />
          {pages.map((p) => (
            <Route key={p} path={"/" + p.toLowerCase()} element={<Placeholder title={p} />} />
          ))}
        </Routes>
      </main>
    </div>
  );
}