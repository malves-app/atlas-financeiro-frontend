import Link from "next/link";
import { Money } from "./ui";
import { statusLabel, type GoalProgress, type GoalStatus } from "@/lib/goals";
import { monthShort } from "@/lib/format";

// Peças visuais do limite de gastos (Painel e a tela de editar): anel, barra, selo de status, cartão
// e o histórico dos últimos meses. As contas estão em lib/goals.ts.

/** Cor de cada status: verde = no caminho/cumprida, dourado = atenção, vermelho = passou, cinza = prevista. */
export const STATUS_STYLE: Record<GoalStatus, { color: string; onDark: string; chip: string; chipDark: string }> = {
  ok: { color: "#12a08a", onDark: "#5fd3bf", chip: "bg-brand-soft text-brand", chipDark: "bg-[#5fd3bf]/15 text-[#7fe0cf]" },
  cumprida: { color: "#12a08a", onDark: "#5fd3bf", chip: "bg-brand-soft text-brand", chipDark: "bg-[#5fd3bf]/15 text-[#7fe0cf]" },
  atencao: { color: "#e39a2d", onDark: "#f2b552", chip: "bg-[#fcefd9] text-[#8f5208]", chipDark: "bg-[#f2b552]/15 text-[#f6c977]" },
  passou: { color: "#c33d4b", onDark: "#ff9aa5", chip: "bg-danger-soft text-danger", chipDark: "bg-[#ff9aa5]/15 text-[#ffb3bb]" },
  nao_cumprida: { color: "#c33d4b", onDark: "#ff9aa5", chip: "bg-danger-soft text-danger", chipDark: "bg-[#ff9aa5]/15 text-[#ffb3bb]" },
  prevista: { color: "#8b95ab", onDark: "#c4cada", chip: "bg-paper text-ink-2", chipDark: "bg-white/10 text-white/75" },
};

const stripes = (color: string) => `repeating-linear-gradient(-45deg, ${color} 0 3px, transparent 3px 6px)`;

/** Anel de progresso com o emoji no meio. Cheio = chegou no valor da meta. */
export function GoalRing({
  ratio,
  status,
  size = 48,
  stroke = 4,
  dark = false,
  children,
}: {
  ratio: number;
  status: GoalStatus;
  size?: number;
  stroke?: number;
  dark?: boolean;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(ratio, 1));
  const color = dark ? STATUS_STYLE[status].onDark : STATUS_STYLE[status].color;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? "rgb(255 255 255 / 0.12)" : "#eef1f5"} strokeWidth={stroke} />
        {v > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${c * v} ${c}`}
            className="transition-[stroke-dasharray] duration-700 ease-out motion-reduce:transition-none"
          />
        )}
      </svg>
      <span className="relative leading-none">{children}</span>
    </span>
  );
}

export function StatusChip({ p, dark = false, className = "" }: { p: Pick<GoalProgress, "status" | "saving">; dark?: boolean; className?: string }) {
  const s = STATUS_STYLE[p.status];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] leading-none font-semibold ${dark ? s.chipDark : s.chip} ${className}`}
    >
      {(p.status === "cumprida" || p.status === "ok") && (
        <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      )}
      {statusLabel(p.status, p.saving)}
    </span>
  );
}

/**
 * Barra da meta. Até o limite, a parte usada; passou do limite, a parte até o limite e o que passou (listrado),
 * com um traço onde fica o limite. O traço "hoje" mostra quanto do período já passou.
 */
export function GoalBar({ p, dark = false, className = "", height = "h-2.5", showToday = false }: {
  p: GoalProgress;
  dark?: boolean;
  className?: string;
  height?: string;
  showToday?: boolean;
}) {
  const color = dark ? STATUS_STYLE[p.status].onDark : STATUS_STYLE[p.status].color;
  // Guardar mais que a meta é bom: a barra só enche. Limite estourado: a parte além do limite fica listrada.
  const over = !p.saving && p.ratio > 1;
  const base = over ? 1 / p.ratio : Math.max(0, Math.min(p.ratio, 1));
  const pace = p.pace != null && !(p.saving && p.goal.period === "mes") && !over ? p.pace : null;
  const label = p.saving
    ? `Guardado ${Math.round(p.ratio * 100)}% da meta`
    : `Usado ${Math.round(p.ratio * 100)}% da meta${pace != null ? `; ${Math.round(pace * 100)}% do período já passou` : ""}`;
  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      <div className={`flex ${height} gap-[2px] overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-paper"}`}>
        {base > 0 && (
          <div
            className="h-full rounded-l-full transition-[width] duration-700 ease-out last:rounded-r-full motion-reduce:transition-none"
            style={{ width: `${base * 100}%`, background: color }}
          />
        )}
        {over && <div className="h-full flex-1 rounded-r-full" style={{ background: stripes(color), boxShadow: `inset 0 0 0 1px ${color}` }} />}
      </div>
      {pace != null && pace > 0.02 && pace < 0.98 && (
        <span className="absolute inset-y-[-3px] flex flex-col items-center" style={{ left: `${pace * 100}%`, transform: "translateX(-50%)" }} aria-hidden>
          <span className={`w-[2px] flex-1 rounded-full ${dark ? "bg-white/80" : "bg-ink/55"}`} />
          {showToday && <span className={`absolute top-full mt-1 text-[11px] font-medium ${dark ? "text-white/60" : "text-ink-3"}`}>hoje</span>}
        </span>
      )}
    </div>
  );
}

/** Meta do mês: como foi nos últimos meses (✓ cumprida, ✕ não cumprida, — sem a meta). */
export function HistoryDots({ p }: { p: GoalProgress }) {
  if (!p.history?.length) return null;
  const okCount = p.history.filter((h) => h.ok === true).length;
  const counted = p.history.filter((h) => h.ok != null).length;
  return (
    <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-line pt-3">
      <ol className="flex gap-1.5" aria-label={`Cumprida em ${okCount} de ${counted} meses`}>
        {p.history.map((h) => (
          <li key={h.month} className="flex flex-col items-center gap-0.5">
            <span
              className={`grid size-5 place-items-center rounded-full text-[11px] font-bold ${
                h.ok === true ? "bg-brand-soft text-brand" : h.ok === false ? "bg-danger-soft text-danger" : "bg-paper text-ink-3"
              }`}
              title={`${monthShort(h.month)}: ${h.ok === true ? "cumprida" : h.ok === false ? "não cumprida" : "sem meta"}`}
            >
              {h.ok === true ? "✓" : h.ok === false ? "✕" : "·"}
            </span>
            <span className="text-[10px] text-ink-3">{monthShort(h.month)}</span>
          </li>
        ))}
      </ol>
      <span className="text-right text-[12px] leading-tight text-ink-3">
        {p.streak && p.streak >= 2 ? (
          <>
            <span className="font-semibold text-brand">{p.streak} meses seguidos</span>
            <br />
            dentro da meta
          </>
        ) : (
          <>
            {okCount} de {counted} {counted === 1 ? "mês" : "meses"}
            <br />
            dentro da meta
          </>
        )}
      </span>
    </div>
  );
}

/** Cartão de uma meta. Com href, o cartão todo abre a meta para editar. */
export function GoalCard({ p, href, className = "" }: { p: GoalProgress; href?: string; className?: string }) {
  const body = (
    <>
      <div className="flex items-start gap-3">
        <GoalRing ratio={p.ratio} status={p.status} size={46}>
          <span className="text-[19px]" aria-hidden>
            {p.emoji}
          </span>
        </GoalRing>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[16px] font-semibold">{p.name}</h3>
              <p className="text-[13px] text-ink-3">{p.sub}</p>
            </div>
            <StatusChip p={p} />
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="min-w-0 truncate">
          <Money cents={p.value} className={`display text-[22px] font-bold ${p.value < 0 ? "text-danger" : ""}`} />
          <span className="ml-1.5 text-[14px] text-ink-3">
            de <Money cents={p.target} />
          </span>
        </span>
        <span className="num shrink-0 text-[13px] font-semibold text-ink-2">{Math.round(Math.max(p.ratio, 0) * 100)}%</span>
      </div>
      <GoalBar p={p} className="mt-2" />
      <p className="mt-2.5 text-[14px] leading-snug">
        <span className="font-semibold">{p.headline}</span>
        <span className="text-ink-3"> · {p.detail}</span>
      </p>
      <HistoryDots p={p} />
    </>
  );
  const cls = `block rounded-[20px] bg-surface p-4 lg:p-5 ${className}`;
  return href ? (
    <Link
      href={href}
      className={`${cls} transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_-14px_rgba(23,32,51,0.35)] motion-reduce:transition-none`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
