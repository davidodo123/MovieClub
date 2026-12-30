import type { Metadata } from "next";
import { diario, getPelis } from "@/lib/datos";
import { ListaReviews } from "./ListaReviews";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Reviews", description: "Lo que he escrito de cada peli." };

export default async function Reviews() {
  const filas = diario(await getPelis())
    .filter((r) => r.v.review)
    .map(({ peli, v }) => ({ slug: peli.slug, nombre: peli.nombre, anio: peli.anio, poster: peli.poster, nota: v.nota, fecha: v.fecha!, review: v.review! }));
  return (
    <>
      <h1>Reviews</h1>
      <ListaReviews filas={filas} />
    </>
  );
}
