/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

/** Marco que se inclina hacia el ratón. `asoma` es la entrada que sale por detrás del póster. */
export function Inclinado({ children, asoma, troquel }: { children: ReactNode; asoma?: string; troquel?: boolean }) {
  return (
    <span className="marco" data-inclina>
      {asoma && <img className="asoma" src={`/entradas/${asoma}-anverso.webp`} alt="" width={720} height={1440} loading="lazy" />}
      <span className={troquel ? "capa capa-troquel" : "capa"}>{children}</span>
    </span>
  );
}
