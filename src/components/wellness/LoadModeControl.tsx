'use client';

import { useState } from 'react';
import type { ExerciseItem } from '../../modules/wellness/types';

type LoadMode = NonNullable<ExerciseItem['loadMode']>;

export default function LoadModeControl({ mode, options, disabled = false, onChange }: {
  mode: LoadMode;
  options: Array<{ value: LoadMode; label: string; advantage: string }>;
  disabled?: boolean;
  onChange: (mode: LoadMode) => Promise<void>;
}) {
  const [showInfo, setShowInfo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const selected = options.find((item) => item.value === mode) ?? options[0];

  async function change(nextMode: LoadMode) {
    try {
      setSaving(true);
      setError('');
      await onChange(nextMode);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No fue posible cambiar el tipo de carga.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="relative mt-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
      <div className="flex items-end gap-2">
        <label className="min-w-0 flex-1 text-xs font-bold text-slate-700">
          Tipo de carga
          <select value={mode} disabled={disabled || saving} onChange={(event) => void change(event.target.value as LoadMode)} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 disabled:opacity-60">
            {options.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <button type="button" aria-label="Ver ventajas del tipo de carga" aria-expanded={showInfo} onClick={() => setShowInfo((current) => !current)} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-100 text-lg font-black text-blue-900 ring-1 ring-blue-200">i</button>
      </div>
      {showInfo && <div role="tooltip" className="absolute left-0 top-14 z-40 w-[min(21rem,calc(100vw-3rem))] space-y-2 rounded-2xl border border-blue-200 bg-white p-4 text-xs leading-relaxed text-blue-950 shadow-2xl sm:left-auto sm:right-0"><span className="absolute -top-2 right-4 h-4 w-4 rotate-45 border-l border-t border-blue-200 bg-white" /> <p className="relative font-black text-slate-950">Ventajas de cada modalidad</p>{options.map((item) => <p key={item.value} className={`relative rounded-lg p-2 ${item.value === selected.value ? 'bg-blue-50 ring-1 ring-blue-200' : 'bg-slate-50'}`}><strong>{item.label}:</strong> {item.advantage}</p>)}</div>}
      {error && <p className="mt-2 text-xs font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
