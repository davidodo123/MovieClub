// Pasa las entradas (PNG de anverso y reverso) a la web y las une con su peli.
// Uso: npm run entradas            (lee Escritorio/Tickets de cine)
//      npm run entradas -- "C:/otra/carpeta"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { slug } from "../lib/util.mjs";

const origen = process.argv[2] ?? path.join(homedir(), "Desktop", "Tickets de cine");
const raiz = fileURLToPath(new URL("..", import.meta.url));
const destino = path.join(raiz, "public/entradas");
const DATOS = path.join(raiz, "data/entradas.json");
if (!existsSync(origen)) {
  console.error(`No encuentro la carpeta ${origen}`);
  process.exit(1);
}
mkdirSync(destino, { recursive: true });
const pelis = JSON.parse(readFileSync(path.join(raiz, "data/pelis.json"), "utf8"));
const entradas = existsSync(DATOS) ? JSON.parse(readFileSync(DATOS, "utf8")) : [];

const anversos = readdirSync(origen).filter((f) => f.endsWith(" - anverso.png"));
for (const archivo of anversos) {
  const nombre = archivo.replace(" - anverso.png", "");
  const reverso = path.join(origen, `${nombre} - reverso.png`);
  if (!existsSync(reverso)) {
    console.warn(`Falta el reverso de "${nombre}", la salto.`);
    continue;
  }
  const id = slug(nombre);
  const candidatas = pelis.filter((p) => slug(p.nombre) === id);
  const peli = candidatas.sort((a, b) => b.anio - a.anio)[0];
  let e = entradas.find((x) => x.id === id);
  if (!e) {
    e = { id, peli: peli?.slug ?? null, fecha: peli?.visionados.at(-1)?.fecha ?? null, hora: null, cine: null, sala: null, butaca: null };
    entradas.push(e);
  }
  if (!e.peli) console.warn(`"${nombre}" no coincide con ninguna peli: pon su slug en data/entradas.json`);
  for (const [lado, ruta] of [["anverso", path.join(origen, archivo)], ["reverso", reverso]])
    await sharp(ruta).resize({ width: 720 }).webp({ quality: 84, alphaQuality: 100 }).toFile(path.join(destino, `${id}-${lado}.webp`));
  // Color del degradado justo encima del horizonte: tiñe la página de la peli.
  const { data } = await sharp(reverso).extract({ left: 20, top: 2040, width: 30, height: 20 }).resize(1, 1).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  e.color = `#${data.toString("hex")}`;
  if (!e.hora || !e.cine) console.log(`"${nombre}": completa hora, cine, sala y butaca en data/entradas.json`);
}
entradas.sort((a, b) => `${b.fecha}${b.hora}`.localeCompare(`${a.fecha}${a.hora}`));
writeFileSync(DATOS, JSON.stringify(entradas, null, 1));
console.log(`${anversos.length} entradas listas.`);
