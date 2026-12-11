const styles = {
  blue: 'border-blue-400/20 text-blue-200',
  emerald: 'border-emerald-400/20 text-emerald-200',
  violet: 'border-violet-400/20 text-violet-200',
};

export default function Metric({ label, value, color }: { label: string; value: string; color: keyof typeof styles }) {
  return (
    <div className={`premium-panel rounded-2xl border p-6 ${styles[color]}`}>
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-black tabular-nums text-white">{value}</p>
    </div>
  );
}
