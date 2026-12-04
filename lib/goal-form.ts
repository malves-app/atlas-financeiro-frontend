import { getMonthTotals, listGoals } from "./data";
import { currentMonth, shiftMonth, todayISO } from "./format";
import { averages, spendingLimits } from "./goals";

/** Dados do formulário do limite de gastos (página /metas/nova e a janela aberta por cima do Painel). */
export async function newGoalFormProps(month: string) {
  const today = todayISO();
  const cur = currentMonth();
  const [goals, totals] = await Promise.all([listGoals(), getMonthTotals(shiftMonth(cur, -6), shiftMonth(cur, -1))]);
  // Limite que já vale do mês na tela em diante (ou que começa depois dele), para avisar antes de criar outro
  const existing =
    spendingLimits(goals)
      .filter((g) => g.endMonth == null || g.endMonth >= month)
      .sort((a, b) => a.startMonth.localeCompare(b.startMonth))
      .map(({ id, startMonth }) => ({ id, startMonth }))[0] ?? null;
  return { month, existing, avg: averages([...totals.values()], today) };
}
