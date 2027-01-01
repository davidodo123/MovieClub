import type { Metadata } from "next";
import Link from "next/link";
import { Entrada } from "@/components/Entrada";
import { Estrellas } from "@/components/Estrellas";
import { entradas, fecha, getPelis } from "@/lib/datos";

export const revalidate = 3600;
export const metadata: Metadata = { title: "En el cine", description: "Las entradas de las pelis que he visto en el cine." };

export default async function Cine() {
  const porSlug = new Map((await getPelis()).map((p) => [p.slug, p]));
  const anios = [...new Set(entradas.map((e) => e.fecha.slice(0, 4)))];
  return (
    <>
      <h1>En el cine</h1>
      <p className="entradilla">Una entrada por cada vez que voy. Entra en cualquiera para darle la vuelta y ver la sesión.</p>
      {/* Es una página HTML suelta, fuera de Next: enlace normal, con carga completa */}
      <p className="crear"><a className="boton" href="/crear-entrada">Crear entrada</a></p>
      {anios.map((a) => (
        <section key={a} className="anio">
          <h2>{a}</h2>
          <ul className="taquilla">
            {entradas.filter((e) => e.fecha.startsWith(a)).map((e) => {
              const p = porSlug.get(e.peli!);
              return (
                <li key={e.id}>
                  <Link href={`/peli/${e.peli}`}>
                    <Entrada id={e.id} perezosa />
                    <span className="ficha-nombre">{p?.nombre}</span>
                    <span className="ficha-pie">{fecha(e.fecha, { day: "numeric", month: "long" })} <Estrellas nota={p?.nota ?? null} alto={13} /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
