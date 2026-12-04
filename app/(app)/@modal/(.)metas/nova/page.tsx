import { newGoalFormProps } from "@/lib/goal-form";
import { readParams, type SearchParams } from "@/lib/page";
import { GoalForm } from "@/components/GoalForm";
import { SheetHeader } from "@/components/Modal";

export const dynamic = "force-dynamic";

export default async function NovoLimiteModal({ searchParams }: { searchParams: SearchParams }) {
  const { month } = await readParams(searchParams);
  const props = await newGoalFormProps(month);
  return (
    <>
      <SheetHeader title="Limite de gastos" />
      <GoalForm {...props} mode="modal" />
    </>
  );
}
