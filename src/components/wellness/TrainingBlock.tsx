import ExerciseDemoCard from './ExerciseDemoCard';
import { equipmentLabel } from '../../modules/wellness/labels';
import type { ExerciseItem, TrainingPlan } from '../../modules/wellness/types';

type PlanBlock = NonNullable<TrainingPlan['sessions'][number]['blocks']>[number];

const blockLabel: Record<PlanBlock['type'], string> = {
  single: '',
  superset: 'Biserie',
  triset: 'Triserie',
};

export default function TrainingBlock({ block, exercises }: {
  block: PlanBlock;
  exercises: ExerciseItem[];
}) {
  if (exercises.length === 0) return null;
  const combined = exercises.length > 1;
  const order = exercises.map((_, index) => String.fromCharCode(65 + index)).join(' → ');
  const title = combined ? `${blockLabel[block.type] || 'Serie'} ${order}` : exercises[0].name;
  const note = block.note ?? (combined
    ? exercises.map((exercise) => equipmentLabel(exercise.equipment)).join(' + ')
    : equipmentLabel(exercises[0].equipment));
  const rest = block.restLabel ?? (block.restSeconds ? `${block.restSeconds} s` : '');

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 sm:px-5 ${combined ? 'bg-blue-50' : 'bg-slate-50'}`}>
        <div>
          <h3 className="font-semibold text-slate-950">{title}</h3>
          <p className="mt-0.5 text-xs text-slate-600">{note}</p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          {block.rounds ? <span className="rounded-full bg-white px-3 py-1.5 text-slate-800 ring-1 ring-slate-200">{block.rounds} series</span> : null}
          {rest ? <span className="rounded-full bg-blue-100 px-3 py-1.5 text-blue-950">{rest} {combined ? 'al terminar la vuelta' : 'entre series'}</span> : null}
        </div>
      </header>
      <div className={`grid divide-y divide-slate-200 sm:divide-x sm:divide-y-0 ${exercises.length === 3 ? 'sm:grid-cols-3' : combined ? 'sm:grid-cols-2' : ''}`}>
        {exercises.map((exercise, index) => (
          <ExerciseDemoCard
            key={`${exercise.id}-${index}`}
            exercise={{
              name: exercise.name,
              reps: exercise.repetitions ?? exercise.prescription,
              gifUrl: exercise.gifUrl,
              variant: exercise.technique,
            }}
            position={combined ? String.fromCharCode(65 + index) : undefined}
          />
        ))}
      </div>
    </article>
  );
}
