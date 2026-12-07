import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base = "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors duration-150 ease-brand disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "bg-surface-raised text-text border border-border hover:border-border-input",
  ghost: "text-text-muted hover:text-text",
  danger: "bg-danger text-on-danger",
};
const sizes: Record<Size, string> = { sm: "h-8 px-3 text-sm", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-base" };

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

export function Button({ variant = "primary", size = "md", loading, className, children, ...rest }:
  ComponentProps<"button"> & { variant?: Variant; size?: Size; loading?: boolean }) {
  return (
    <button {...rest} aria-busy={loading || undefined} disabled={rest.disabled || loading} className={buttonClass(variant, size, className)}>
      {loading && <span aria-hidden className="size-3.5 animate-spin rounded-pill border-2 border-current border-r-transparent" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = "primary", size = "md", className, ...rest }:
  ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link {...rest} className={buttonClass(variant, size, className)} />;
}

export function Pill({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-xs", className)}>{children}</span>;
}

export function scoreBand(score: number) {
  return score >= 80 ? "bg-score-high" : score >= 60 ? "bg-score-mid" : "bg-score-low";
}

export function ScorePill({ score, className }: { score: number; className?: string }) {
  return (
    <Pill className={cn(scoreBand(score), "text-on-score font-semibold", className)}>
      <span className="sr-only">Skor </span>{score}
    </Pill>
  );
}

export function CreditsBadge({ balance }: { balance: number }) {
  const tone = balance === 0 ? "text-danger" : balance < 30 ? "text-warning" : "text-text-muted";
  return (
    <Link href="/bil" className={cn("inline-flex items-center rounded-pill bg-surface-raised px-2 py-0.5 text-xs", tone)}>
      {balance} kredit<span className="sr-only"> (minit video)</span>
    </Link>
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-lg border border-border bg-surface p-5", className)}>{children}</div>;
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-6 py-16 text-center">
      <h2 className="text-lg">{title}</h2>
      <p className="max-w-md text-text-muted">{body}</p>
      {action}
    </div>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-xl break-words min-w-0">{title}</h1>
      {children && <div className="flex items-center gap-2">{children}</div>}
    </div>
  );
}
