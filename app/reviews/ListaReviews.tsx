"use client";
import Link from "next/link";
import { useState } from "react";
import { Estrellas } from "@/components/Estrellas";
import { Poster } from "@/components/Poster";

type Fila = { slug: string; nombre: string; anio: number; poster: string | null; nota: number | null; fecha: string; review: string };
const TANDA = 30;
const dia = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function ListaReviews({ filas }: { filas: Fila[] }) {
  const [largas, setLargas] = useState(false);
  const [limite, setLimite] = useState(TANDA);
  const lista = largas ? filas.filter((f) => f.review.length > 200) : filas;
  return (
    <>
      <div className="filtros">
        <label className="casilla"><input type="checkbox" checked={largas} onChange={(e) => { setLargas(e.target.checked); setLimite(TANDA); }} />Solo las largas</label>
      </div>
      <p className="cuenta" role="status">{lista.length} reviews</p>
      <ul className="resenas">
        {lista.slice(0, limite).map((f) => (
          <li key={f.slug + f.fecha}>
            <Link href={`/peli/${f.slug}`} tabIndex={-1} aria-hidden="true" prefetch={false}><Poster src={f.poster} /></Link>
            <div>
              <h2><Link href={`/peli/${f.slug}`} prefetch={false}>{f.nombre}</Link></h2>
              <p className="ficha-pie">{f.anio} <Estrellas nota={f.nota} alto={14} /> <time dateTime={f.fecha}>{dia.format(new Date(f.fecha))}</time></p>
              <p className="cuerpo">{f.review}</p>
            </div>
          </li>
        ))}
      </ul>
      {lista.length > limite && <button className="boton mas" onClick={() => setLimite(limite + TANDA)}>Ver {Math.min(TANDA, lista.length - limite)} más</button>}
    </>
  );
}
