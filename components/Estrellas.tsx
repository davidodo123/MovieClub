const PUNTA = "M12 1.6l3.1 7 7.6.7-5.8 5 1.8 7.5L12 17.8l-6.7 4 1.8-7.5-5.8-5 7.6-.7z";

export function Estrellas({ nota, alto = 18 }: { nota: number | null; alto?: number }) {
  if (!nota) return null;
  const llenas = Math.floor(nota);
  const media = nota % 1 > 0;
  const total = llenas + (media ? 1 : 0);
  return (
    <svg className="estrellas" role="img" aria-label={`${String(nota).replace(".", ",")} de 5`} height={alto} viewBox={`0 0 ${total * 25} 24`}>
      {Array.from({ length: llenas }, (_, i) => <g key={i} transform={`translate(${i * 25})`}><path d={PUNTA} /></g>)}
      {media && <g transform={`translate(${llenas * 25})`}><path d="M12 1.6v16.2l-6.7 4 1.8-7.5-5.8-5 7.6-.7z" /></g>}
    </svg>
  );
}
