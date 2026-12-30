/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";

/** Marco que se inclina hacia el ratón. `asoma` es la entrada que sale por detrás del póster. */
export function Inclinado({ children, asoma, forma }: { children: ReactNode; asoma?: string; forma?: string }) {
  return (
    <span className="marco" data-inclina>
      {asoma && <img className="asoma" src={`/entradas/${asoma}-anverso.webp`} alt="" width={720} height={1440} loading="lazy" />}
      <span className="capa">
        {children}
        <span className="brillo" style={forma ? ({ maskImage: `url(${forma})` } as CSSProperties) : undefined} />
      </span>
    </span>
  );
}
