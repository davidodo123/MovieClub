import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Estrellas } from "@/components/Estrellas";
import { Ficha } from "@/components/Ficha";
import { Inclinado } from "@/components/Inclinado";
import { Poster } from "@/components/Poster";
import { Ticket } from "@/components/Ticket";
import { entradaDe, entradas, fecha, getPeli, getPelis, tops } from "@/lib/datos";

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }> };

// Se generan de antemano las que tienen entrada; el resto, en su primera visita.
export const generateStaticParams = () => entradas.flatMap((e) => (e.peli ? [{ slug: e.peli }] : []));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPeli((await params).slug);
  if (!p) return { title: "Peli no encontrada" };
  const review = p.visionados.find((v) => v.review)?.review;
  return {
    title: `${p.nombre} (${p.anio})`,
    description: (review ?? p.sinopsis ?? "").slice(0, 160),
    openGraph: p.poster ? { images: [p.poster] } : undefined,
  };
}

export default async function PeliPagina({ params }: Props) {
  const p = await getPeli((await params).slug);
  if (!p) notFound();
  const e = entradaDe(p.slug);
  const reviews = p.visionados.filter((v) => v.review);
  const fechas = p.visionados.filter((v) => v.fecha);
  const enTops = tops.flatMap((t) => {
    const i = t.pelis.findIndex((x) => x.slug === p.slug);
    return i < 0 ? [] : [{ t, puesto: /^top 20\d\d$/i.test(t.nombre) ? i + 1 : null }];
  });
  const directores = p.director?.split(", ") ?? [];
  const relacionadas = (await getPelis())
    .filter((x) => x.slug !== p.slug && ((p.saga && x.saga === p.saga) || x.director?.split(", ").some((d) => directores.includes(d))))
    .sort((a, b) => Number(b.saga === p.saga && !!p.saga) - Number(a.saga === p.saga && !!p.saga) || (b.nota ?? 0) - (a.nota ?? 0))
    .slice(0, 6);

  return (
    <article className="peli" style={e && ({ "--ticket": e.color } as CSSProperties)}>
      <header className="peli-cabeza">
        <Inclinado><Poster src={p.poster} alt={`Póster de ${p.nombre}`} prioridad ancho="(max-width: 640px) 58vw, (max-width: 1000px) 38vw, 380px" /></Inclinado>
        <div>
          <h1>{p.nombre}</h1>
          {p.titulo && <p className="subtitulo">{p.titulo}</p>}
          <p className="peli-nota">
            {p.nota ? <><Estrellas nota={p.nota} alto={30} /><span>{String(p.nota).replace(".", ",")} de 5</span></> : <span>Sin nota</span>}
          </p>
          <dl className="datos">
            <div><dt>Año</dt><dd>{p.anio}{p.minutos ? `, ${p.minutos} min` : ""}</dd></div>
            {directores.length > 0 && <div><dt>Dirección</dt><dd>{directores.map((d, i) => <span key={d}>{i > 0 && ", "}<Link href={`/pelis?q=${encodeURIComponent(d)}`}>{d}</Link></span>)}</dd></div>}
            {p.reparto.length > 0 && <div><dt>Reparto</dt><dd>{p.reparto.join(", ")}</dd></div>}
            {p.generos.length > 0 && <div><dt>Género</dt><dd>{p.generos.map((g, i) => <span key={g}>{i > 0 && ", "}<Link href={`/pelis?genero=${encodeURIComponent(g)}`}>{g}</Link></span>)}</dd></div>}
            {fechas.length > 0 && <div><dt>{fechas.length > 1 ? `Vista ${fechas.length} veces` : "Vista"}</dt><dd>{fechas.map((v) => fecha(v.fecha!)).join("; ")}</dd></div>}
            {enTops.length > 0 && <div><dt>En mis listas</dt><dd>{enTops.map(({ t, puesto }, i) => <span key={t.slug}>{i > 0 && ", "}<Link href={`/tops/${t.slug}`}>{t.nombre}{puesto && ` (puesto ${puesto})`}</Link></span>)}</dd></div>}
          </dl>
          {p.sinopsis && <p className="sinopsis" lang={p.idioma ?? "es"}>{p.sinopsis}</p>}
        </div>
      </header>

      <div className={`peli-cuerpo${e ? " con-entrada" : ""}`}>
        <section>
          <h2>Mi review</h2>
          {reviews.length ? reviews.map((v, i) => (
            <div key={i} className="review">
              <p className={`cuerpo${v.review!.length < 140 ? " breve" : ""}`}>{v.review}</p>
              <p className="ficha-pie">{v.fecha && <time dateTime={v.fecha}>{fecha(v.fecha)}</time>} {reviews.length > 1 && <Estrellas nota={v.nota} alto={14} />}</p>
            </div>
          )) : <p className="aviso">De esta no escribí nada{p.nota ? ", solo le puse nota" : ""}.</p>}
          <p><a href={p.url}>Ver en Letterboxd</a></p>
          {e && (
            <dl className="datos">
              <div><dt>Sesión</dt><dd>{fecha(e.fecha)}{e.hora && `, ${e.hora}`}</dd></div>
              {e.cine && <div><dt>Cine</dt><dd>{e.cine}</dd></div>}
              {e.sala && <div><dt>Sala</dt><dd>{e.sala}</dd></div>}
              {e.butaca && <div><dt>Butaca</dt><dd>{Number(e.butaca)}</dd></div>}
            </dl>
          )}
        </section>
        {e && (
          <section className="sesion">
            <h2>La entrada</h2>
            <Ticket id={e.id} nombre={p.nombre} />
          </section>
        )}
      </div>

      {relacionadas.length > 0 && (
        <section>
          <h2>De la misma saga o dirección</h2>
          <ul className="rejilla corta">{relacionadas.map((x) => <li key={x.slug}><Ficha p={{ ...x, entrada: entradaDe(x.slug)?.id }} /></li>)}</ul>
        </section>
      )}
    </article>
  );
}
