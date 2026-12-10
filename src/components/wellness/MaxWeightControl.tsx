'use client';

import { FormEvent, useEffect, useState } from 'react';

export default function MaxWeightControl({
  exerciseName,
  maxWeightKg,
  suggestedWeightsKg = [],
  loadMode,
  seriesCount = 1,
  activeSeries,
  disabled = false,
  onSave,
}: {
  exerciseName: string;
  maxWeightKg?: number;
  suggestedWeightsKg?: number[];
  loadMode: 'progressive' | 'constant';
  seriesCount?: number;
  activeSeries?: number;
  disabled?: boolean;
  onSave: (maxWeightKg: number) => Promise<void>;
}) {
  const [value, setValue] = useState(maxWeightKg?.toString() ?? '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const weights = suggestedWeightsKg.length > 0
    ? suggestedWeightsKg
    : Array.from({ length: Math.max(1, seriesCount) }, () => null);

  useEffect(() => setValue(maxWeightKg?.toString() ?? ''), [maxWeightKg]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed < 5 || parsed % 5 !== 0) {
      setMessage('El máximo debe ser un múltiplo de 5 kg.');
      return;
    }
    try {
      setSaving(true);
      setMessage('');
      await onSave(parsed);
      setMessage('Máximo actualizado.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible guardar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-3 rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-200">
      <div className="flex flex-wrap items-end gap-2">
        <form onSubmit={submit} className="flex flex-1 items-end gap-2">
          <label className="min-w-28 flex-1 text-xs font-semibold text-emerald-950">
            Peso máximo (kg)
            <input
              aria-label={`Peso máximo para ${exerciseName}`}
              type="number"
              min="5"
              max="1000"
              step="5"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="mt-1 w-full rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm text-slate-950"
              placeholder="Ej. 60"
            />
          </label>
          <button type="submit" disabled={disabled || saving} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-60">
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </form>
      </div>
      <div className="mt-3">
        <p className="text-xs font-bold text-emerald-950">
          {activeSeries
            ? 'Carga para la serie actual'
            : loadMode === 'progressive'
              ? 'Carga progresiva por serie'
              : 'Mismo peso en todas las series'}
        </p>
        <div className="mt-2 flex flex-wrap gap-2" aria-label="Cargas sugeridas por serie">
          {weights.map((weight, index) => {
            const isActive = activeSeries === index + 1;
            const hasWeight = weight !== null;
            return (
              <span
                key={`${weight ?? 'pending'}-${index}`}
                aria-label={`Serie ${index + 1}: ${hasWeight ? `${weight} kg` : 'pendiente de calcular'}`}
                aria-current={isActive ? 'step' : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-black tabular-nums transition-all ${isActive && hasWeight ? 'scale-105 bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300 ring-offset-2' : isActive ? 'scale-105 bg-amber-400 text-amber-950 shadow-md ring-2 ring-amber-200 ring-offset-2' : hasWeight ? 'bg-white text-emerald-950 ring-1 ring-emerald-300' : 'bg-white text-slate-400 ring-1 ring-slate-300'}`}
              >
                {hasWeight ? `${weight} kg` : '— kg'}
              </span>
            );
          })}
        </div>
      </div>
      {!maxWeightKg && <p className="mt-2 text-xs text-emerald-800">{loadMode === 'progressive' ? 'Guarda un máximo en múltiplos de 5 kg y la última serie llegará exactamente a ese peso.' : 'Guarda el peso máximo que usarás de forma constante en todas las series.'}</p>}
      {message && <p className="mt-2 text-xs font-medium text-emerald-800">{message}</p>}
    </div>
  );
}
