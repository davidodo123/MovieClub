import { cache } from "react";
import pelisBase from "@/data/pelis.json";
import entradasBase from "@/data/entradas.json";
import postersBase from "@/data/posters.json";
import topsBase from "@/data/tops.json";
import { leerRss, mezclar } from "./util.mjs";

export const USUARIO = "davidodo";
export const PERFIL = `https://letterboxd.com/${USUARIO}/`;

export type Visionado = { fecha: string | null; nota: number | null; repetida: boolean; review: string | null };
export type Peli = {
  slug: string; nombre: string; titulo: string | null; anio: number; nota: number | null; like: boolean;
  director: string | null; reparto: string[]; generos: string[]; minutos: number | null; poster: string | null;
  saga: string | null; sinopsis: string | null; idioma: string | null; tmdb: number | null; url: string;
  visionados: Visionado[];
};
export type Entrada = {
  id: string; peli: string | null; fecha: string; hora: string | null; cine: string | null;
  sala: string | null; butaca: string | null; color: string;
};
export type Top = {
  slug: string; nombre: string; descripcion: string; url: string;
  pelis: { nombre: string; anio: number; slug: string; poster: string | null }[];
};

export const entradas = entradasBase as Entrada[];
// Pósters que has elegido en Letterboxd: mandan sobre los que traen el RSS y el export.
const posters = postersBase as Record<string, string>;
const conPoster = <T extends { slug: string; poster: string | null }>(p: T): T => ({ ...p, poster: posters[p.slug] ?? p.poster });
export const tops = (topsBase as Top[]).map((t) => ({ ...t, pelis: t.pelis.map(conPoster) }));
export const FAVORITAS = ["the-perks-of-being-a-wallflower-2012", "fantastic-mr-fox-2009", "babylon-2022", "past-lives-2023"];

/** Tus pelis del export más lo que hayas registrado después en Letterboxd. */
export const getPelis = cache(async (): Promise<Peli[]> => {
  const base = (pelisBase as unknown as Peli[]).map((p) => ({ ...p }));
  try {
    const r = await fetch(`${PERFIL}rss/`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`RSS ${r.status}`);
    return mezclar(base, leerRss(await r.text())).map(conPoster);
  } catch (e) {
    console.warn("Letterboxd no responde, uso los datos guardados:", (e as Error).message);
    return base.map(conPoster);
  }
});

export async function getPeli(slug: string): Promise<Peli | undefined> {
  const p = (await getPelis()).find((x) => x.slug === slug);
  return p && !p.sinopsis ? completar(p) : p;
}

/** Ficha en español para pelis nuevas. Solo si hay TMDB_API_KEY; sin ella se ve lo que da el RSS. */
async function completar(p: Peli): Promise<Peli> {
  const key = process.env.TMDB_API_KEY;
  if (!key || !p.tmdb) return p;
  try {
    const r = await fetch(
      `https://api.themoviedb.org/3/movie/${p.tmdb}?language=es-ES&append_to_response=credits&api_key=${key}`,
      { next: { revalidate: 604800 }, signal: AbortSignal.timeout(8000) },
    );
    if (!r.ok) return p;
    const j = await r.json();
    return {
      ...p,
      titulo: j.title && j.title !== p.nombre ? j.title : null,
      director: j.credits.crew.filter((c: { job: string }) => c.job === "Director").map((c: { name: string }) => c.name).join(", ") || null,
      reparto: j.credits.cast.slice(0, 8).map((c: { name: string }) => c.name),
      generos: j.genres.map((g: { name: string }) => g.name),
      minutos: j.runtime || null,
      sinopsis: j.overview || null,
      idioma: "es",
    };
  } catch {
    return p;
  }
}

export type Registro = { peli: Peli; v: Visionado };
export const diario = (pelis: Peli[]): Registro[] =>
  pelis
    .flatMap((peli) => peli.visionados.filter((v) => v.fecha).map((v) => ({ peli, v })))
    .reverse() // a igual fecha, primero la registrada más tarde
    .sort((a, b) => b.v.fecha!.localeCompare(a.v.fecha!));

export const entradaDe = (slug: string) => entradas.find((e) => e.peli === slug);

export const fecha = (iso: string, op: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("es-ES", { ...op, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
