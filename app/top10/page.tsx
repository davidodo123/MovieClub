import type { Metadata } from "next";
import { Top10, anioDe } from "@/components/Top10";
import { getPelis, tops } from "@/lib/datos";

export const revalidate = 3600;
export const metadata: Metadata = { title: `Mi top 10 de ${anioDe(tops[0])}`, description: "Mis diez pelis favoritas del año." };

export default async function PaginaTop10() {
  return <Top10 top={tops[0]} pelis={await getPelis()} />;
}
