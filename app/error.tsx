"use client";

export default function Fallo({ reset }: { reset: () => void }) {
  return (
    <div className="aviso">
      <h1>Se ha cortado la proyección</h1>
      <p>Algo ha fallado al cargar esta página.</p>
      <button className="boton" onClick={reset}>Reintentar</button>
    </div>
  );
}
