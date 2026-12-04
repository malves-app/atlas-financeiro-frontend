"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveGoal } from "@/app/actions";
import { centsText } from "@/lib/money-mask";
import { formatBRL0, KIND_INFO, monthNameLower, suggestedValue, type Averages } from "@/lib/goals";
import { AmountField, type FormMode } from "./EntryForm";
import { LogoLoader } from "./LogoLoader";
import { useCloseOnSaved } from "./Modal";

export interface GoalFormGoal {
  id: number;
  targetCents: number;
  startMonth: string;
}

/** Definir o limite de gastos do mês (a única meta do app) ou mudar o valor dele. */
export function GoalForm({
  month,
  existing = null,
  avg,
  goal,
  mode = "page",
}: {
  /** Mês na tela: o limite novo vale dele em diante. */
  month: string;
  /** Limite que já vale neste mês ou começa depois dele (para não criar outro). */
  existing?: { id: number; startMonth: string } | null;
  avg: Averages | null;
  goal?: GoalFormGoal;
  /** "modal": aberto na janela (fecha ao salvar). */
  mode?: FormMode;
}) {
  const [state, action, pending] = useActionState(saveGoal, undefined);
  useCloseOnSaved(state, "meta");
  const [cents, setCents] = useState(goal?.targetCents ?? 0);
  const info = KIND_INFO.total;
  const monthName = monthNameLower(month);
  const conflict = goal ? null : existing;

  // Sugestão: a média dos últimos meses (e 10% a menos), para partir de um número real
  const ref = suggestedValue(avg, "total", null, "mes");
  const round = (c: number) => Math.max(100, Math.round(c / 10000) * 10000);
  const chips: { label: string; cents: number }[] =
    ref != null && ref > 0
      ? [
          { label: "Média", cents: round(ref) },
          { label: "10% a menos", cents: round(ref * 0.9) },
        ]
      : [];

  const from = goal && goal.startMonth < month ? monthName : monthNameLower(goal?.startMonth ?? month);

  return (
    <form action={action} className={mode === "modal" ? "pb-[calc(env(safe-area-inset-bottom)+24px)]" : "pb-6"}>
      <input type="hidden" name="mode" value={mode} />
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <input type="hidden" name="month" value={month} />
      <input type="hidden" name="amount" value={centsText(cents)} />

      {!goal && (
        <p className="px-5 pt-2 text-[14px] leading-relaxed text-ink-2">
          Quanto você quer gastar no máximo por mês, somando fixos, cartão e dia a dia. O Painel mostra quanto ainda dá para
          gastar.
        </p>
      )}

      <div className={`${goal ? "mt-1" : "mt-5"} mx-3 rounded-[24px] bg-surface/70 pt-4 lg:mx-5`}>
        <AmountField
          cents={cents}
          onChange={setCents}
          negative={false}
          onNegativeChange={() => {}}
          allowNegative={false}
          autoFocus
          tone="ink"
          label="Quanto gastar no máximo por mês?"
        />
        {chips.length > 0 && (
          <div className="-mt-2 flex flex-wrap justify-center gap-2 px-5 pb-5">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => setCents(c.cents)}
                aria-pressed={cents === c.cents}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  cents === c.cents ? "bg-ink text-white" : "bg-surface text-ink-2 ring-1 ring-line hover:ring-ink-3/40"
                }`}
              >
                {c.label} <span className="num font-semibold">{formatBRL0(c.cents)}</span>
              </button>
            ))}
            <p className="w-full text-center text-[12px] text-ink-3">
              {avg && `Com base ${avg.months === 1 ? "no último mês fechado" : `nos últimos ${avg.months} meses fechados`}`}
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-4 px-5">
        {cents > 0 && (
          <p className="rounded-2xl bg-brand-soft/70 px-4 py-3 text-[14px] leading-relaxed text-ink-2">
            <span aria-hidden className="mr-1.5">
              {info.emoji}
            </span>
            Gastar no máximo <strong className="num font-semibold text-ink">{formatBRL0(cents)}</strong> por mês, de {from} em
            diante, somando fixos, cartão e dia a dia.
            {goal && goal.startMonth < month && (
              <span className="mt-1 block text-[13px] text-ink-3">Os meses antes de {monthName} continuam com o valor antigo.</span>
            )}
          </p>
        )}

        {conflict && (
          <p role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#fcefd9] px-4 py-3 text-[14px] text-[#8f5208]">
            <span>
              Você já tem um limite de gastos
              {conflict.startMonth > month
                ? ` a partir de ${monthNameLower(conflict.startMonth)}${conflict.startMonth.slice(0, 4) !== month.slice(0, 4) ? ` de ${conflict.startMonth.slice(0, 4)}` : ""}`
                : ` em ${monthName}`}
              .
            </span>
            <Link
              href={`/metas/${conflict.id}?m=${conflict.startMonth > month ? conflict.startMonth : month}`}
              className="font-semibold underline underline-offset-2"
            >
              Abrir para mudar o valor
            </Link>
          </p>
        )}

        {state?.error && (
          <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-[14px] font-medium text-danger">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || !!conflict}
          aria-busy={pending || undefined}
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-ink py-3.5 text-[16px] font-semibold text-white transition-opacity disabled:opacity-50 aria-busy:opacity-90"
        >
          {pending && <LogoLoader className="size-5" />}
          {pending ? "Salvando…" : goal ? "Salvar limite" : "Definir limite"}
        </button>
      </div>
    </form>
  );
}
