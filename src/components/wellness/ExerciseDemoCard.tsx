import type { ReactNode } from 'react';
import Image from 'next/image';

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
    <div className={`h-full min-w-0 p-4 ${position ? 'flex flex-col' : 'flex flex-col items-stretch gap-4 sm:flex-row sm:items-start'}`}>
      <div className={`relative aspect-square w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#0b121e] shadow-[0_18px_45px_rgba(0,0,0,0.25)] ${position ? 'mx-auto max-w-72' : 'mx-auto max-w-60 sm:mx-0 sm:max-w-52'}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08),transparent_68%)]" />
        <div className="absolute inset-3">
          <Image
            src={exercise.gifUrl}
            alt={`Demostración de ${exercise.name}`}
            fill
            unoptimized
            priority={eager}
            className="absolute inset-0 block h-full w-full rounded-xl bg-white object-contain object-center mix-blend-lighten"
          />
        </div>
      </div>
      <div className={`min-w-0 w-full ${position ? 'mt-3 flex flex-1 flex-col' : 'sm:flex-1'}`}>
        {position && (
          <h4 className="flex items-start gap-2 font-semibold leading-snug text-slate-950">
            <span className="grid size-6 shrink-0 place-items-center rounded-lg border border-blue-400/20 bg-blue-500/15 text-xs font-black text-blue-200">{position}</span>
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
