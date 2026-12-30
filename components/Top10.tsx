/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Estrellas } from "@/components/Estrellas";
import { Inclinado } from "@/components/Inclinado";
import { Poster } from "@/components/Poster";
import { type Peli, type Top, diario, entradaDe, fecha } from "@/lib/datos";

export const anioDe = (top: Top) => top.nombre.match(/20\d\d/)![0];

/** Lo visto en un año, sin repetir y empezando por la última. */
const vistasEn = (anio: string, pelis: Peli[]) =>
  [...new Set(diario(pelis).filter((r) => r.v.fecha!.startsWith(anio)).map((r) => r.peli))];

function Mural({ pelis }: { pelis: Peli[] }) {
  const fotos = pelis.flatMap((p) => (p.poster?.includes("image.tmdb.org") ? p.poster.replace("/w500/", "/w154/") : [])).slice(0, 60);
  return <div className="mural-posters" aria-hidden="true">{fotos.map((src) => <img key={src} src={src} alt="" width={154} height={231} decoding="async" />)}</div>;
}

/** Panel del inicio que lleva a /top10. */
export function PanelTop10({ top, pelis }: { top: Top; pelis: Peli[] }) {
  const anio = anioDe(top);
  return (
    <section className="mural panel">
      <Mural pelis={vistasEn(anio, pelis)} />
      <h2>Mi top <b>10</b> de {anio}</h2>
      <Link className="boton" href="/top10">Ver mi top 10</Link>
    </section>
  );
}

/** Los diez primeros puestos del top del año, con lo que escribí de cada una. */
export function Top10({ top, pelis }: { top: Top; pelis: Peli[] }) {
  const anio = anioDe(top);
  const porSlug = new Map(pelis.map((p) => [p.slug, p]));
  const vistas = vistasEn(anio, pelis);

  return (
    <section className="top10">
      <header className="mural">
        <Mural pelis={vistas} />
        <h1><b>{vistas.length}</b> pelis en {anio}. Me quedo con diez.</h1>
        <p><Link href={`/tops/${top.slug}`}>Ver los {top.pelis.length} puestos</Link></p>
      </header>
      <ol>
        {top.pelis.slice(0, 10).map((x, i) => {
          const p = porSlug.get(x.slug);
          const review = p?.visionados.find((v) => v.review)?.review;
          const vista = p?.visionados.find((v) => v.fecha)?.fecha;
          const poster = <Poster src={p?.poster ?? x.poster} alt={`Póster de ${x.nombre}`} ancho="(max-width: 640px) 80vw, 340px" />;
          return (
            <li key={x.slug}>
              {p ? <Link href={`/peli/${p.slug}`} tabIndex={-1} aria-hidden="true"><Inclinado asoma={entradaDe(p.slug)?.id}>{poster}</Inclinado></Link> : poster}
              <div>
                <span className="puesto" aria-label={`Puesto ${i + 1}`}>{String(i + 1).padStart(2, "0")}</span>
                <h2>{p ? <Link href={`/peli/${p.slug}`}>{x.nombre}</Link> : x.nombre}</h2>
                <p className="ficha-pie"><Estrellas nota={p?.nota ?? null} /> {p?.director}</p>
                {review ? <p className="cita">{review}</p> : vista && <p className="cita">La vi el {fecha(vista)}.</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
