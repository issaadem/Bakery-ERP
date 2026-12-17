import { useEffect, useState } from "react";
import { Boxes, Truck } from "lucide-react";
import { call } from "../Auth";
import { money, pill } from "../ui";
import Records from "./Records";

export default function Inventory() {
  const [tab, setTab] = useState("ingredients");
  const [suppliers, setSuppliers] = useState<any[]>([]);
  useEffect(() => { call("/suppliers").then(setSuppliers).catch(() => {}); }, [tab]);
  const tabs = () => (
    <div className="mt-6 flex gap-3">
      <button className={"flex gap-2 " + pill(tab === "ingredients")} onClick={() => setTab("ingredients")}><Boxes size={18} /> Ingredients</button>
      <button className={"flex gap-2 " + pill(tab === "suppliers")} onClick={() => setTab("suppliers")}><Truck size={18} /> Suppliers</button>
    </div>
  );
  const shared = { key: tab, path: tab, title: "Inventory", sub: "Raw ingredients and suppliers.", top: tabs };

  if (tab === "suppliers") return <Records {...shared} noun="supplier" Icon={Truck} emptyTitle="No suppliers yet" emptyText="Add the businesses you buy from."
    fields={[{ name: "name", label: "Name", wide: true }, { name: "phone", label: "Phone", hint: "+251 ...", optional: true, wide: true }]}
    columns={[["Name", (r: any) => r.name], ["Phone", (r: any) => r.phone]]} />;

  return <Records {...shared} noun="ingredient" Icon={Boxes} emptyTitle="No ingredients yet"
    emptyText="Track flour, sugar, butter, yeast and everything else you buy."
    fields={[
      { name: "name", label: "Name", hint: "e.g. Bread flour", wide: true },
      { name: "unit", label: "Unit", options: ["kg", "g", "l", "ml", "pcs"] },
      { name: "cost", label: "Cost per unit (ETB)", type: "number", hint: "0.00" },
      { name: "stock", label: "Stock on hand", type: "number", value: 0 },
      { name: "reorderLevel", label: "Reorder level", type: "number", value: 0 },
      { name: "supplierId", label: "Supplier", wide: true, options: [{ id: "", name: "\u2014 none \u2014" }, ...suppliers] }
    ]}
    columns={[["Name", (r: any) => r.name], ["Stock", (r: any) => Number(r.stock) + " " + r.unit], ["Cost", (r: any) => money(r.cost)],
      ["Supplier", (r: any) => suppliers.find((s) => s.id === r.supplierId)?.name ?? "\u2014"]]} />;
}