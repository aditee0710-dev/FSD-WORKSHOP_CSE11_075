export default function PageShell({
  title,
  subtitle,
  icon: Icon,
  statusLabel = 'Module Ready',
  highlights = [],
}) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            {Icon && (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
                <Icon className="h-6 w-6" />
              </div>
            )}
            <div>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {statusLabel}
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                {subtitle}
              </p>
            </div>
          </div>
        </div>
      </section>

      {highlights.length > 0 && (
        <section className="grid gap-5 md:grid-cols-3">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
