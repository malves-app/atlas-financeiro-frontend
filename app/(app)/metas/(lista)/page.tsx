import { redirect } from "next/navigation";
import { readParams, type SearchParams } from "@/lib/page";

// A aba Metas saiu: a única meta (o limite de gastos do mês) fica no Painel, logo abaixo do saldo.
// Links antigos para /metas caem no Painel, no mesmo mês.
export default async function Metas({ searchParams }: { searchParams: SearchParams }) {
  const { month } = await readParams(searchParams);
  redirect(`/?m=${month}`);
}
