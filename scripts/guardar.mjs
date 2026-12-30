// Guarda en data/pelis.json lo último de tu diario de Letterboxd.
// Lo ejecuta GitHub cada día (.github/workflows/letterboxd.yml): el RSS solo trae las 10 últimas pelis.
import { readFileSync, writeFileSync } from "node:fs";
import { leerRss, mezclar } from "../lib/util.mjs";
import { completar } from "./ficha.mjs";

const PELIS = new URL("../data/pelis.json", import.meta.url);
const r = await fetch("https://letterboxd.com/davidodo/rss/", { signal: AbortSignal.timeout(20000) });
if (!r.ok) throw new Error(`Letterboxd responde ${r.status}`);
const ultimas = leerRss(await r.text());
if (!ultimas.length) throw new Error("El RSS no trae ninguna peli");

const pelis = mezclar(JSON.parse(readFileSync(PELIS, "utf8")), ultimas);
for (const p of pelis.filter((p) => !p.sinopsis && !p.revisada))
  await completar(p).catch((e) => console.warn(`Sin ficha de "${p.nombre}": ${e.message}`)); // mañana lo reintenta
writeFileSync(PELIS, JSON.stringify(pelis, null, 1));
console.log(`${pelis.length} pelis guardadas.`);
