"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", locale: "fr" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOk(false);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Erreur");
      return;
    }
    setOk(true);
    window.location.href = "/auth/login";
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:px-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold">Créer un compte</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nom"
            className="w-full border rounded-md px-3 py-2"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            className="w-full border rounded-md px-3 py-2"
          />
          <input
            required
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Mot de passe (min 8)"
            className="w-full border rounded-md px-3 py-2"
          />
          <select
            value={form.locale}
            onChange={(e) => setForm({ ...form, locale: e.target.value })}
            className="w-full border rounded-md px-3 py-2"
          >
            <option value="fr">Français</option>
            <option value="wo">Wolof</option>
            <option value="en">English</option>
          </select>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          {ok && <p className="text-green-700 text-sm">Compte créé.</p>}
          <button
            disabled={loading}
            className="w-full rounded-md bg-black text-white py-2 font-medium hover:bg-neutral-800 disabled:opacity-60"
          >
            {loading ? "Création..." : "Créer"}
          </button>
        </form>
      </div>
    </main>
  );
}
