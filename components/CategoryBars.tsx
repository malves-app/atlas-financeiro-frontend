import Link from "next/link";
import { Money } from "./ui";

export interface CategoryRow {
  id: number | null;
  name: string;
  emoji: string;
  total: number;
  count: number;
}

/** Gastos por categoria: barras numa cor só, da maior para a menor, todas à mostra. */
export function CategoryBars({ rows, month }: { rows: CategoryRow[]; month: string }) {
  const max = Math.max(...rows.map((r) => r.total), 1);
  const total = rows.reduce((a, r) => a + Math.max(r.total, 0), 0) || 1;

  const Row = ({ r }: { r: CategoryRow }) => {
    const share = Math.round((Math.max(r.total, 0) / total) * 100);
    const width = Math.max((Math.max(r.total, 0) / max) * 100, 2);
    return (
      <li>
        <Link href={`/lancamentos?m=${month}&cat=${r.id ?? "sem"}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-paper/60">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-paper text-[17px]" aria-hidden>
            {r.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate text-[15px] font-medium">{r.name}</span>
              <Money cents={r.total} className="text-[15px] font-semibold" />
            </span>
            <span className="mt-1.5 flex items-center gap-2.5">
              <span className="h-2 flex-1 rounded-full bg-paper">
                <span className="block h-full rounded-full bg-ink" style={{ width: `${width}%` }} />
              </span>
              <span className="num w-9 text-right text-[12px] text-ink-3">{share}%</span>
            </span>
          </span>
        </Link>
      </li>
    );
  };

  return (
    <ul>
      {rows.map((r) => (
        <Row key={r.id ?? "sem"} r={r} />
      ))}
    </ul>
  );
}
