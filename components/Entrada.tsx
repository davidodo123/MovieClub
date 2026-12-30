/* eslint-disable @next/next/no-img-element */
import { Inclinado } from "./Inclinado";

/** Anverso de una entrada. El reflejo se recorta con la propia imagen para respetar el troquel. */
export function Entrada({ id, perezosa = false }: { id: string; perezosa?: boolean }) {
  const src = `/entradas/${id}-anverso.webp`;
  return (
    <Inclinado forma={src}>
      <img src={src} alt="" width={720} height={1440} loading={perezosa ? "lazy" : "eager"} />
    </Inclinado>
  );
}
