// Pone en la web los pósters que has elegido en Letterboxd, y el orden de la lista si es una de las de Tops.
// El export no los trae: abre la lista en Chrome, baja hasta el final y guárdala con Ctrl+S, "Página web completa".
// Uso: npm run posters -- "C:/ruta/Mi lista.html"   (vale pasar varias)
import { readFileSync, writeFileSync } from "node:fs";
import { clave, texto } from "../lib/util.mjs";

const leer = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url), "utf8"));
const guardar = (n, x) => writeFileSync(new URL(`../data/${n}.json`, import.meta.url), JSON.stringify(x, null, 1));
const pelis = leer("pelis"), tops = leer("tops"), posters = leer("posters");

/** Si dos pelis comparten título y año, decide el número de la peli en Letterboxd, que sale en su póster. */
function slugDe(nombre, anio, id) {
  const base = clave(nombre, anio);
  const iguales = pelis.filter((p) => clave(p.nombre, p.anio) === base);
  if (iguales.length < 2) return iguales[0]?.slug ?? base;
  const suya = iguales.find((p) => p.poster?.includes(`/${id}-`));
  if (!suya) console.warn(`Hay varias "${nombre}" (${anio}) y no sé cuál es: la salto.`);
  return suya?.slug;
}

for (const archivo of process.argv.slice(2)) {
  const html = readFileSync(archivo, "utf8").replace(/&quot;/g, '"');
  const lista = html.split('data-component-class="LazyPoster"').slice(1).flatMap((x) => {
    const [, nombre, anio] = texto(x.match(/data-item-name="([^"]+)"/)?.[1] ?? "").match(/^(.*) \((\d{4})\)$/) ?? [];
    const slug = nombre && slugDe(nombre, anio, x.match(/"uid":"film:(\d+)"/)?.[1]);
    return slug ? [{ slug, nombre, anio: Number(anio), enlace: x.match(/data-item-link="([^"]+)"/)[1],
      elegido: x.includes('"preferredAlternativePosterId"'), tmdb: x.match(/alternative-poster\/[^" ]*\/([A-Za-z0-9]{20,})-0-/)?.[1] }] : [];
  });
  if (!lista.length) throw new Error(`No veo ninguna peli en ${archivo}`);
  const sinCargar = lista.filter((x) => x.elegido && !x.tmdb);
  for (const x of lista) {
    if (x.tmdb) posters[x.slug] = `https://image.tmdb.org/t/p/w500/${x.tmdb}.jpg`;
    else if (!x.elegido) delete posters[x.slug];
  }
  console.log(`${lista.length} pelis, ${lista.filter((x) => x.tmdb).length} con póster elegido.`);
  if (sinCargar.length) console.warn("Sin cargar (baja hasta el final antes de guardar):", sinCargar.map((x) => x.nombre).join(", "));

  const nombre = texto(html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ?? "");
  const top = tops.find((t) => t.nombre === nombre);
  if (!top) continue;
  const antes = new Map(top.pelis.map((p) => [p.slug, p]));
  const faltan = top.pelis.filter((p) => !lista.some((x) => x.slug === p.slug));
  if (faltan.length) console.warn(`Ya no están en "${nombre}":`, faltan.map((p) => p.nombre).join(", "));
  top.pelis = lista.map((x) => antes.get(x.slug) ?? { nombre: x.nombre, anio: x.anio, slug: x.slug, url: `https://letterboxd.com${x.enlace}`, poster: null });
}
guardar("posters", Object.fromEntries(Object.entries(posters).sort(([a], [b]) => a.localeCompare(b))));
guardar("tops", tops);
