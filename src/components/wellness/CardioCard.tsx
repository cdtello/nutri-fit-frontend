import ExerciseDemoCard from './ExerciseDemoCard';
import type { TrainingPlan } from '../../modules/wellness/types';

type CardioOption = NonNullable<TrainingPlan['cardioOptions']>[number];

export default function CardioCard({
  minutes,
  pace,
  machine,
  options,
  fallbackGifUrl,
  estimatedCalories,
  disabled = false,
  onSelect,
}: {
  minutes: number;
  pace: 'suave' | 'moderado' | string;
  machine: string;
  options: CardioOption[];
  fallbackGifUrl?: string;
  estimatedCalories?: { min: number; max: number };
  disabled?: boolean;
  onSelect: (machine: string) => void;
}) {
  if (!minutes && options.length === 0) return null;
  const selected = options.find((option) => option.id === machine) ?? options[0];
  const name = selected?.name ?? 'Cardio';
  const gifUrl = selected?.gifUrl || fallbackGifUrl;

  return (
    <article className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50 px-5 py-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-emerald-950">Cardio del día</h3>
            {estimatedCalories ? <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-900 ring-1 ring-emerald-200">≈ {estimatedCalories.min}–{estimatedCalories.max} kcal</span> : null}
          </div>
          <p className="mt-0.5 text-sm text-emerald-900">{minutes} min recomendados · ritmo {pace}</p>
        </div>
        {options.length > 0 && (
          <select
            aria-label="Máquina de cardio"
            value={machine}
            disabled={disabled}
            onChange={(event) => onSelect(event.target.value)}
            className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-950 disabled:opacity-60"
          >
            {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
        )}
      </header>
      {gifUrl ? (
        <ExerciseDemoCard exercise={{ name, gifUrl, reps: `${name} · ${minutes} min en un solo bloque` }} />
      ) : null}
    </article>
  );
}
