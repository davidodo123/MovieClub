import type { Metadata } from "next";
import Link from "next/link";
import { Poster } from "@/components/Poster";
import { getPelis, tops } from "@/lib/datos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Tops", description: "Mis listas de pelis." };

export default async function Tops() {
  const porSlug = new Map((await getPelis()).map((p) => [p.slug, p]));
  return (
    <>
      <h1>Tops y listas</h1>
      <ul className="listas">
        {tops.map((t) => (
          <li key={t.slug}>
            <Link href={`/tops/${t.slug}`}>
              <span className="abanico">{t.pelis.slice(0, 5).map((x) => <Poster key={x.slug} src={porSlug.get(x.slug)?.poster ?? x.poster} />)}</span>
              <h2>{t.nombre}</h2>
              <p>{t.pelis.length} pelis{t.descripcion && `. ${t.descripcion}`}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
