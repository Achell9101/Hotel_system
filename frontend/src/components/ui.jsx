export function LoadingScreen({ label }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="rounded-[1.75rem] border border-white/10 bg-white/5 px-8 py-6 text-center shadow-2xl backdrop-blur">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-cyan-300/30 border-t-cyan-300" />
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-200">HotelPro RBMS</p>
        <p className="mt-3 text-base text-slate-200">{label}</p>
      </div>
    </div>
  )
}

export function Banner({ banner }) {
  return (
    <div
      className={`rounded-3xl border px-5 py-4 text-sm shadow-sm ${
        banner.type === 'success'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      {banner.text}
    </div>
  )
}

export function Card({ children, className = '' }) {
  return (
    <section className={`rounded-[2rem] border border-white/80 bg-white/85 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur ${className}`}>
      {children}
    </section>
  )
}

export function SectionIntro({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-700">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl text-slate-950">{title}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">{description}</p>
    </div>
  )
}

export function SectionHeader({ title, description, inverse = false }) {
  return (
    <div className="mb-5">
      <h3 className={`text-xl font-semibold ${inverse ? 'text-white' : 'text-slate-950'}`}>{title}</h3>
      <p className={`mt-2 text-sm leading-6 ${inverse ? 'text-slate-300' : 'text-slate-600'}`}>{description}</p>
    </div>
  )
}

export function TextField({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  required = false,
  min,
  dark = false,
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      <span className={dark ? 'text-slate-200' : 'text-slate-700'}>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        min={min}
        className={`rounded-2xl border px-4 py-3 outline-none transition ${
          dark
            ? 'border-white/15 bg-white/5 text-white placeholder:text-slate-400 focus:border-cyan-300'
            : 'border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:border-cyan-500'
        }`}
      />
      {hint && <span className={`text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{hint}</span>}
    </label>
  )
}

export function SelectField({ label, value, onChange, options, dark = false }) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      <span className={dark ? 'text-slate-200' : 'text-slate-700'}>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`rounded-2xl border px-4 py-3 outline-none transition ${
          dark
            ? 'border-white/15 bg-white/5 text-white focus:border-cyan-300'
            : 'border-slate-200 bg-white text-slate-900 focus:border-cyan-500'
        }`}
      >
        {options.map((option) => (
          <option key={`${option.value}-${option.label}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function PrimaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  )
}

export function SecondaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
    >
      {children}
    </button>
  )
}

export function StatCard({ label, value, accent }) {
  const accentMap = {
    amber: 'from-amber-50 to-white text-amber-700',
    cyan: 'from-cyan-50 to-white text-cyan-700',
    rose: 'from-rose-50 to-white text-rose-700',
    emerald: 'from-emerald-50 to-white text-emerald-700',
    violet: 'from-violet-50 to-white text-violet-700',
    slate: 'from-slate-100 to-white text-slate-700',
  }

  return (
    <div className={`rounded-[1.75rem] border border-white bg-gradient-to-br p-5 shadow-sm ${accentMap[accent]}`}>
      <p className="text-xs font-semibold uppercase tracking-[0.3em]">{label}</p>
      <p className="mt-4 font-display text-4xl text-slate-950">{value}</p>
    </div>
  )
}

export function MiniStat({ label, value }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-950">{value}</p>
    </div>
  )
}

export function FeatureCard({ title, value, description }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">{title}</p>
      <p className="mt-3 font-display text-3xl text-slate-950">{value}</p>
      <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
    </div>
  )
}

export function StatusBadge({ label, type }) {
  const palette = {
    room: {
      Available: 'bg-emerald-100 text-emerald-700',
      Reserved: 'bg-amber-100 text-amber-700',
      Occupied: 'bg-rose-100 text-rose-700',
      Maintenance: 'bg-slate-200 text-slate-700',
    },
    payment: {
      Pending: 'bg-amber-100 text-amber-700',
      Partial: 'bg-cyan-100 text-cyan-700',
      Paid: 'bg-emerald-100 text-emerald-700',
    },
    booking: {
      Reserved: 'bg-amber-100 text-amber-700',
      'Checked-In': 'bg-cyan-100 text-cyan-700',
      'Checked-Out': 'bg-emerald-100 text-emerald-700',
      Cancelled: 'bg-slate-200 text-slate-700',
    },
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${palette[type]?.[label] || 'bg-slate-100 text-slate-700'}`}>
      {label}
    </span>
  )
}

export function DataTable({ columns, rows, emptyMessage }) {
  if (!rows.length) {
    return <EmptyState message={emptyMessage} />
  }

  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-slate-200">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {rows.map((row, index) => (
              <tr key={`row-${index}`} className="align-top">
                {row.map((cell, cellIndex) => (
                  <td key={`cell-${index}-${cellIndex}`} className="px-4 py-3 text-sm text-slate-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function EmptyState({ message }) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
      {message}
    </div>
  )
}
