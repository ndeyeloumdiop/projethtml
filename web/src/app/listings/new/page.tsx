"use client";

import { useState } from "react";

export default function NewListingPage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: 0,
    isDonation: false,
    category: "OTHER",
    condition: "GOOD",
    images: [] as string[],
  });
  const [imageInput, setImageInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function addImage() {
    if (!imageInput) return;
    setForm({ ...form, images: [...form.images, imageInput] });
    setImageInput("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Erreur");
      return;
    }
    window.location.href = "/listings";
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:px-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold">Nouvelle annonce</h1>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <input className="w-full border rounded-md px-3 py-2" placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="w-full border rounded-md px-3 py-2" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="w-full border rounded-md px-3 py-2" type="number" placeholder="Prix (XOF)" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
          <div className="flex items-center gap-2">
            <input id="don" type="checkbox" checked={form.isDonation} onChange={(e) => setForm({ ...form, isDonation: e.target.checked })} />
            <label htmlFor="don">Don</label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select className="border rounded-md px-3 py-2" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option value="CLOTHING">Vêtements</option>
              <option value="ACCESSORIES">Accessoires</option>
              <option value="ELECTRONICS">Électroménager / Électronique</option>
              <option value="FURNITURE">Meubles</option>
              <option value="HOME">Maison</option>
              <option value="LUGGAGE">Bagages</option>
              <option value="OTHER">Autre</option>
            </select>
            <select className="border rounded-md px-3 py-2" value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })}>
              <option value="NEW">Neuf</option>
              <option value="LIKE_NEW">Comme neuf</option>
              <option value="GOOD">Bon</option>
              <option value="FAIR">Moyen</option>
              <option value="POOR">Usé</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium">Images (URLs publiques pour MVP)</label>
            <div className="mt-2 flex gap-2">
              <input className="flex-1 border rounded-md px-3 py-2" placeholder="https://..." value={imageInput} onChange={(e) => setImageInput(e.target.value)} />
              <button type="button" onClick={addImage} className="rounded-md border px-3 py-2">Ajouter</button>
            </div>
            {form.images.length > 0 && (
              <ul className="mt-3 grid grid-cols-3 gap-2">
                {form.images.map((url, i) => (
                  <li key={i} className="border rounded">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="preview" className="w-full h-24 object-cover rounded" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button className="rounded-md bg-black text-white px-4 py-2">Publier</button>
        </form>
      </div>
    </main>
  );
}
