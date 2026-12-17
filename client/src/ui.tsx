import { Plus, X } from "lucide-react";
import type { FormEvent, ReactNode } from "react";

export const primary = "flex items-center justify-center gap-2 rounded-xl bg-clay px-6 py-3 font-semibold text-white disabled:opacity-50";
export const input = "w-full rounded-xl border border-line bg-flour px-4 py-3 text-base font-normal normal-case tracking-normal text-ink outline-clay";
export const label = "block text-sm font-semibold uppercase tracking-wider text-muted";
export const card = "rounded-3xl border border-line bg-white/70 shadow-sm";
export const money = (n: any) => "ETB " + Number(n).toFixed(2);
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Addis_Ababa" });
export const pill = (on: boolean) => "rounded-full px-4 py-2 text-sm font-semibold " + (on ? "bg-clay text-white" : "bg-stone-200/60 text-muted");

export function Header({ title, sub, action, onAction }: { title: string; sub: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><h1 className="font-serif text-4xl font-bold">{title}</h1><p className="mt-2 text-muted">{sub}</p></div>
      {action && <button className={primary} onClick={onAction}><Plus size={20} /> {action}</button>}
    </div>
  );
}

export function Empty({ Icon, title, text, action, onAction }: { Icon: any; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="rounded-full bg-stone-100 p-5 text-muted"><Icon /></div>
      <h3 className="mt-6 font-serif text-xl font-bold">{title}</h3>
      <p className="mt-2 max-w-xl text-muted">{text}</p>
      {action && <button className={primary + " mt-6"} onClick={onAction}><Plus size={20} /> {action}</button>}
    </div>
  );
}

export function Modal({ title, submit, error, onClose, onSubmit, children }:
  { title: string; submit: string; error: string; onClose: () => void; onSubmit: (e: FormEvent<HTMLFormElement>) => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <form onSubmit={onSubmit} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-line p-6">
          <h2 className="font-serif text-2xl font-bold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}><X /></button>
        </div>
        <div className="grid gap-5 p-6 sm:grid-cols-2">
          {children}
          {error && <p className="text-red-700 sm:col-span-2">{error}</p>}
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" className="rounded-xl border border-line px-6 py-3 font-semibold" onClick={onClose}>Cancel</button>
            <button className={primary}>{submit}</button>
          </div>
        </div>
      </form>
    </div>
  );
}