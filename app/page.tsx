import Link from "next/link";
import { Entrada } from "@/components/Entrada";
import { Estrellas } from "@/components/Estrellas";
import { Ficha } from "@/components/Ficha";
import { Inclinado } from "@/components/Inclinado";
import { Poster } from "@/components/Poster";
import { FAVORITAS, diario, entradaDe, entradas, fecha, getPelis, tops } from "@/lib/datos";

export const revalidate = 3600;

export default async function Inicio() {
  const pelis = await getPelis();
  const porSlug = new Map(pelis.map((p) => [p.slug, p]));
  const registros = diario(pelis);
  const recientes = registros.slice(0, 12);
  const conReview = registros.filter((r) => r.v.review);
  const [primera, ...otras] = conReview.slice(0, 5);
  const ultima = entradas[0];
  const topAnio = tops[0];
  const favoritas = FAVORITAS.flatMap((s) => porSlug.get(s) ?? []);

  return (
    <>
      <section className="portada">
        <div className="portada-texto">
          <h1>{pelis.length} pelis vistas. De {entradas.length} guardo la entrada.</h1>
          <p>
            La más reciente es del {fecha(ultima.fecha)}: {ultima.cine}, sala {ultima.sala}, butaca {Number(ultima.butaca)}.
          </p>
          <Link className="boton" href="/cine">Ver todas las entradas</Link>
        </div>
        <ul className="tira">
          {entradas.slice(0, 6).map((e) => (
            <li key={e.id}>
              <Link href={`/peli/${e.peli}`} aria-label={`${porSlug.get(e.peli!)?.nombre}, vista en el cine el ${fecha(e.fecha)}`}>
                <Entrada id={e.id} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="titular"><h2>Lo último que he visto</h2><Link href="/pelis">Todas las pelis</Link></div>
        <ul className="rejilla corta">
          {recientes.map(({ peli, v }) => (
            <li key={peli.slug + v.fecha}>
              <time dateTime={v.fecha!}>{fecha(v.fecha!, { day: "numeric", month: "short" })}</time>
              <Ficha p={{ ...peli, nota: v.nota, entrada: entradaDe(peli.slug)?.id }} />
            </li>
          ))}
        </ul>
      </section>

      {primera && (
        <section className="opiniones">
          <article className="opinion-grande">
            <Link href={`/peli/${primera.peli.slug}`}><Inclinado asoma={entradaDe(primera.peli.slug)?.id}><Poster src={primera.peli.poster} alt={`Póster de ${primera.peli.nombre}`} ancho="(max-width: 640px) 150px, 250px" /></Inclinado></Link>
            <div>
              <h2>Última review</h2>
              <blockquote>{primera.v.review}</blockquote>
              <p><Link href={`/peli/${primera.peli.slug}`}>{primera.peli.nombre}</Link> <Estrellas nota={primera.v.nota} /></p>
            </div>
          </article>
          <ul className="opinion-lista">
            {otras.map(({ peli, v }) => (
              <li key={peli.slug + v.fecha}>
                <Link href={`/peli/${peli.slug}`}>{peli.nombre}</Link>
                <Estrellas nota={v.nota} alto={14} />
                <p>{v.review}</p>
              </li>
            ))}
            <li><Link className="boton" href="/reviews">Leer las {conReview.length} reviews</Link></li>
          </ul>
        </section>
      )}

      <section>
        <div className="titular"><h2>{topAnio.nombre}</h2><Link href={`/tops/${topAnio.slug}`}>Los {topAnio.pelis.length} puestos</Link></div>
        <ol className="podio">
          {topAnio.pelis.slice(0, 5).map((x, i) => (
            <li key={x.slug}><Ficha puesto={i + 1} ancho={i ? undefined : "(max-width: 640px) 92vw, 360px"} p={{ ...x, nota: porSlug.get(x.slug)?.nota ?? null, poster: porSlug.get(x.slug)?.poster ?? x.poster, entrada: entradaDe(x.slug)?.id }} /></li>
          ))}
        </ol>
      </section>

      <section className="favoritas">
        <h2>Las de siempre</h2>
        <ul>{favoritas.map((p) => <li key={p.slug}><Ficha p={{ ...p, entrada: entradaDe(p.slug)?.id }} nota={false} /></li>)}</ul>
      </section>
    </>
  );
}
