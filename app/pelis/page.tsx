import type { Metadata } from "next";
import { Suspense } from "react";
import { entradaDe, getPelis } from "@/lib/datos";
import { Catalogo } from "./Catalogo";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Pelis", description: "Todas las pelis que he visto, con buscador y filtros." };

export default async function Pelis() {
  const pelis = (await getPelis()).reverse().map((p) => ({
    slug: p.slug, nombre: p.nombre, titulo: p.titulo, anio: p.anio, nota: p.nota, poster: p.poster,
    director: p.director, generos: p.generos, vista: p.visionados[0]?.fecha ?? "", entrada: entradaDe(p.slug)?.id,
  }));
  return (
    <>
      <h1>Todas las pelis</h1>
      <Suspense fallback={<p className="aviso" role="status">Colocando las pelis…</p>}><Catalogo pelis={pelis} /></Suspense>
    </>
  );
}
