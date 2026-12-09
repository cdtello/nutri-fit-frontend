import { useState } from 'react';
import type { ExerciseItem, TrainingPlan } from '../../modules/wellness/types';
import CardioCard from './CardioCard';
import TrainingBlock from './TrainingBlock';

export default function WeeklyTrainingCards({
  plan,
  onChangeCardio,
  busy = false,
  message = '',
}: {
  plan: TrainingPlan;
  onChangeCardio?: (machine: TrainingPlan['cardioMachine']) => void;
  busy?: boolean;
  message?: string;
}) {
  const sessions = plan.sessions;
  const [selectedDay, setSelectedDay] = useState(0);
  const dayIndex = Math.min(selectedDay, sessions.length - 1);
  const session = sessions[dayIndex];
  if (!session) return null;

  const byId = new Map(session.exercises.map((exercise) => [exercise.id, exercise]));
  const byKey = new Map(session.exercises.flatMap((exercise) => (exercise.key ? [[exercise.key, exercise] as const] : [])));
  const blocks = (session.blocks ?? [])
    .map((block) => ({
      block,
      exercises: (block.exerciseKeys?.length
        ? block.exerciseKeys.map((key) => byKey.get(key))
        : (block.exerciseIds ?? []).map((id) => byId.get(id))
      ).filter((exercise): exercise is ExerciseItem => Boolean(exercise)),
    }))
    .filter(({ exercises }) => exercises.length > 0 && exercises.some((exercise) => exercise.bodyPart !== 'cardio'));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav aria-label="Días de entrenamiento" className="grid grid-cols-4 gap-2 rounded-2xl bg-slate-100 p-2 sm:grid-cols-7">
        {sessions.map((item, index) => (
          <button key={item.day} type="button" aria-pressed={dayIndex === index} onClick={() => setSelectedDay(index)}
            className={`rounded-xl px-3 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-blue-700 ${dayIndex === index ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-blue-50'}`}>
            Día {item.day}
          </button>
        ))}
      </nav>

      <section aria-labelledby="weekly-training-title" className="space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-sm font-semibold text-blue-700">Día {session.day} de {sessions.length}</p>
            <h2 id="weekly-training-title" className="mt-1 text-2xl font-bold tracking-tight text-slate-950">{session.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{session.durationMinutes} min · {session.intensity}</p>
          </div>
          <a href="/nutrition" className="text-sm font-semibold text-blue-800 hover:underline">Ajustar actividad</a>
        </header>

        {session.recovery && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Día de recuperación activa: mantén un ritmo suave y prioriza movilidad.
          </p>
        )}

        {blocks.map(({ block, exercises }) => (
          <TrainingBlock key={`${session.day}-${block.index}`} block={block} exercises={exercises} />
        ))}

        <CardioCard
          minutes={session.cardio?.minutes ?? session.cardioMinutes ?? 0}
          pace={session.cardio?.pace ?? (session.intensity === 'Ligera' ? 'suave' : 'moderado')}
          machine={session.cardio?.machine ?? plan.cardioMachine}
          options={plan.cardioOptions ?? []}
          fallbackGifUrl={session.exercises.find((exercise) => exercise.bodyPart === 'cardio')?.gifUrl}
          disabled={busy || !onChangeCardio}
          onSelect={(machine) => onChangeCardio?.(machine as TrainingPlan['cardioMachine'])}
        />

        {message && <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">{message}</p>}
      </section>
    </div>
  );
}
