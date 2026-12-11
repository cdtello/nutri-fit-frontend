'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import WellnessLayout from '../../components/wellness/WellnessLayout';
import { addProgress, getProgress, getStrengthProgress } from '../../modules/wellness/wellnessService';
import type { ProgressEntry, StrengthProgressEntry } from '../../modules/wellness/types';

export default function ProgressPage() {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [strengthEntries, setStrengthEntries] = useState<StrengthProgressEntry[]>([]);
  const [form, setForm] = useState({ weightKg: '', waistCm: '', note: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { Promise.all([getProgress(), getStrengthProgress()]).then(([body, strength]) => { setEntries(body); setStrengthEntries(strength); }).catch((error) => setMessage(error instanceof Error ? error.message : 'No fue posible cargar el progreso')); }, []);
  const change = useMemo(() => entries.length > 1 ? Number((entries.at(-1)!.weightKg - entries[0].weightKg).toFixed(1)) : null, [entries]);
  const strengthByExercise = useMemo(() => {
    const groups = new Map<string, StrengthProgressEntry[]>();
    strengthEntries.forEach((entry) => groups.set(entry.exerciseId, [...(groups.get(entry.exerciseId) ?? []), entry]));
    return [...groups.values()].sort((a, b) => b.at(-1)!.recordedAt.localeCompare(a.at(-1)!.recordedAt));
  }, [strengthEntries]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      setSaving(true);
      const entry = await addProgress({ weightKg: Number(form.weightKg), waistCm: form.waistCm ? Number(form.waistCm) : undefined, note: form.note || undefined });
      setEntries((current) => [...current, entry]);
      setForm({ weightKg: '', waistCm: '', note: '' });
      setMessage('Registro guardado correctamente.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'No fue posible guardar'); } finally { setSaving(false); }
  }

  return <WellnessLayout icon="📈" title="Mi progreso" subtitle="Registra tus medidas y observa tu evolución en el tiempo.">
    <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
      <form onSubmit={submit} className="h-fit rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200"><h2 className="text-xl font-bold text-slate-900">Nuevo registro</h2><div className="mt-5 space-y-4"><Field label="Peso (kg)" type="number" value={form.weightKg} onChange={(weightKg) => setForm({ ...form, weightKg })} required /><Field label="Cintura (cm)" type="number" value={form.waistCm} onChange={(waistCm) => setForm({ ...form, waistCm })} /><label className="block text-sm font-medium text-slate-700">Nota<textarea value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} rows={3} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" placeholder="¿Cómo te sentiste esta semana?" /></label></div>{message && <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">{message}</p>}<button disabled={saving} className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{saving ? 'Guardando…' : 'Guardar registro'}</button></form>
      <section className="space-y-5"><div className="grid grid-cols-2 gap-4"><div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"><p className="text-sm text-slate-500">Registros</p><p className="text-3xl font-bold text-slate-900">{entries.length}</p></div><div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200"><p className="text-sm text-slate-500">Cambio total</p><p className="text-3xl font-bold text-slate-900">{change === null ? '—' : `${change > 0 ? '+' : ''}${change} kg`}</p></div></div>
        <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">{entries.length === 0 ? <div className="p-10 text-center text-slate-500">Aún no tienes registros. Agrega el primero para comenzar.</div> : <div className="divide-y divide-slate-100">{[...entries].reverse().map((entry) => <article key={entry.id} className="flex items-start justify-between gap-5 p-5"><div><p className="font-bold text-slate-900">{entry.weightKg} kg {entry.waistCm ? `· Cintura ${entry.waistCm} cm` : ''}</p><p className="mt-1 text-sm text-slate-500">{new Date(entry.recordedAt).toLocaleDateString('es-CO', { dateStyle: 'long' })}</p>{entry.note && <p className="mt-2 text-sm text-slate-600">{entry.note}</p>}</div><span className="text-xl">⚖️</span></article>)}</div>}</div>
      </section>
    </div>
    <section className="mt-8 space-y-5">
      <div><p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Fuerza y capacidad</p><h2 className="mt-1 text-2xl font-bold text-slate-950">Evolución de pesos máximos</h2><p className="mt-1 text-sm text-slate-600">Cada actualización hecha en Entrenamiento queda registrada para comparar tu avance semana a semana.</p></div>
      {strengthByExercise.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500 ring-1 ring-slate-200">Aún no hay datos de fuerza. Registra el peso máximo de un ejercicio en tu rutina.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {strengthByExercise.map((history) => {
            const first = history[0];
            const latest = history.at(-1)!;
            const difference = Number((latest.maxWeightKg - first.maxWeightKg).toFixed(1));
            return <article key={latest.exerciseId} className="min-w-0 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"><div className="min-w-0"><h3 className="break-words font-bold text-slate-950">{latest.exerciseName}</h3><p className="mt-1 text-sm text-slate-500">Último registro · {new Date(latest.recordedAt).toLocaleDateString('es-CO')}</p></div><span className="w-fit shrink-0 rounded-xl bg-emerald-100 px-3 py-2 text-lg font-black text-emerald-900">{latest.maxWeightKg} kg</span></div><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className={`rounded-xl px-3 py-1.5 font-semibold sm:rounded-full ${difference > 0 ? 'bg-emerald-100 text-emerald-900' : difference < 0 ? 'bg-amber-100 text-amber-900' : 'bg-slate-100 text-slate-700'}`}>{difference > 0 ? '+' : ''}{difference} kg desde el primer registro</span><span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">{history.length} {history.length === 1 ? 'registro' : 'registros'}</span></div><div className="mt-4 flex items-end gap-1" aria-label={`Historial de ${latest.exerciseName}`}>{history.slice(-8).map((entry, index, visible) => { const max = Math.max(...visible.map((item) => item.maxWeightKg)); const height = Math.max(16, (entry.maxWeightKg / max) * 64); return <div key={entry.id} className="flex min-w-0 flex-1 flex-col items-center gap-1"><span className="text-[10px] font-semibold text-slate-600">{entry.maxWeightKg}</span><span className="w-full rounded-t bg-emerald-500" style={{ height }} /></div>; })}</div></article>;
          })}
        </div>
      )}
    </section>
  </WellnessLayout>;
}

function Field({ label, type, value, onChange, required = false }: { label: string; type: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <label className="block text-sm font-medium text-slate-700">{label}<input required={required} type={type} step="0.1" value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" /></label>; }
