import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { Raton } from "@/components/Raton";
import { PERFIL } from "@/lib/datos";
import "./globals.css";

// Una sola letra para toda la web.
const letra = Instrument_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--letra" });

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(dominio ? `https://${dominio}` : "http://localhost:3000"),
  title: { default: "Davidodo, diario de cine", template: "%s · Davidodo" },
  description: "Las pelis que veo, lo que pienso de ellas y las entradas de las que vi en el cine.",
};
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={letra.variable}>
      <body>
        <Raton />
        <a className="saltar" href="#contenido">Saltar al contenido</a>
        <header className="cabecera">
          <Link href="/" className="logo">Davidodo</Link>
          <Nav />
          <form action="/pelis" role="search">
            <input type="search" name="q" placeholder="Buscar peli o director" aria-label="Buscar peli o director" />
          </form>
        </header>
        <main id="contenido">{children}</main>
        <footer className="pie">
          <div>
            <p><a href={PERFIL}>Mi perfil en Letterboxd</a></p>
            <p className="legal">Fichas y pósters de TMDB y Letterboxd. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
