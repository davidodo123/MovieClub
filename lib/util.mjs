// Funciones compartidas por la web y por los scripts.

export const slug = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const clave = (nombre, anio) => `${slug(nombre)}-${anio}`;

const ENTIDADES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export const texto = (html) =>
  html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (todo, e) => {
      if (e[0] !== "#") return ENTIDADES[e.toLowerCase()] ?? todo;
      const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
      return String.fromCodePoint(n);
    })
    .replace(/[ \t]*\n[ \t]*/g, "\n")
    .trim();

/** Convierte el RSS de Letterboxd en visionados. */
export function leerRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const campo = (n) => item.match(new RegExp(`<${n}[^>]*>([\\s\\S]*?)</${n}>`))?.[1] ?? "";
    const nombre = texto(campo("letterboxd:filmTitle"));
    if (!nombre) return []; // las listas también salen en el RSS
    const cuerpo = campo("description").replace(/<!\[CDATA\[|\]\]>/g, "");
    const parrafos = cuerpo.replace(/<p>\s*<img[^>]*>\s*<\/p>/, "").trim();
    const esReview = campo("guid").includes("review");
    return [
      {
        nombre,
        anio: Number(campo("letterboxd:filmYear")),
        tmdb: Number(campo("tmdb:movieId")) || null,
        poster: cuerpo.match(/<img src="([^"]+)"/)?.[1] ?? null,
        url: campo("link"),
        like: campo("letterboxd:memberLike") === "Yes",
        visionado: {
          fecha: campo("letterboxd:watchedDate") || null,
          nota: Number(campo("letterboxd:memberRating")) || null,
          repetida: campo("letterboxd:rewatch") === "Yes",
          review: esReview
            ? texto(parrafos).replace(/^This review may contain spoilers\.\s*/, "") || null
            : null,
        },
      },
    ];
  });
}

/** Añade visionados a una lista de pelis sin duplicar los que ya están. */
export function mezclar(pelis, entradasRss) {
  const porClave = new Map(pelis.map((p) => [clave(p.nombre, p.anio), p]));
  const porTmdb = new Map(pelis.filter((p) => p.tmdb).map((p) => [p.tmdb, p]));
  for (const e of [...entradasRss].reverse()) {
    let p = porTmdb.get(e.tmdb) ?? porClave.get(clave(e.nombre, e.anio));
    if (p) {
      p = Object.assign(p, { visionados: [...p.visionados] });
    } else {
      p = {
        slug: clave(e.nombre, e.anio), nombre: e.nombre, titulo: null, anio: e.anio, nota: null,
        like: false, director: null, reparto: [], generos: [], minutos: null, poster: e.poster,
        saga: null, sinopsis: null, idioma: null, tmdb: e.tmdb, url: e.url, visionados: [],
      };
      pelis.push(p);
      porClave.set(p.slug, p);
      if (p.tmdb) porTmdb.set(p.tmdb, p);
    }
    p.tmdb ??= e.tmdb;
    p.poster ??= e.poster;
    p.like ||= e.like;
    if (e.visionado.nota) p.nota = e.visionado.nota;
    const i = p.visionados.findIndex((v) => v.fecha === e.visionado.fecha);
    if (i >= 0) p.visionados[i] = { ...e.visionado, review: e.visionado.review ?? p.visionados[i].review };
    else p.visionados.push(e.visionado);
    p.visionados.sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
  }
  return pelis;
}
