# Davidodo, diario de cine

Next.js. Los datos salen de Letterboxd y de la carpeta "Tickets de cine".

## Se actualiza sola

La web lee el RSS de Letterboxd cada hora: lo que registres (nota, review, fecha) aparece sin desplegar.

El RSS solo trae las 10 últimas pelis, así que GitHub las guarda cada día en `data/pelis.json` (`.github/workflows/letterboxd.yml`, o `npm run guardar`).

Ese mismo guardado copia las listas (pelis, orden y nombre) en `data/tops.json`; también a mano, con `npm run listas`. Para añadir una lista, pon el final de su enlace en `LISTAS`, en `lib/util.mjs`. Si Letterboxd no deja leer una lista, se queda la última versión guardada.

## A mano, y luego desplegar

- **Entradas nuevas:** hazlas en `/crear-entrada` (`public/crear-entrada.html`), guarda anverso y reverso en `Escritorio/Tickets de cine` y ejecuta `npm run entradas`. El nombre del archivo tiene que ser el título de Letterboxd. Después completa hora, cine, sala y butaca en `data/entradas.json`.
- **Likes, fichas completas y descripción de las listas:** exporta tus datos en Letterboxd (Settings, Data) y ejecuta `npm run letterboxd -- "C:/ruta/al/export.zip"`. Las listas que salen están en `LISTAS`, en `lib/util.mjs`.

- **Pósters de Letterboxd:** el export no trae los que has cambiado. Abre la lista en Chrome, baja hasta el final, guárdala con Ctrl+S ("Página web completa") y ejecuta `npm run posters -- "C:/ruta/Mi lista.html"`. También actualiza el orden de la lista. Quedan en `data/posters.json`, aparte del export y del guardado diario.

## Desarrollo

    npm install
    npm run dev

## Vercel

Importa el repositorio; no hay que configurar nada. `TMDB_API_KEY` es opcional: añade sinopsis y reparto en español a las pelis nuevas del RSS.
