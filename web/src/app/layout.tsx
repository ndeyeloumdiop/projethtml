import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SecondeVie — Seconde main Sénégal",
  description:
    "Achetez, vendez ou donnez des objets d'occasion au Sénégal. Sécurisé, local et simple.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <header className="border-b">
          <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
            <Link href="/" className="font-semibold">SecondeVie</Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/listings">Annonces</Link>
              <Link href="/auth/login">Connexion</Link>
              <Link href="/auth/register" className="rounded-md bg-black text-white px-3 py-1.5">Créer un compte</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t mt-10">
          <div className="max-w-5xl mx-auto px-4 py-6 text-sm text-neutral-500">
            © {new Date().getFullYear()} SecondeVie — Dakar, Sénégal
          </div>
        </footer>
      </body>
    </html>
  );
}
