export default function Home() {
  return (
    <main className="min-h-screen px-4 py-10 sm:px-8">
      <section className="max-w-5xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
          SecondeVie — Achetez, vendez ou donnez au Sénégal
        </h1>
        <p className="mt-4 text-neutral-600">
          Plateforme locale multilingue (FR/Wolof/EN) pour la seconde main : vêtements,
          accessoires, électroménager, meubles et plus. Simple, sécurisée, géolocalisée.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <a className="inline-flex items-center justify-center rounded-md bg-black text-white px-5 py-3 text-sm font-medium hover:bg-neutral-800"
             href="/auth/register">
            Créer un compte
          </a>
          <a className="inline-flex items-center justify-center rounded-md border border-neutral-300 px-5 py-3 text-sm font-medium hover:bg-neutral-50"
             href="/listings">
            Explorer les annonces
          </a>
        </div>
      </section>
    </main>
  );
}
