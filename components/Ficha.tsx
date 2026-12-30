import Link from "next/link";
import { Estrellas } from "./Estrellas";
import { Inclinado } from "./Inclinado";
import { Poster } from "./Poster";

export type Mini = { slug: string; nombre: string; anio: number; nota: number | null; poster: string | null; entrada?: string };

export function Ficha({ p, nota = true, puesto, ancho }: { p: Mini; nota?: boolean; puesto?: number; ancho?: string }) {
  return (
    <Link className="ficha" href={`/peli/${p.slug}`} prefetch={false}>
      <Inclinado asoma={p.entrada}><Poster src={p.poster} alt={p.poster ? "" : p.nombre} ancho={ancho} /></Inclinado>
      <span className="ficha-nombre">{puesto && <b>{puesto}</b>} {p.nombre}</span>
      <span className="ficha-pie">
        {p.anio} {nota && <Estrellas nota={p.nota} alto={13} />}
        {p.entrada && <span className="marca-cine">Entrada</span>}
      </span>
    </Link>
  );
}
