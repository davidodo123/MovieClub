"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SITIOS = [["/pelis", "Pelis"], ["/cine", "En el cine"], ["/reviews", "Reviews"], ["/tops", "Tops"]] as const;

export function Nav() {
  const ruta = usePathname();
  return (
    <nav aria-label="Principal">
      {SITIOS.map(([href, nombre]) => (
        <Link key={href} href={href} aria-current={ruta === href || ruta.startsWith(`${href}/`) ? "page" : undefined}>{nombre}</Link>
      ))}
    </nav>
  );
}
