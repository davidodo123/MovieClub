import type { Metadata, Viewport } from "next";
import { Barlow_Semi_Condensed, Michroma } from "next/font/google";
import Link from "next/link";
import { Horizonte } from "@/components/Horizonte";
import { Nav } from "@/components/Nav";
import { Raton } from "@/components/Raton";
import { PERFIL } from "@/lib/datos";
import "./globals.css";

// Las dos tipografías de las entradas: Michroma en el anverso, Barlow en el reverso.
const texto = Barlow_Semi_Condensed({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--f-texto" });
const titulo = Michroma({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--f-titulo" });

const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const metadata: Metadata = {
  metadataBase: new URL(dominio ? `https://${dominio}` : "http://localhost:3000"),
  title: { default: "Davidodo, diario de cine", template: "%s · Davidodo" },
  description: "Las pelis que veo, lo que pienso de ellas y las entradas de las que vi en el cine.",
};
export const viewport: Viewport = { themeColor: "#0c1a22", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${texto.variable} ${titulo.variable}`}>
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
          <Horizonte />
          <div>
            <p><a href={PERFIL}>Mi perfil en Letterboxd</a></p>
            <p className="legal">Fichas y pósters de TMDB y Letterboxd. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
