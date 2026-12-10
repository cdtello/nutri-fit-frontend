import type { ReactNode } from 'react';

export type ExerciseDemo = {
  name: string;
  reps: string;
  gifUrl: string;
  variant?: string;
};

export default function ExerciseDemoCard({ exercise, position, eager = false, children }: {
  exercise: ExerciseDemo;
  position?: string;
  eager?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`h-full min-w-0 p-4 ${position ? 'flex flex-col' : 'flex flex-wrap items-start gap-4'}`}>
      <div className={`relative aspect-square w-full shrink-0 rounded-xl border border-slate-100 bg-white ${position ? 'mx-auto max-w-72' : 'max-w-52'}`}>
        <div className="absolute inset-3">
          <img
            src={exercise.gifUrl}
            alt={`Demostración de ${exercise.name}`}
            loading={eager ? 'eager' : 'lazy'}
            className="absolute inset-0 block h-full w-full object-contain object-center"
          />
        </div>
      </div>
      <div className={`min-w-36 ${position ? 'mt-3 flex flex-1 flex-col' : 'flex-1'}`}>
        {position && (
          <h4 className="flex items-start gap-2 font-semibold leading-snug text-slate-950">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-slate-900 text-xs font-bold text-white">{position}</span>
            {exercise.name}
          </h4>
        )}
        <p className="mt-1 text-sm font-medium text-blue-900">{exercise.reps}</p>
        {exercise.variant && <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{exercise.variant}</p>}
        <div className={position ? 'mt-auto pt-3' : ''}>{children}</div>
      </div>
    </div>
  );
}
