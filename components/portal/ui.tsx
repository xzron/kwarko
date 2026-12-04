/** Small portal UI primitives (Tailwind, warm theme). */

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[32px] sm:leading-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-[17px] text-ink-soft">{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cx(
        "rounded-3xl border border-sand-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(47,36,28,0.04),0_12px_32px_-18px_rgba(47,36,28,0.18)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Card with a heading row (title on the left, optional link or actions on the right). */
export function Panel({ title, action, className, children }: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cx("sm:p-7", className)}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </Card>
  );
}

const TONE = {
  clay: { dot: "bg-clay-500", icon: "bg-clay-50 text-clay-500" },
  leaf: { dot: "bg-leaf-600", icon: "bg-leaf-50 text-leaf-600" },
  honey: { dot: "bg-honey-600", icon: "bg-honey-50 text-honey-600" },
};

export function StatCard({ label, value, hint, tone = "clay", icon }: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "clay" | "leaf" | "honey";
  /** Shown in a tinted circle on the left. */
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-4 rounded-3xl border border-sand-200/80 bg-white px-6 py-5 shadow-[0_1px_2px_rgba(47,36,28,0.04)]">
      {icon ? (
        <span className={cx("grid size-14 flex-none place-items-center rounded-full", TONE[tone].icon)}>{icon}</span>
      ) : (
        <span className={cx("mt-2 size-2 flex-none rounded-full", TONE[tone].dot)} />
      )}
      <div className="min-w-0">
        <div className="text-sm font-medium text-ink-soft">{label}</div>
        <div className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{value}</div>
        {hint && <div className="mt-0.5 text-sm text-ink-faint">{hint}</div>}
      </div>
    </div>
  );
}

export function Badge({ tone = "sand", children }: { tone?: "sand" | "clay" | "leaf" | "honey"; children: React.ReactNode }) {
  const tones = {
    sand: "bg-sand-100 text-ink-soft",
    clay: "bg-clay-50 text-clay-700",
    leaf: "bg-leaf-50 text-leaf-600",
    honey: "bg-honey-50 text-honey-600",
  };
  return (
    <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", tones[tone])}>
      {children}
    </span>
  );
}

/** Small spinning ring in the current text colour. Pair with aria-busy on the button. */
export function Spinner({ size = 16, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("inline-block shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent", className)}
      style={{ width: size, height: size }}
    />
  );
}

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-clay-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-clay-600 disabled:cursor-not-allowed disabled:opacity-60",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-ink-soft transition hover:bg-sand-100 hover:text-ink",
};

// Inputs and selects share one height so they line up in a row; textareas grow freely.
export const inputClass =
  "w-full [&:is(input,select)]:h-12 rounded-2xl border border-sand-200 bg-sand-50 px-4 py-2.5 text-ink placeholder:text-ink-faint transition focus:border-clay-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-clay-100";

export function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink-soft">
        {label}
      </label>
      {children}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: React.ReactNode; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-sand-300 bg-sand-100/50 px-6 py-12 text-center">
      {icon && <div className="mb-3 grid size-12 place-items-center rounded-2xl bg-white text-clay-500">{icon}</div>}
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 max-w-md text-sm text-ink-soft">{children}</div>}
    </div>
  );
}
