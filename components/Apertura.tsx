"use client";
import { useEffect, useRef, useState } from "react";

// Segundos desde que aparecen los pósters
const JUNTAR = 3.9, SALIDA = 6, FIN = 6.5;
// Marca la entrada del historial donde ya se vio. Cambia al recargar, y entonces se vuelve a ver
const MARCA = String(Math.random());
const yaVista = () => typeof window !== "undefined" && history.state?.apertura === MARCA;

const frenar = (x: number) => 1 - (1 - Math.min(Math.max(x, 0), 1)) ** 3;
const mezcla = (a: number, b: number, p: number) => a + (b - a) * p;
const azar = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

type Props = { posters: string[]; elegidas: { i: number; src: string }[] };

/** Salen todas las pelis del año y se van descartando hasta que quedan las diez. No se repite al volver atrás. */
export function Apertura({ posters, elegidas }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [fase, setFase] = useState<"ve" | "sale" | "fin">(() => (yaVista() ? "fin" : "ve"));
  const activa = fase !== "fin";

  useEffect(() => {
    if (!activa) return;
    history.replaceState({ ...history.state, apertura: MARCA }, "");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setFase("fin");
    const c = lienzo.current!, g = c.getContext("2d")!;
    const { fontFamily } = getComputedStyle(document.body), colores = getComputedStyle(c);
    const rojo = colores.getPropertyValue("--acento"), fondo = colores.getPropertyValue("--fondo");
    let cuadro = 0, inicio = 0, seguir = true;
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setFase("fin");
    addEventListener("keydown", escape);

    const cargar = (src: string) => Object.assign(new Image(), { src });
    const fotos = posters.map(cargar);
    const grandes = elegidas.map((x) => cargar(x.src)); // las diez acaban en grande y necesitan más resolución
    const quedan = new Set(elegidas.map((x) => x.i));
    const poster = (foto: HTMLImageElement, x: number, y: number, ancho: number) => {
      const { naturalWidth: fw, naturalHeight: fh } = foto;
      if (!fw || ancho <= 1) return;
      const rw = Math.min(fw, fh / 1.5), rh = rw * 1.5; // los que no son 2:3 se recortan, no se estiran
      g.drawImage(foto, (fw - rw) / 2, (fh - rh) / 2, rw, rh, x - ancho / 2, y - ancho * 0.75, ancho, ancho * 1.5);
    };

    const pintar = (ahora: number) => {
      inicio ||= ahora;
      const t = (ahora - inicio) / 1000;
      const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(devicePixelRatio, W > 900 ? 1.5 : 2);
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.imageSmoothingQuality = "high";

      const n = fotos.length, cols = Math.max(1, Math.round(Math.sqrt((n * W * 1.5) / H))), filas = Math.ceil(n / cols);
      const w = Math.min(W / cols, H / filas / 1.5), x0 = (W - cols * w) / 2, y0 = (H - filas * w * 1.5) / 2;
      const sitio = (i: number) => [x0 + ((i % cols) + 0.5) * w, y0 + (Math.floor(i / cols) + 0.5) * w * 1.5];
      const asoma = (i: number) => frenar((t - Math.floor(i / cols) * 0.03) / 0.3);

      let cuenta = n;
      fotos.forEach((foto, i) => {
        if (quedan.has(i)) return;
        const adios = 1.2 + 2.5 * azar(i) ** 0.75;
        if (t > adios) cuenta--;
        const [x, y] = sitio(i);
        poster(foto, x, y, (w - 2) * asoma(i) * (1 - Math.min(Math.max((t - adios) / 0.22, 0), 1)));
      });

      // Las elegidas se juntan en orden: una fila en horizontal, dos en vertical
      const juntas = frenar((t - JUNTAR) / 0.9), porFila = W > H ? 10 : 5, lineas = Math.ceil(elegidas.length / porFila);
      const hueco = Math.min((W * 0.9) / porFila, (H * 0.5) / lineas / 1.5);
      elegidas.forEach(({ i }, k) => {
        const [x, y] = sitio(i);
        const fx = W / 2 + ((k % porFila) - (porFila - 1) / 2) * hueco, fy = H / 2 + (Math.floor(k / porFila) - (lineas - 1) / 2) * hueco * 1.6;
        poster(grandes[k].naturalWidth ? grandes[k] : fotos[i], mezcla(x, fx, juntas), mezcla(y, fy, juntas), mezcla(w - 2, hueco * 0.92, juntas) * asoma(i));
      });

      const alto = Math.min(W * 0.2, 150);
      g.font = `400 ${alto}px ${fontFamily}`;
      g.fillStyle = fondo;
      g.fillRect(0, H - alto * 1.15, g.measureText(String(cuenta)).width + 36, alto * 1.15);
      g.fillStyle = rojo;
      g.fillText(String(cuenta), 18, H - alto * 0.2);

      if (t > FIN) return setFase("fin");
      if (t > SALIDA) setFase("sale");
      cuadro = requestAnimationFrame(pintar);
    };
    // Espera a los pósters, pero no más de 2,5 s: los que falten se van sumando
    Promise.race([Promise.all([...fotos, ...grandes].map((f) => f.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))])
      .then(() => { if (seguir) cuadro = requestAnimationFrame(pintar); });
    return () => { seguir = false; cancelAnimationFrame(cuadro); removeEventListener("keydown", escape); };
  }, [activa, posters, elegidas]);

  if (!activa) return null;
  return (
    <div className={`apertura ${fase}`}>
      <canvas ref={lienzo} aria-hidden="true" />
      <button type="button" onClick={() => setFase("fin")}>Saltar</button>
    </div>
  );
}
