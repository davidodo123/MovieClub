/* eslint-disable @next/next/no-img-element */
// <img> directo: TMDB y Letterboxd ya sirven tamaños ajustados y así no se gasta la cuota de imágenes de Vercel.
// `ancho` es lo que ocupa en pantalla: con eso el navegador elige la resolución.
type Props = { src: string | null; alt?: string; prioridad?: boolean; ancho?: string };

export function Poster({ src, alt = "", prioridad = false, ancho = "(max-width: 700px) 45vw, 240px" }: Props) {
  if (!src) return <span className="poster poster-vacio">{alt || "Sin póster"}</span>;
  const tmdb = src.includes("image.tmdb.org");
  return (
    <img
      className="poster" alt={alt} width={342} height={513} decoding="async"
      loading={prioridad ? "eager" : "lazy"} fetchPriority={prioridad ? "high" : "auto"}
      src={src} srcSet={tmdb ? `${src.replace("/w500/", "/w185/")} 185w, ${src.replace("/w500/", "/w342/")} 342w, ${src} 500w, ${src.replace("/w500/", "/w780/")} 780w` : undefined}
      sizes={tmdb ? ancho : undefined}
    />
  );
}
