"use client";
import { useEffect, useRef, useState } from "react";

// Segundos desde que empiezan a entrar los pósters
const FRASE = 2.5, SALIDA = 5, FIN = 5.6;
// Marca la entrada del historial donde ya se vio. Cambia al recargar, y entonces se vuelve a ver
const MARCA = String(Math.random());
const yaVista = () => typeof window !== "undefined" && history.state?.apertura === MARCA;

const frenar = (x: number) => 1 - (1 - Math.min(Math.max(x, 0), 1)) ** 3;

/** Todas las pelis del año entran volando, se quedan en movimiento y dejan paso al top. No se repite al volver atrás. */
export function Apertura({ posters, total, anio }: { posters: string[]; total: number; anio: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [fase, setFase] = useState<"entra" | "frase" | "sale" | "fin">(() => (yaVista() ? "fin" : "entra"));
  const activa = fase !== "fin";

  useEffect(() => {
    if (!activa) return;
    history.replaceState({ ...history.state, apertura: MARCA }, "");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setFase("fin");
    const c = lienzo.current!, g = c.getContext("2d")!;
    let cuadro = 0, inicio = 0;
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setFase("fin");
    addEventListener("keydown", escape);

    const fotos = posters.map((src) => Object.assign(new Image(), { src }));
    const pintar = (ahora: number) => {
      inicio ||= ahora;
      const t = (ahora - inicio) / 1000;
      const dpr = Math.min(devicePixelRatio, 2), W = innerWidth, H = innerHeight;
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);

      // La cuadrícula cubre la pantalla y sobra un poco a los lados para que las filas se deslicen
      const cols = Math.max(1, Math.round(Math.sqrt((fotos.length * W * 1.5) / H))), filas = Math.ceil(fotos.length / cols);
      const ancho = Math.max((W + 120) / cols, H / filas / 1.5), alto = ancho * 1.5;
      const x0 = (W - cols * ancho) / 2, y0 = (H - filas * alto) / 2;
      g.globalAlpha = 1 - 0.76 * frenar((t - FRASE + 0.2) / 0.7);
      for (let i = 0; i < cols * filas; i++) {
        const foto = fotos[i % fotos.length];
        const llega = frenar((t - (((i * 37) % 101) / 101) * 1.4) / 0.9);
        if (!foto.naturalWidth || !llega) continue;
        const fila = Math.floor(i / cols), lejos = 1 - llega;
        const [dx, dy] = [[-W, 0], [W, 0], [0, -H], [0, H]][i % 4];
        const desliza = (fila % 2 ? 1 : -1) * (t - FIN / 2) * 18;
        g.drawImage(foto, x0 + (i % cols) * ancho + desliza + dx * lejos + 1, y0 + fila * alto + dy * lejos + 1, ancho - 2, alto - 2);
      }
      if (t > FIN) return setFase("fin");
      if (t > SALIDA) setFase("sale");
      else if (t > FRASE) setFase("frase");
      cuadro = requestAnimationFrame(pintar);
    };
    // Espera a los pósters, pero no más de 2,5 s: los que falten se van sumando
    let seguir = true;
    Promise.race([Promise.all(fotos.map((f) => f.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 2500))])
      .then(() => { if (seguir) cuadro = requestAnimationFrame(pintar); });
    return () => { seguir = false; cancelAnimationFrame(cuadro); removeEventListener("keydown", escape); };
  }, [activa, posters]);

  if (!activa) return null;
  return (
    <div className={`apertura ${fase}`}>
      <canvas ref={lienzo} aria-hidden="true" />
      <p aria-hidden="true"><b>{total}</b> pelis en {anio}. Me quedo con diez.</p>
      <button type="button" onClick={() => setFase("fin")}>Saltar</button>
    </div>
  );
}
