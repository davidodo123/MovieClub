/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Apertura } from "@/components/Apertura";
import { Estrellas } from "@/components/Estrellas";
import { Inclinado } from "@/components/Inclinado";
import { Poster } from "@/components/Poster";
import { type Peli, type Top, diario, entradaDe, fecha } from "@/lib/datos";

export const anioDe = (top: Top) => top.nombre.match(/20\d\d/)![0];

/** Lo visto en un año, sin repetir y empezando por la última. */
const vistasEn = (anio: string, pelis: Peli[]) =>
  [...new Set(diario(pelis).filter((r) => r.v.fecha!.startsWith(anio)).map((r) => r.peli))];

/** El mismo póster más pequeño, en TMDB o en Letterboxd. */
const reducido = (p: Peli, tmdb: number, letterboxd: string) => p.poster?.replace("/w500/", `/w${tmdb}/`).replace("-0-600-0-900-crop", `-0-${letterboxd}-crop`) ?? "";

/** Panel del inicio que lleva a /top10. */
export function PanelTop10({ top, pelis }: { top: Top; pelis: Peli[] }) {
  const anio = anioDe(top);
  return (
    <section className="panel">
      <div>
        <h1>Mi top 10 de {anio}</h1>
        <Link className="boton" href="/top10">Ver mi top 10</Link>
      </div>
      <div className="panel-posters" aria-hidden="true">
        {vistasEn(anio, pelis).filter((p) => p.poster).slice(0, 60).map((p) => <img key={p.slug} src={reducido(p, 154, "150-0-225")} alt="" width={154} height={231} decoding="async" />)}
      </div>
    </section>
  );
}

/** Los diez primeros puestos del top del año, con lo que escribí de cada una. */
export function Top10({ top, pelis }: { top: Top; pelis: Peli[] }) {
  const anio = anioDe(top);
  const porSlug = new Map(pelis.map((p) => [p.slug, p]));
  const diez = top.pelis.slice(0, 10);
  const vistas = vistasEn(anio, pelis).filter((p) => p.poster);
  const elegidas = diez.flatMap((x) => {
    const i = vistas.findIndex((p) => p.slug === x.slug);
    return i < 0 ? [] : [{ i, src: reducido(vistas[i], 342, "300-0-450") }];
  });

  return (
    <section className="top10">
      <Apertura posters={vistas.map((p) => reducido(p, 92, "70-0-105"))} elegidas={elegidas} />
      <div className="titular"><h1>Mi top 10 de {anio}</h1><Link href={`/tops/${top.slug}`}>Ver los {top.pelis.length} puestos</Link></div>
      <ol>
        {diez.map((x, i) => {
          const p = porSlug.get(x.slug);
          const review = p?.visionados.find((v) => v.review)?.review;
          const vista = p?.visionados.find((v) => v.fecha)?.fecha;
          const poster = <Poster src={p?.poster ?? x.poster} alt={`Póster de ${x.nombre}`} ancho="(max-width: 760px) 104px, 150px" />;
          return (
            <li key={x.slug}>
              <span className="puesto" aria-label={`Puesto ${i + 1}`}>{i + 1}</span>
              {p ? <Link href={`/peli/${p.slug}`} tabIndex={-1} aria-hidden="true"><Inclinado asoma={entradaDe(p.slug)?.id}>{poster}</Inclinado></Link> : poster}
              <div>
                <h2>{p ? <Link href={`/peli/${p.slug}`}>{x.nombre}</Link> : x.nombre}</h2>
                <p className="ficha-pie"><Estrellas nota={p?.nota ?? null} /> {p?.director}</p>
              </div>
              {review ? <p className="cita">{review}</p> : vista && <p className="cita">La vi el {fecha(vista)}.</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
