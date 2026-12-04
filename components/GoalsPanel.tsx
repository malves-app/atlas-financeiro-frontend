import Link from "next/link";
import { Money, Panel, SectionTitle } from "./ui";
import { GoalBar, GoalRing, HistoryDots, StatusChip, STATUS_STYLE } from "./GoalVisuals";
import { TargetGlyph } from "./PageHeaders";
import { monthNameLower, type GoalProgress } from "@/lib/goals";

/**
 * Meta no Painel (logo abaixo do saldo): o limite de gastos do mês. Quanto ainda dá para gastar, a barra com o
 * "hoje", gastos × limite, quanto dá por dia e o histórico dos últimos meses.
 * Sem limite no mês (mês atual ou à frente), um convite curto para definir.
 */
export function GoalsPanel({
  month,
  limit,
  invite,
  className = "",
}: {
  month: string;
  limit?: GoalProgress;
  invite: boolean;
  className?: string;
}) {
  if (!limit) {
    if (!invite) return null;
    return (
      <Panel className={`flex items-center gap-3 px-4 py-3.5 ${className}`}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand" aria-hidden>
          <TargetGlyph className="size-5" width={2} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold">Defina um limite de gastos</div>
          <div className="text-[13px] text-ink-3">Quanto gastar no mês, somando fixos, cartão e dia a dia</div>
        </div>
        <Link href={`/metas/nova?m=${month}`} className="shrink-0 rounded-full bg-ink px-3.5 py-2 text-[13px] font-semibold text-white">
          Definir
        </Link>
      </Panel>
    );
  }

  const p = limit;
  const monthName = monthNameLower(month);
  const over = p.ratio > 1;
  const label =
    p.phase === "passado"
      ? over
        ? `Passou do limite de ${monthName} em`
        : `Sobrou do limite de ${monthName}`
      : over
        ? "Passou do limite do mês em"
        : p.phase === "futuro"
          ? `Livre no limite de ${monthName}`
          : "Ainda dá para gastar";

  return (
    <Panel className={`pb-4 ${className}`}>
      <SectionTitle
        right={
          <Link href={`/metas/${p.goal.id}?m=${month}`} className="text-[14px] font-medium text-brand">
            Editar
          </Link>
        }
      >
        Limite de gastos
      </SectionTitle>
      <div className="px-4">
        <div className="flex items-center gap-3">
          <GoalRing ratio={p.ratio} status={p.status} size={52} stroke={4.5}>
            <span className="text-[20px]" aria-hidden>
              {p.emoji}
            </span>
          </GoalRing>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-ink-3">{label}</p>
            <Money
              cents={Math.abs(p.remaining)}
              className={`display block text-[28px] leading-tight font-bold ${over ? "text-danger" : ""}`}
            />
          </div>
          <StatusChip p={p} />
        </div>
        <GoalBar p={p} className="mt-4" showToday />
        <div className="mt-6 flex items-baseline justify-between gap-3 text-[13px] text-ink-3">
          <span>
            Gastos <Money cents={p.value} className="font-semibold text-ink" />
          </span>
          <span>
            Limite <Money cents={p.target} className="font-semibold text-ink" />
          </span>
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-paper px-3 py-2 text-[13px] font-medium text-ink-2">
          <span className="size-2 shrink-0 rounded-full" style={{ background: STATUS_STYLE[p.status].color }} aria-hidden />
          {p.detail}
        </p>
        <HistoryDots p={p} />
      </div>
    </Panel>
  );
}
