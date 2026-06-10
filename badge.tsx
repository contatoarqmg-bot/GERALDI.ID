import type { ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import type { RiscoNivel } from "@/lib/geraldi-data";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`bg-card border border-border rounded-xl ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="flex items-baseline justify-between mb-3">
      <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-foreground/90">{children}</h2>
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

export function GoldBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md bg-accent/15 text-accent border border-accent/40 px-2 py-0.5 text-[11px] font-medium">
      {children}
    </span>
  );
}

export function RiskBadge({ label, level }: { label: string; level: RiscoNivel }) {
  const map: Record<RiscoNivel, string> = {
    Baixo: "bg-success/15 text-success border-success/40",
    Médio: "bg-warning/15 text-warning border-warning/40",
    Alto: "bg-destructive/15 text-destructive border-destructive/50",
  };
  return (
    <span className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium ${map[level]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {label}: {level}
    </span>
  );
}

export function ChoiceChip({ active, onClick, children }: {
  active: boolean; onClick: () => void; children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "px-4 py-2 rounded-lg text-sm font-medium border transition-colors",
        active
          ? "bg-accent text-accent-foreground border-accent"
          : "bg-card text-foreground/80 border-border hover:border-accent/50",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function Select<T extends string>({ label, value, onChange, options }: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: readonly T[];
}) {
  return (
    <label className="flex flex-col gap-1.5 min-w-[200px] flex-1">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="bg-card border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function CheckItem({ label, on }: { label: string; on: boolean }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5">
      <span className={[
        "h-5 w-5 rounded-md grid place-items-center border",
        on ? "bg-accent border-accent text-accent-foreground" : "bg-card border-border text-muted-foreground",
      ].join(" ")}>
        {on ? <Check className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
      </span>
      <span className={`text-sm ${on ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}

export function MetricCard({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={[
      "rounded-xl p-5 border",
      accent ? "bg-accent/10 border-accent/40" : "bg-card border-border",
    ].join(" ")}>
      <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</div>
      <div className={`mt-2 text-3xl font-semibold tracking-tight ${accent ? "text-accent" : "text-foreground"}`}>
        {value}
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "Concluído" ? "bg-success/15 text-success border-success/40" :
    status === "Em Andamento" ? "bg-accent/15 text-accent border-accent/40" :
    status === "Parado" ? "bg-destructive/15 text-destructive border-destructive/40" :
    "bg-muted text-muted-foreground border-border";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tone}`}>
      {status}
    </span>
  );
}
