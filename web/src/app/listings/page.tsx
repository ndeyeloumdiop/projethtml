import Link from "next/link";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ListingsPage() {
  const listings = await prisma.listing.findMany({
    where: { status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
    include: { images: true },
    take: 50,
  });
  return (
    <main className="min-h-screen px-4 py-10 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Annonces</h1>
          <Link href="/listings/new" className="rounded-md bg-black text-white px-3 py-1.5 text-sm">Nouvelle annonce</Link>
        </div>
        <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
          {listings.map((l) => (
            <li key={l.id} className="border rounded-lg p-3">
              {l.images?.[0]?.url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.images[0].url} alt={l.title} className="w-full h-40 object-cover rounded" />
              )}
              <h3 className="mt-2 font-semibold line-clamp-1">{l.title}</h3>
              <p className="text-sm text-neutral-600 line-clamp-2">{l.description}</p>
              <p className="mt-1 font-medium">{l.price} XOF</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
