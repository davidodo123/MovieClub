import Link from "next/link";

export default function NoEncontrada() {
  return (
    <div className="aviso">
      <h1>Esta sesión no existe</h1>
      <p>Puede que la peli tenga otro título en Letterboxd.</p>
      <Link className="boton" href="/pelis">Buscar en todas las pelis</Link>
    </div>
  );
}
