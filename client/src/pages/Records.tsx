import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { call, useAuth } from "../Auth";
import { Header, Empty, Modal, card, input, label } from "../ui";

export default function Records({ path, noun, title, sub, Icon, emptyTitle, emptyText, fields, columns, top }: any) {
  const owner = useAuth().user.role === "OWNER";
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [error, setError] = useState("");
  const load = async () => setRows(await call("/" + path));
  const fail = (e: Error) => setError(e.message);
  useEffect(() => { load().catch(fail); }, []);
  const open = (row: any) => { setError(""); setEditing(row); };

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    call("/" + path + (editing.id ? "/" + editing.id : ""), { method: editing.id ? "PUT" : "POST", body })
      .then(() => { setEditing(null); return load(); }).catch(fail);
  }
  function remove(row: any) {
    if (window.confirm("Delete " + row.name + "?"))
      call("/" + path + "/" + row.id, { method: "DELETE" }).then(load).catch(fail);
  }

  return (
    <>
      <Header title={title} sub={sub} action={owner ? "Add " + noun : undefined} onAction={() => open({})} />
      {top?.(rows) as ReactNode}
      {error && !editing && <p className="mt-4 text-red-700">{error}</p>}
      <div className={card + " mt-6 overflow-x-auto"}>
        {!rows.length ? <Empty Icon={Icon} title={emptyTitle} text={emptyText} action={owner ? "Add your first " + noun : undefined} onAction={() => open({})} /> : (
          <table className="w-full text-left">
            <thead className="text-sm text-muted"><tr>{columns.map((c: any) => <th key={c[0]} className="p-4">{c[0]}</th>)}<th /></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className={"border-t border-line " + (r.reorderLevel !== undefined && Number(r.stock) <= Number(r.reorderLevel) ? "bg-orange-50" : "")}>
                {columns.map((c: any) => <td key={c[0]} className="p-4">{c[1](r)}</td>)}
                <td className="p-4 text-right">{owner && <>
                  <button className="mr-4 text-clay" onClick={() => open(r)}>Edit</button>
                  <button className="text-red-700" onClick={() => remove(r)}>Delete</button>
                </>}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
      {editing && (
        <Modal title={(editing.id ? "Edit " : "Add ") + noun} submit={editing.id ? "Save changes" : "Add " + noun}
          error={error} onClose={() => setEditing(null)} onSubmit={save}>
          {fields.map((f: any, i: number) => {
            const value = String(editing[f.name] ?? f.value ?? "").slice(0, f.type === "date" ? 10 : undefined);
            return (
              <label key={f.name} className={label + (f.wide ? " sm:col-span-2" : "")}>{f.label}
                {f.options ? (
                  <select name={f.name} className={input + " mt-2"} defaultValue={value}>
                    {f.options.map((o: any) => <option key={o.id ?? o} value={o.id ?? o}>{o.name ?? o}</option>)}
                  </select>
                ) : (
                  <input name={f.name} className={input + " mt-2"} type={f.type ?? "text"} defaultValue={value} autoFocus={i === 0}
                    placeholder={f.hint} required={!f.optional} min="0" step="any" />
                )}
              </label>
            );
          })}
        </Modal>
      )}
    </>
  );
}