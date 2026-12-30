"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";

export function Ticket({ id, nombre }: { id: string; nombre: string }) {
  const [vuelta, setVuelta] = useState(false);
  return (
    <div className="ticket-marco">
      <button className={`ticket-giro${vuelta ? " vuelta" : ""}`} onClick={() => setVuelta(!vuelta)} aria-label={`Entrada de ${nombre}. Ver ${vuelta ? "anverso" : "reverso"}`}>
        <span className="ticket-caras">
          <img src={`/entradas/${id}-anverso.webp`} alt="" width={720} height={1440} />
          <img src={`/entradas/${id}-reverso.webp`} alt="" width={720} height={1440} />
        </span>
        <span className="ticket-pie">{vuelta ? "Ver el anverso" : "Dale la vuelta"}</span>
      </button>
    </div>
  );
}
