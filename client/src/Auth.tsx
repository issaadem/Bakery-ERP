import { createContext, useContext, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";

const API = "http://localhost:4000/api";
type User = { id: number; name: string; email: string; role: string };

const AuthContext = createContext<{ user: User; signOut: () => void } | null>(null);
export const useAuth = () => useContext(AuthContext)!;

export async function call(path: string, options: RequestInit = {}) {
  const res = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + (localStorage.getItem("token") ?? "")
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const health = await call("/health");
        setNeedsSetup(health.needsSetup);
        if (localStorage.getItem("token"))
          setUser(await call("/auth/me").catch(() => null));
      } catch {
        setError("Cannot reach the server. Start it, then refresh.");
      }
      setLoading(false);
    })();
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    try {
      const data = await call(needsSetup ? "/auth/setup" : "/auth/login", { method: "POST", body });
      localStorage.setItem("token", data.token);
      setNeedsSetup(false);
      setUser(data.user);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const signOut = () => { localStorage.removeItem("token"); setUser(null); };

  if (loading) return <p className="p-10">Loading...</p>;
  if (user) return <AuthContext.Provider value={{ user, signOut }}>{children}</AuthContext.Provider>;

  const input = "w-full rounded-xl border border-line px-4 py-3";
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-white p-8 shadow-sm">
        <h1 className="font-serif text-3xl font-bold">Bakery ERP</h1>
        <p className="text-muted">{needsSetup ? "Create the owner account" : "Sign in to continue"}</p>
        {needsSetup && <input className={input} name="name" placeholder="Your name" required />}
        <input className={input} name="email" type="email" placeholder="Email" required />
        <input className={input} name="password" type="password" placeholder="Password" required minLength={needsSetup ? 8 : 1} />
        {error && <p className="text-red-700">{error}</p>}
        <button className="w-full rounded-xl bg-clay py-3 font-semibold text-white">
          {needsSetup ? "Create account" : "Sign in"}
        </button>
      </form>
    </div>
  );
}