import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ficha } from "@/components/Ficha";
import { Poster } from "@/components/Poster";
import { entradaDe, getPelis, tops } from "@/lib/datos";

export const revalidate = 3600;
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => tops.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: tops.find((t) => t.slug === slug)?.nombre };
}

export default async function TopPagina({ params }: Props) {
  const { slug } = await params;
  const top = tops.find((t) => t.slug === slug);
  if (!top) notFound();
  const porSlug = new Map((await getPelis()).map((p) => [p.slug, p]));
  // Las listas "Top AÑO" van por puestos; el resto no tiene orden.
  const conPuesto = /^top 20\d\d$/i.test(top.nombre);
  return (
    <>
      <h1>{top.nombre}</h1>
      <p className="entradilla">{top.descripcion || `${top.pelis.length} pelis`}</p>
      <ol className={`rejilla${conPuesto ? " puestos" : ""}`}>
        {top.pelis.map((x, i) => {
          const p = porSlug.get(x.slug);
          return (
            <li key={x.slug}>
              {p ? <Ficha p={{ ...p, entrada: entradaDe(p.slug)?.id }} puesto={conPuesto ? i + 1 : undefined} /> : (
                <div className="ficha pendiente"><Poster src={x.poster} /><span className="ficha-nombre">{x.nombre}</span><span className="ficha-pie">{x.anio}, sin ver</span></div>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
