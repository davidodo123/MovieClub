"use client";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Ficha, type Mini } from "@/components/Ficha";

type Fila = Mini & { titulo: string | null; director: string | null; generos: string[]; vista: string };
const TANDA = 60;
const plano = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const ORDEN: Record<string, [string, (a: Fila, b: Fila) => number]> = {
  vista: ["Vistas hace poco", (a, b) => b.vista.localeCompare(a.vista)],
  nota: ["Mejor nota", (a, b) => (b.nota ?? 0) - (a.nota ?? 0)],
  peor: ["Peor nota", (a, b) => (a.nota ?? 9) - (b.nota ?? 9)],
  estreno: ["Estreno más nuevo", (a, b) => b.anio - a.anio],
  viejas: ["Estreno más antiguo", (a, b) => a.anio - b.anio],
  titulo: ["Título", (a, b) => a.nombre.localeCompare(b.nombre, "es")],
};

export function Catalogo({ pelis }: { pelis: Fila[] }) {
  const params = useSearchParams();
  const [limite, setLimite] = useState(TANDA);
  const v = (k: string) => params.get(k) ?? "";
  const [q, genero, nota, orden, cine] = [v("q"), v("genero"), v("nota"), v("orden") || "vista", v("cine")];

  function poner(k: string, valor: string) {
    const n = new URLSearchParams(window.location.search);
    if (valor) n.set(k, valor);
    else n.delete(k);
    window.history.replaceState(null, "", n.size ? `?${n}` : window.location.pathname);
    setLimite(TANDA);
  }

  const generos = useMemo(() => [...new Set(pelis.flatMap((p) => p.generos))].sort((a, b) => a.localeCompare(b, "es")), [pelis]);
  const lista = useMemo(() => {
    const b = plano(q.trim());
    return pelis
      .filter((p) =>
        (!b || plano(`${p.nombre} ${p.titulo ?? ""} ${p.director ?? ""} ${p.anio}`).includes(b)) &&
        (!genero || p.generos.includes(genero)) &&
        (!nota || p.nota === Number(nota)) &&
        (!cine || p.entrada))
      .sort((ORDEN[orden] ?? ORDEN.vista)[1]);
  }, [pelis, q, genero, nota, orden, cine]);

  return (
    <>
      <div className="filtros">
        <label className="ancho">Buscar<input type="search" value={q} onChange={(e) => poner("q", e.target.value)} placeholder="Título, director o año" /></label>
        <label>Género<select value={genero} onChange={(e) => poner("genero", e.target.value)}><option value="">Todos</option>{generos.map((g) => <option key={g}>{g}</option>)}</select></label>
        <label>Nota<select value={nota} onChange={(e) => poner("nota", e.target.value)}><option value="">Cualquiera</option>{[5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5].map((n) => <option key={n} value={n}>{String(n).replace(".", ",")}</option>)}</select></label>
        <label>Ordenar<select value={orden} onChange={(e) => poner("orden", e.target.value)}>{Object.entries(ORDEN).map(([k, [n]]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="casilla"><input type="checkbox" checked={!!cine} onChange={(e) => poner("cine", e.target.checked ? "1" : "")} />Con entrada de cine</label>
      </div>
      <p className="cuenta" role="status">{lista.length === 1 ? "1 peli" : `${lista.length} pelis`}</p>
      {lista.length ? (
        <ul className="rejilla">{lista.slice(0, limite).map((p) => <li key={p.slug}><Ficha p={p} /></li>)}</ul>
      ) : (
        <div className="aviso">
          <p>No tengo ninguna peli con esos filtros.</p>
          <button className="boton" onClick={() => { window.history.replaceState(null, "", window.location.pathname); setLimite(TANDA); }}>Quitar filtros</button>
        </div>
      )}
      {lista.length > limite && <button className="boton mas" onClick={() => setLimite(limite + TANDA)}>Ver {Math.min(TANDA, lista.length - limite)} más</button>}
    </>
  );
}
