import { Users } from "lucide-react";
import { card, money, today } from "../ui";
import Records from "./Records";

export default function Staff() {
  const stats = (rows: any[]) => {
    const active = rows.filter((r) => r.status === "Active");
    return (
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {[["Team size", rows.length, active.length + " active"],
          ["Monthly payroll", money(active.reduce((s, r) => s + Number(r.salary), 0)), "Active staff only"],
          ["On leave", rows.filter((r) => r.status === "On leave").length, "Currently away"]].map(([name, value, note]) => (
          <div key={name} className={card + " p-7"}>
            <div className="text-sm font-semibold uppercase tracking-wider text-muted">{name}</div>
            <div className="mt-2 font-serif text-3xl font-bold">{value}</div>
            <div className="mt-2 text-sm text-muted">{note}</div>
          </div>
        ))}
      </div>
    );
  };
  return <Records path="staff" noun="staff member" title="Staff" sub="The team, their roles and the monthly payroll." Icon={Users}
    emptyTitle="No staff yet" emptyText="Add the bakers, cashiers, managers and drivers who work in the shop." top={stats}
    fields={[
      { name: "name", label: "Full name", hint: "e.g. Hanna Girma", wide: true },
      { name: "role", label: "Role", options: ["Baker", "Cashier", "Manager", "Driver", "Other"] },
      { name: "phone", label: "Phone", hint: "+251 ...", optional: true },
      { name: "salary", label: "Monthly salary (ETB)", type: "number", hint: "0.00" },
      { name: "hireDate", label: "Hire date", type: "date", value: today() },
      { name: "status", label: "Status", wide: true, options: ["Active", "On leave", "Left"] }
    ]}
    columns={[["Name", (r: any) => r.name], ["Role", (r: any) => r.role], ["Salary", (r: any) => money(r.salary)], ["Status", (r: any) => r.status]]} />;
}