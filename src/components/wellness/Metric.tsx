const styles = {
  blue: 'bg-blue-600',
  emerald: 'bg-emerald-600',
  violet: 'bg-violet-600',
};

export default function Metric({ label, value, color }: { label: string; value: string; color: keyof typeof styles }) {
  return (
    <div className={`rounded-2xl p-6 text-white ${styles[color]}`}>
      <p>{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}
