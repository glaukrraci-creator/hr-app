export default function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between mb-6">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight text-[var(--ink)]">{title}</h1>
        {subtitle && <p className="text-sm text-[var(--ink-soft)] mt-1 max-w-xl">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{action}</div>}
    </div>
  );
}
