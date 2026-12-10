import { useState } from 'react';
import { equipmentLabel } from '../../modules/wellness/labels';
import type { ExerciseItem } from '../../modules/wellness/types';
import MaxWeightControl from './MaxWeightControl';

export default function ExerciseRow({ exercise, blockPosition, onRemove, onReplace, onSaveMax }: {
  exercise: ExerciseItem;
  blockPosition?: string;
  onRemove: () => void;
  onReplace: () => void;
  onSaveMax?: (exerciseId: string, maxWeightKg: number) => Promise<void>;
}) {
  const [showGif, setShowGif] = useState(false);
  return (
    <tr className={`align-top ${blockPosition ? 'bg-blue-50/40' : 'bg-white'}`}>
      <th scope="row" className="min-w-44 px-4 py-3 font-semibold">
        {blockPosition && <span className="mr-2 rounded bg-blue-700 px-2 py-0.5 text-xs text-white">{blockPosition}</span>}
        {exercise.name}
        <p className="mt-1 text-xs font-normal text-slate-500">{equipmentLabel(exercise.equipment)}</p>
      </th>
      <td className="px-4 py-3 tabular-nums">{exercise.sets ?? '—'}</td>
      <td className="px-4 py-3 tabular-nums">{exercise.repetitions ?? exercise.prescription ?? 'Por definir'}</td>
      <td className="min-w-56 px-4 py-3">
        {exercise.technique ?? (exercise.bodyPart === 'cardio' ? exercise.prescription?.split(' · ')[1] : undefined) ?? '—'}
        {exercise.supportsWeight && onSaveMax && (exercise.loadMode === 'progressive' || exercise.loadMode === 'constant') ? <MaxWeightControl exerciseName={exercise.name} maxWeightKg={exercise.maxWeightKg} suggestedWeightsKg={exercise.suggestedWeightsKg} loadMode={exercise.loadMode} seriesCount={exercise.sets} onSave={(value) => onSaveMax(exercise.id, value)} /> : exercise.loadInstruction ? <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-950">{exercise.loadInstruction}</p> : null}
      </td>
      <td className="px-4 py-3">{blockPosition ? 'Al final de la vuelta' : exercise.restSeconds ? `${exercise.restSeconds} s entre series` : '—'}</td>
      <td className="px-4 py-3">
        <button type="button" aria-expanded={showGif} onClick={() => setShowGif(!showGif)} className="rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-blue-800">
          {showGif ? 'Ocultar GIF' : 'Ver GIF'}
        </button>
        {showGif && (
          <div className="mt-2 w-40">
            <img src={exercise.gifUrl} alt={`Demostración de ${exercise.name}`} className="w-full rounded-lg bg-white" />
            {exercise.instructions.length > 0 && <details className="mt-2"><summary className="cursor-pointer font-semibold">Técnica</summary><ol className="mt-2 list-decimal space-y-1 pl-5">{exercise.instructions.map((step, index) => <li key={index}>{step}</li>)}</ol></details>}
          </div>
        )}
      </td>
      <td className="px-4 py-3">
        <button onClick={onReplace} className="block font-semibold text-blue-800 hover:underline">Cambiar</button>
        <button onClick={onRemove} className="mt-2 block font-semibold text-rose-700 hover:underline">Quitar</button>
      </td>
    </tr>
  );
}
