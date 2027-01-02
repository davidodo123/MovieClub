// Copia en data/tops.json las pelis y el orden de tus listas públicas de Letterboxd.
// Lo ejecuta GitHub cada día (.github/workflows/letterboxd.yml), o a mano: npm run listas
import { readFileSync, writeFileSync } from "node:fs";
import { LISTAS, slugDe, texto } from "../lib/util.mjs";
import { ficha } from "./ficha.mjs";

const TOPS = new URL("../data/tops.json", import.meta.url);
const pelis = JSON.parse(readFileSync(new URL("../data/pelis.json", import.meta.url), "utf8"));
const viejos = JSON.parse(readFileSync(TOPS, "utf8"));
const conFicha = new Map(pelis.map((p) => [p.slug, p]));

async function pagina(url) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`Letterboxd responde ${r.status}`);
  return r.text();
}

async function leer(id) {
  const url = `https://letterboxd.com/davidodo/list/${id}/`;
  const viejo = viejos.find((t) => t.slug === id.replace(/-\d$/, ""));
  const antes = new Map(viejo?.pelis.map((p) => [p.slug, p]));
  let html = await pagina(url);
  const nombre = texto(html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ?? "");
  const total = Number(html.match(/<meta name="description" content="A list of ([\d,]+) films?/)?.[1].replace(",", ""));
  const items = [];
  for (let n = 1; ; n++) {
    items.push(...html.split('<li class="posteritem').slice(1).filter((x) => /^[^>]*filmListEntry:/.test(x)));
    if (!html.includes(`/list/${id}/page/${n + 1}/`)) break;
    html = await pagina(`${url}page/${n + 1}/`);
  }
  // Si la página viene a medias o cambia de formato, mejor no tocar la lista.
  if (!nombre || !items.length || items.length !== total) throw new Error(`leo ${items.length} pelis de ${total}`);

  const lista = [];
  for (const x of items) {
    const [, peli, anio] = texto(x.match(/data-item-name="([^"]+)"/)?.[1] ?? "").match(/^(.*) \((\d{4})\)$/) ?? [];
    const enlace = x.match(/data-item-link="([^"]+)"/)?.[1];
    if (!peli || !enlace) throw new Error("hay una peli sin título, año o enlace");
    const slug = slugDe(pelis, peli, anio, x.match(/film:(\d+)/)?.[1]);
    if (!slug) continue;
    const p = antes.get(slug) ?? { nombre: peli, anio: Number(anio), slug, url: `https://letterboxd.com${enlace}`, poster: null };
    if (!p.poster && !conFicha.has(slug))
      p.poster = await ficha(`https://letterboxd.com${enlace}`).then((f) => f.poster, () => null); // mañana lo reintenta
    lista.push(p);
  }
  return { slug: id.replace(/-\d$/, ""), nombre, descripcion: viejo?.descripcion ?? "", url: viejo?.url ?? url, pelis: lista };
}

const tops = [];
for (const id of LISTAS) {
  const viejo = viejos.find((t) => t.slug === id.replace(/-\d$/, ""));
  try {
    const t = await leer(id);
    tops.push(t);
    console.log(`${t.nombre}: ${t.pelis.length} pelis${JSON.stringify(t) === JSON.stringify(viejo) ? "" : ", con cambios"}`);
  } catch (e) {
    console.error(`${id}: ${e.message}. ${viejo ? "Dejo la que había." : "No la añado."}`);
    process.exitCode = 1;
    if (viejo) tops.push(viejo);
  }
}
writeFileSync(TOPS, JSON.stringify(tops, null, 1));
