// Actualiza data/pelis.json y data/tops.json con tu export de Letterboxd.
// Uso: npm run letterboxd -- "C:/ruta/letterboxd-davidodo-....zip"
// (también acepta la carpeta ya descomprimida)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { clave, leerRss, mezclar, slug, texto } from "../lib/util.mjs";

const USUARIO = "davidodo";
const PELIS = new URL("../data/pelis.json", import.meta.url);
const TOPS = new URL("../data/tops.json", import.meta.url);
const LISTAS = ["top-2026-1", "top-2025", "top-150-movies", "una-al-ano-no-hace-dano", "sagas-fav", "christopher-nolan", "wes-anderson", "james-bond"];
const GENEROS = {
  Action: "Acción", Adventure: "Aventura", Animation: "Animación", Comedy: "Comedia", Crime: "Crimen",
  Documentary: "Documental", Drama: "Drama", Family: "Familia", Fantasy: "Fantasía", History: "Historia",
  Horror: "Terror", Music: "Música", Mystery: "Misterio", Romance: "Romance", "Science Fiction": "Ciencia ficción",
  Thriller: "Suspense", "TV Movie": "Película de TV", War: "Bélica", Western: "Western",
};

let dir = process.argv[2];
if (!dir || !existsSync(dir)) {
  console.error('Pásame el ZIP de Letterboxd: npm run letterboxd -- "C:/ruta/letterboxd.zip"');
  process.exit(1);
}
if (statSync(dir).isFile()) {
  const destino = mkdtempSync(path.join(tmpdir(), "letterboxd-"));
  const tar = process.platform === "win32" ? "C:/Windows/System32/tar.exe" : "unzip";
  execFileSync(tar, process.platform === "win32" ? ["-xf", dir, "-C", destino] : ["-q", dir, "-d", destino]);
  dir = destino;
}

function filas(csv) {
  const salida = [];
  let fila = [], celda = "", comillas = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i];
    if (comillas) {
      if (c === '"' && csv[i + 1] === '"') (celda += '"'), i++;
      else if (c === '"') comillas = false;
      else celda += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") fila.push(celda), (celda = "");
    else if (c === "\n") fila.push(celda.replace(/\r$/, "")), salida.push(fila), (fila = []), (celda = "");
    else celda += c;
  }
  if (celda || fila.length) salida.push([...fila, celda]);
  return salida;
}
function tabla(archivo, cabecera = 0) {
  const [cols, ...resto] = filas(readFileSync(path.join(dir, archivo), "utf8")).slice(cabecera);
  return resto.filter((f) => f.length > 1).map((f) => Object.fromEntries(cols.map((c, i) => [c, f[i] ?? ""])));
}

const previas = existsSync(PELIS) ? JSON.parse(readFileSync(PELIS, "utf8")) : [];
const cache = new Map(previas.map((p) => [p.url, p]));
const notas = new Map(tabla("ratings.csv").map((r) => [r["Letterboxd URI"], Number(r.Rating)]));
const likes = new Set(tabla("likes/films.csv").map((r) => r["Letterboxd URI"]));
const reviews = new Map(tabla("reviews.csv").map((r) => [r["Letterboxd URI"], texto(r.Review)]));

let pelis = tabla("watched.csv").map((r) => {
  const url = r["Letterboxd URI"];
  const vieja = cache.get(url) ?? previas.find((p) => p.slug === clave(r.Name, r.Year) && p.url.includes("letterboxd.com")) ?? {};
  return {
    titulo: null, director: null, reparto: [], generos: [], minutos: null, poster: null, saga: null,
    sinopsis: null, idioma: null, tmdb: null, ...vieja,
    slug: clave(r.Name, r.Year), nombre: r.Name, anio: Number(r.Year), url,
    nota: notas.get(url) ?? null, like: likes.has(url), visionados: [],
  };
});
const porClave = Map.groupBy(pelis, (p) => p.slug);
const real = async (url) => (await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })).url.match(/\/film\/([^/]+)/)?.[1];

/** La peli de una línea del diario. Si dos comparten título y año, decide el enlace. */
async function peliDe(fila) {
  const c = porClave.get(clave(fila.Name, fila.Year)) ?? [];
  if (c.length < 2) return c[0];
  const id = await real(fila["Letterboxd URI"]);
  for (const p of c) if ((await real(p.url)) === id) return p;
  console.warn(`No sé cuál de las "${fila.Name}" es la del ${fila["Watched Date"]}`);
}
for (const d of tabla("diary.csv")) {
  (await peliDe(d))?.visionados.push({
    fecha: d["Watched Date"] || d.Date, nota: Number(d.Rating) || null,
    repetida: d.Rewatch === "Yes", review: reviews.get(d["Letterboxd URI"]) || null,
  });
}
for (const r of tabla("reviews.csv")) {
  const p = await peliDe(r);
  const t = texto(r.Review);
  if (p && t && !p.visionados.some((v) => v.review === t))
    p.visionados.push({ fecha: r["Watched Date"] || null, nota: Number(r.Rating) || null, repetida: r.Rewatch === "Yes", review: t });
}
for (const p of pelis) p.visionados.sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));

// Dos pelis distintas pueden compartir título y año: la segunda lleva sufijo.
const usados = new Map();
for (const p of pelis) {
  const n = (usados.get(p.slug) ?? 0) + 1;
  usados.set(p.slug, n);
  if (n > 1) p.slug += `-${n}`;
}

const rss = await fetch(`https://letterboxd.com/${USUARIO}/rss/`);
if (rss.ok) pelis = mezclar(pelis, leerRss(await rss.text()));
else console.warn("No he podido leer el RSS:", rss.status);

const tops = LISTAS.filter((l) => existsSync(path.join(dir, `lists/${l}.csv`))).map((l) => {
  const info = tabla(`lists/${l}.csv`, 1)[0];
  const lineas = filas(readFileSync(path.join(dir, `lists/${l}.csv`), "utf8"));
  const inicio = lineas.findIndex((f) => f[0] === "Position");
  return {
    slug: slug(info.Name), nombre: info.Name.trim(), descripcion: texto(info.Description), url: info.URL,
    pelis: lineas.slice(inicio + 1).filter((f) => f.length > 3).map((f) => ({ nombre: f[1], anio: Number(f[2]), slug: clave(f[1], f[2]), url: f[3], poster: null })),
  };
});

async function ficha(url) {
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

const slugs = new Map(pelis.map((p) => [p.slug, p]));
const viejosTops = existsSync(TOPS) ? JSON.parse(readFileSync(TOPS, "utf8")) : [];
const posters = new Map(viejosTops.flatMap((t) => t.pelis).filter((x) => x.poster).map((x) => [x.url, x.poster]));
const porUrl = new Map(pelis.map((p) => [p.url, p]));
for (const x of tops.flatMap((t) => t.pelis)) x.slug = porUrl.get(x.url)?.slug ?? x.slug;
const sueltas = tops.flatMap((t) => t.pelis).filter((x) => !slugs.has(x.slug));
for (const x of sueltas) x.poster = posters.get(x.url) ?? null;

const cola = [
  ...pelis.filter((p) => !p.poster || (!p.sinopsis && !p.revisada)).map((p) => async () => {
    const f = await ficha(p.url.replace(`/${USUARIO}/film/`, "/film/").replace(/(\/film\/[^/]+\/).*/, "$1"));
    for (const k in f) if (p[k] == null || p[k].length === 0) p[k] = f[k];
    p.revisada = true;
  }),
  ...[...new Set(sueltas.filter((x) => !x.poster).map((x) => x.url))].map((url) => async () => {
    const { poster } = await ficha(url);
    for (const x of sueltas) if (x.url === url) x.poster = poster;
  }),
];
console.log(`Buscando ${cola.length} fichas en Letterboxd...`);
const fallos = [];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let tarea; (tarea = cola.shift()); ) await tarea().catch((e) => fallos.push(e.message));
  }),
);

for (const p of pelis) p.generos = p.generos.map((g) => (g === "Thriller" ? "Suspense" : g));
writeFileSync(PELIS, JSON.stringify(pelis, null, 1));
writeFileSync(TOPS, JSON.stringify(tops, null, 1));
console.log(`${pelis.length} pelis, ${pelis.filter((p) => p.visionados.some((v) => v.review)).length} con review, ${tops.length} listas.`);
console.log("Sin póster:", pelis.filter((p) => !p.poster).map((p) => p.nombre).join(", ") || "ninguna");
if (fallos.length) console.log("Fallos:", fallos.length, [...new Set(fallos)].join(" | "));
