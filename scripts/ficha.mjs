// Lee la ficha de una peli en Letterboxd. La usan letterboxd.mjs y guardar.mjs.
import { texto } from "../lib/util.mjs";

const GENEROS = {
  Action: "Acción", Adventure: "Aventura", Animation: "Animación", Comedy: "Comedia", Crime: "Crimen",
  Documentary: "Documental", Drama: "Drama", Family: "Familia", Fantasy: "Fantasía", History: "Historia",
  Horror: "Terror", Music: "Música", Mystery: "Misterio", Romance: "Romance", "Science Fiction": "Ciencia ficción",
  Thriller: "Suspense", "TV Movie": "Película de TV", War: "Bélica", Western: "Western",
};

export async function ficha(url) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status}`);
  const html = await r.text();
  const crudo = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!crudo) throw new Error("sin ficha");
  const j = JSON.parse(crudo.replace(/\/\*[\s\S]*?\*\//g, ""));
  const dur = j.duration?.match(/PT(?:(\d+)H)?(?:(\d+)M)?/);
  const esPeli = html.match(/data-tmdb-type="(\w+)"/)?.[1] === "movie";
  return {
    director: j.director?.map((d) => d.name).join(", ") || null,
    reparto: (j.actor ?? []).slice(0, 8).map((a) => a.name),
    generos: [j.genre ?? []].flat().map((g) => GENEROS[g] ?? g),
    minutos: dur ? Number(dur[1] ?? 0) * 60 + Number(dur[2] ?? 0) || null : null,
    poster: j.image ?? null,
    sinopsis: j.description ? texto(j.description) : null,
    idioma: j.description ? "en" : null,
    tmdb: esPeli ? Number(html.match(/data-tmdb-id="(\d+)"/)?.[1]) || null : null,
  };
}

/** Rellena lo que le falte a la peli con su ficha. */
export async function completar(p) {
  const f = await ficha(p.url.replace(/letterboxd\.com\/[^/]+\/film\//, "letterboxd.com/film/").replace(/(\/film\/[^/]+\/).*/, "$1"));
  for (const k in f) if (p[k] == null || p[k].length === 0) p[k] = f[k];
  p.revisada = true;
}
