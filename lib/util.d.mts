import type { Peli, Visionado } from "./datos";
export function slug(s: string): string;
export function clave(nombre: string, anio: number): string;
export function texto(html: string): string;
export type EntradaRss = { nombre: string; anio: number; tmdb: number | null; poster: string | null; url: string; like: boolean; visionado: Visionado };
export function leerRss(xml: string): EntradaRss[];
export function mezclar(pelis: Peli[], entradas: EntradaRss[]): Peli[];
