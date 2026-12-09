import { bodyPartLabel, equipmentLabel } from '../../modules/wellness/labels';
import type { ExerciseItem } from '../../modules/wellness/types';

export default function ExercisePicker({ exercises, query, setQuery, onChoose, onClose }: {
  exercises: ExerciseItem[];
  query: string;
  setQuery: (value: string) => void;
  onChoose: (exercise: ExerciseItem) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white">
        <div className="border-b p-5">
          <div className="flex justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">Seleccionar ejercicio</h2>
              <p className="text-sm text-slate-500">Máquinas, poleas, pesas y abdominales.</p>
            </div>
            <button onClick={onClose} className="rounded-full bg-slate-100 px-4 py-2 font-bold">✕</button>
          </div>
          <input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar: prensa, pecho, abdominales, polea…" className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900" />
        </div>
        <div className="grid max-h-[62vh] gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {exercises.map((exercise) => (
            <button key={exercise.id} onClick={() => onChoose(exercise)} className="flex items-center gap-3 rounded-2xl border p-3 text-left hover:border-blue-400 hover:bg-blue-50">
              <img src={exercise.imageUrl} alt="" className="h-20 w-20 rounded-xl object-contain" />
              <div>
                <p className="font-bold capitalize text-slate-900">{exercise.name}</p>
                <p className="mt-1 text-xs text-slate-600">{bodyPartLabel(exercise.bodyPart)} · {equipmentLabel(exercise.equipment)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
