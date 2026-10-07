"use client";

import { useState } from "react";
import type { MaskedEnvVar } from "@/lib/envVault";

interface ManagerProps {
  initialVars: MaskedEnvVar[];
  loadError: string | null;
}

export default function EnvVarManager({ initialVars, loadError }: ManagerProps) {
  const [vars, setVars] = useState<MaskedEnvVar[]>(initialVars);
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(loadError);
  const [notice, setNotice] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/settings/env");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed to reload variables.");
    setVars(data.vars);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/settings/env", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: key.trim(), value, description: description.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save variable.");
      setKey("");
      setValue("");
      setDescription("");
      await refresh();
      setNotice(`Saved ${data.key}. It is live — no redeploy needed.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save variable.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(target: string) {
    if (!window.confirm(`Delete ${target}? Pages using it will fall back to built-in defaults.`)) {
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/settings/env/${encodeURIComponent(target)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to delete variable.");
      await refresh();
      setNotice(`Deleted ${target}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete variable.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-lg border border-red-800 bg-red-950/60 p-4 text-sm text-red-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-800 bg-emerald-950/60 p-4 text-sm text-emerald-200">
          {notice}
        </div>
      )}

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Add / update variable</h2>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="env-key" className="mb-1 block text-xs font-medium text-slate-400">
              Key (UPPER_SNAKE_CASE)
            </label>
            <input
              id="env-key"
              value={key}
              onChange={(e) => setKey(e.target.value.toUpperCase())}
              placeholder="STRIPE_SECRET_KEY"
              pattern="[A-Z][A-Z0-9_]*"
              maxLength={64}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="env-value" className="mb-1 block text-xs font-medium text-slate-400">
              Value (stored encrypted, never shown again)
            </label>
            <input
              id="env-value"
              type="password"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="sk_live_…"
              required
              autoComplete="off"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="env-desc" className="mb-1 block text-xs font-medium text-slate-400">
              Description (optional)
            </label>
            <input
              id="env-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Used by the checkout page"
              maxLength={280}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold hover:bg-blue-500 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save variable"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">Stored variables ({vars.length})</h2>
        {vars.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            None yet. Add your first API key above.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-800">
            {vars.map((v) => (
              <li key={v.key} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-slate-100">{v.key}</p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    {v.maskedValue}
                    <span className="ml-2 font-sans">
                      · updated {new Date(v.updatedAt).toLocaleString()}
                    </span>
                  </p>
                  {v.description && (
                    <p className="mt-0.5 truncate text-xs text-slate-400">{v.description}</p>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(v.key)}
                  disabled={busy}
                  className="shrink-0 rounded-lg border border-red-900 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-950 disabled:opacity-50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
