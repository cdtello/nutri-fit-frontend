'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import WellnessLayout from '../../components/wellness/WellnessLayout';
import { addProgress, getProgress } from '../../modules/wellness/wellnessService';
import type { ProgressEntry } from '../../modules/wellness/types';

export default function ProgressPage() {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [form, setForm] = useState({ weightKg: '', waistCm: '', note: '' });
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { getProgress().then(setEntries).catch((error) => setMessage(error instanceof Error ? error.message : 'No fue posible cargar el progreso')); }, []);
  const change = useMemo(() => entries.length > 1 ? Number((entries.at(-1)!.weightKg - entries[0].weightKg).toFixed(1)) : null, [entries]);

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
  </WellnessLayout>;
}

function Field({ label, type, value, onChange, required = false }: { label: string; type: string; value: string; onChange: (value: string) => void; required?: boolean }) { return <label className="block text-sm font-medium text-slate-700">{label}<input required={required} type={type} step="0.1" value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" /></label>; }
