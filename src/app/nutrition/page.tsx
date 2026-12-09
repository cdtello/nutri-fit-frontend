'use client';

import { useEffect, useId, useState } from 'react';
import WellnessLayout, { ErrorPanel, LoadingPanel } from '../../components/wellness/WellnessLayout';
import { getNutritionPlan } from '../../modules/wellness/wellnessService';
import type { BasalSex, NutritionPlan } from '../../modules/wellness/types';
import NutritionMealBuilder from '../../components/wellness/NutritionMealBuilder';
import { calculateCalorieTarget, calculateExercise, calculateMacroTargets, type ExerciseIntensity, type ExerciseType } from '../../modules/wellness/energy-estimates';
import { updateProfile } from '../../modules/auth/authService';

export default function NutritionPage() {
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [error, setError] = useState('');
  const [deficit, setDeficit] = useState(15);
  const [exerciseType, setExerciseType] = useState<ExerciseType>('none');
  const [exerciseIntensity, setExerciseIntensity] = useState<ExerciseIntensity>('moderate');
  const [exerciseMinutes, setExerciseMinutes] = useState(45);
  const [exerciseDays, setExerciseDays] = useState(4);
  const [savingActivity, setSavingActivity] = useState(false);
  const [activityMessage, setActivityMessage] = useState('');
  const [changingFormula, setChangingFormula] = useState(false);
  const [formulaError, setFormulaError] = useState('');
  useEffect(() => { getNutritionPlan().then((result) => { setPlan(result); setExerciseType(result.exercisePreference.type); setExerciseIntensity(result.exercisePreference.intensity); setExerciseMinutes(result.exercisePreference.minutes); setExerciseDays(result.exercisePreference.days); }).catch((error) => setError(error instanceof Error ? error.message : 'No fue posible cargar el plan')); }, []);

  const changeBasalSex = async (sex: BasalSex) => {
    setChangingFormula(true);
    setFormulaError('');
    try {
      setPlan(await getNutritionPlan(sex));
    } catch {
      setFormulaError('No se pudo actualizar el cálculo. Intenta de nuevo.');
    } finally {
      setChangingFormula(false);
    }
  };

  const saveActivity = async () => {
    setSavingActivity(true); setActivityMessage('');
    try {
      await updateProfile({ exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays: exerciseType === 'none' ? 0 : exerciseDays });
      setActivityMessage('Actividad guardada. Tu rutina de ejercicios ya fue actualizada.');
    } catch (error) { setActivityMessage(error instanceof Error ? error.message : 'No fue posible guardar la actividad.'); }
    finally { setSavingActivity(false); }
  };

  const exercise = calculateExercise(plan?.weightKg ?? 0, exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays);
  const baseDailyCalories = plan ? Math.round(plan.basalCalories * 1.2) : 0;
  const totalDailyCalories = baseDailyCalories + exercise.averageDailyCalories;
  const target = plan ? calculateCalorieTarget(totalDailyCalories, deficit) : null;
  const selectedCalories = target?.calories ?? 0;
  const dailyDeficit = target?.dailyDeficit ?? 0;
  const targetMacros = plan ? calculateMacroTargets(selectedCalories, plan.macros.protein, plan.macros.fat) : { protein: 0, carbs: 0, fat: 0 };
  const minuteOptions: SelectOption[] = [...new Set([30, 45, 60, 90, exerciseMinutes])]
    .sort((a, b) => a - b)
    .map((minutes) => [minutes, `${minutes} minutos`]);

  return <WellnessLayout icon="🍎" title="Mi plan nutricional" subtitle="Explora tu gasto estimado y ajusta un déficit que puedas sostener.">
    {error ? <ErrorPanel message={error} /> : !plan ? <LoadingPanel /> : <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 p-7 text-white shadow-lg">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Base de tu meta alimentaria</p>
            <div className="mt-5 space-y-4">
              <EnergyRow label="Metabolismo basal" value={plan.basalCalories} detail="Gasto estimado en reposo"
                calculation={`Mifflin–St Jeor · 10 × peso (kg) + 6,25 × estatura (cm) − 5 × edad (años) + ajuste. Con tu perfil: 10 × ${plan.basalInputs.weightKg} + 6,25 × ${plan.basalInputs.heightCm} − 5 × ${plan.basalInputs.age} ${plan.basalInputs.sexAdjustment >= 0 ? '+' : '−'} ${Math.abs(plan.basalInputs.sexAdjustment)} = ${plan.basalCalories} kcal/día (redondeado).`} />
              <label className="block text-xs font-semibold text-blue-200">
                Sexo usado en la fórmula
                <select value={plan.basalInputs.sex} disabled={changingFormula} onChange={(event) => void changeBasalSex(event.target.value as BasalSex)} className="ml-3 rounded-lg border border-white/20 bg-slate-900 px-2 py-1 text-white">
                  <option value="male">Masculino (+5)</option>
                  <option value="female">Femenino (−161)</option>
                </select>
              </label>
              {formulaError && <p role="alert" className="text-sm text-rose-200">{formulaError}</p>}
              <EnergyRow label="Gasto base diario" value={baseDailyCalories} detail="Rutina cotidiana sin entrenamiento planificado"
                calculation={`${plan.basalCalories} kcal basales × 1,2 (factor de actividad cotidiana baja) = ${baseDailyCalories} kcal/día, redondeado.`} />
              <EnergyRow label="Gasto diario con ejercicio" value={totalDailyCalories}
                detail={exerciseType === 'none' ? 'Sin ejercicio seleccionado' : `Incluye ${exercise.averageDailyCalories} kcal diarias de ejercicio`}
                calculation={`${baseDailyCalories} kcal de gasto base + ${exercise.averageDailyCalories} kcal de ejercicio al día = ${totalDailyCalories} kcal/día. ${exerciseType === 'none' ? 'No hay ejercicio planificado.' : `Ejercicio neto: (${exercise.met} MET − 1) × ${plan.weightKg} kg × (${exerciseMinutes}/60) h ≈ ${exercise.sessionCalories} kcal por sesión. ${exercise.sessionCalories} × ${exerciseDays} / 7 ≈ ${exercise.averageDailyCalories} kcal/día.`}`} />
              <EnergyRow label={`Meta de alimentación · déficit ${deficit}%`} value={selectedCalories}
                detail={dailyDeficit >= 0 ? `${dailyDeficit} kcal menos que tu gasto diario` : `${-dailyDeficit} kcal por encima de tu gasto diario`} active
                calculation={`${totalDailyCalories} × (1 − ${deficit}/100), redondeado = ${Math.round(totalDailyCalories * (1 - deficit / 100))} kcal/día. ${target?.minimumApplied ? `El mínimo de la app sube la meta a ${selectedCalories} kcal. Déficit efectivo: ${target.effectivePercentage.toFixed(1)}%.` : `Déficit efectivo: ${target?.effectivePercentage.toFixed(1)}%.`}`} />
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 p-6"><div className="flex items-end justify-between"><div><p className="text-sm text-blue-200">Selecciona el déficit</p><p className="mt-1 text-4xl font-bold">{deficit}%</p></div><p className="text-right text-sm text-blue-100">Meta diaria<br/><strong className="text-xl text-white">{selectedCalories} kcal</strong></p></div><input aria-label="Porcentaje de déficit" type="range" min="5" max="25" step="5" value={deficit} onChange={(event) => setDeficit(Number(event.target.value))} className="mt-7 w-full accent-emerald-400" /><div className="mt-2 flex justify-between text-xs text-blue-200"><span>5% suave</span><span>15% moderado</span><span>25% alto</span></div>
            <div className="mt-6 border-t border-white/15 pt-5"><p className="text-sm font-semibold text-blue-100">Actividad física planificada</p><p className="mt-1 text-xs text-blue-200">El tipo y la intensidad eligen un MET de referencia. Los minutos y días determinan cuánta actividad se suma a tu gasto.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><ExerciseSelect label="Tipo" value={exerciseType} onChange={(value) => setExerciseType(value as ExerciseType)} options={[['none', 'Ninguno'], ['cardio', 'Cardio'], ['strength', 'Fuerza'], ['mixed', 'Mixto']]} /><ExerciseSelect label="Intensidad" value={exerciseIntensity} disabled={exerciseType === 'none'} onChange={(value) => setExerciseIntensity(value as ExerciseIntensity)} options={[['light', 'Ligera'], ['moderate', 'Moderada'], ['intense', 'Intensa']]} /><ExerciseSelect label="Minutos por sesión" value={String(exerciseMinutes)} disabled={exerciseType === 'none'} onChange={(value) => setExerciseMinutes(Number(value))} options={minuteOptions} /><ExerciseSelect label="Días por semana" value={String(exerciseDays)} disabled={exerciseType === 'none'} onChange={(value) => setExerciseDays(Number(value))} options={[[0, '0 días'], [1, '1 día'], [2, '2 días'], [3, '3 días'], [4, '4 días'], [5, '5 días'], [6, '6 días'], [7, '7 días']]} /></div></div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><ExerciseMetric label="Por sesión" value={`${exercise.sessionCalories} kcal`} /><ExerciseMetric label="Por semana" value={`${exercise.weeklyCalories} kcal`} /><ExerciseMetric label="Promedio diario" value={`${exercise.averageDailyCalories} kcal`} /><ExerciseMetric label="Déficit diario" value={`${dailyDeficit} kcal`} /></div><p className="mt-2 text-xs text-blue-200">Se suma el gasto extra estimado, repartido entre los 7 días. En fuerza, incluye los descansos dentro del tiempo de sesión.</p><button type="button" disabled={savingActivity} onClick={saveActivity} className="mt-4 w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-60">{savingActivity ? 'Guardando…' : 'Guardar actividad y crear rutina'}</button>{activityMessage && <p className="mt-2 text-center text-xs font-semibold text-emerald-100">{activityMessage}</p>}
            {target?.minimumApplied && <p className="mt-3 rounded-lg bg-white/10 p-3 text-xs text-blue-100">La meta se ajustó al mínimo de la app. El porcentaje efectivo es {target.effectivePercentage.toFixed(1)}%.</p>}
          </div>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Metric label="Meta seleccionada" value={`${selectedCalories} kcal`} color="blue" />
        <Metric label="Proteína" value={`${targetMacros.protein} g`} color="emerald" />
        <Metric label="Carbohidratos" value={`${targetMacros.carbs} g`} color="amber" />
        <Metric label="Grasas" value={`${targetMacros.fat} g`} color="rose" />
        <Metric label="Agua" value={`${plan.waterLiters} L`} color="cyan" />
      </div>
      <NutritionMealBuilder calorieTarget={selectedCalories} macroTargets={targetMacros} />
      <section className="rounded-2xl bg-slate-900 p-6 text-white"><h2 className="text-xl font-bold">Recomendaciones</h2><ul className="mt-3 space-y-2 text-slate-200">{plan.guidance.map((item) => <li key={item}>✓ {item}</li>)}</ul></section>
    </div>}
  </WellnessLayout>;
}

function EnergyRow({ label, value, detail, calculation, active = false }: {
  label: string;
  value: number;
  detail: string;
  calculation: string;
  active?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  return (
    <div className={`rounded-xl p-4 ${active ? 'bg-emerald-400 text-slate-950' : 'bg-white/10'}`}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">{label}</p>
          <p className={`text-xs ${active ? 'text-slate-700' : 'text-blue-200'}`}>{detail}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <strong className="whitespace-nowrap text-lg tabular-nums">{value} kcal</strong>
          <button type="button" aria-label={`Ver cálculo: ${label}`} aria-expanded={expanded} aria-controls={panelId}
            onClick={() => setExpanded((open) => !open)}
            onKeyDown={(event) => { if (event.key === 'Escape') setExpanded(false); }}
            className={`grid size-8 shrink-0 place-items-center rounded-full border border-current/25 text-sm font-semibold transition focus-visible:outline-2 ${expanded ? 'bg-white text-slate-900' : 'hover:bg-white/20'}`}>
            <span aria-hidden="true">i</span>
          </button>
        </div>
      </div>
      <div id={panelId} hidden={!expanded} className="mt-3 rounded-xl border border-blue-100 bg-slate-50 px-4 py-3 text-slate-900 shadow-sm">
        <p className="text-xs font-semibold text-blue-700">Cómo se calcula</p>
        <p className="mt-1 text-sm leading-relaxed">{calculation}</p>
      </div>
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  const colors: Record<string, string> = { blue: 'bg-blue-50 text-blue-800', emerald: 'bg-emerald-50 text-emerald-800', amber: 'bg-amber-50 text-amber-800', rose: 'bg-rose-50 text-rose-800', cyan: 'bg-cyan-50 text-cyan-800' };
  return <div className={`rounded-2xl p-5 ${colors[color]}`}><p className="text-sm font-medium opacity-75">{label}</p><p className="mt-1 text-2xl font-bold">{value}</p></div>;
}

type SelectOption = [string | number, string];

function ExerciseSelect({ label, value, options, disabled = false, onChange }: { label: string; value: string; options: SelectOption[]; disabled?: boolean; onChange: (value: string) => void }) {
  return <label className="text-xs font-semibold text-blue-200">{label}<select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-xl border border-white/20 bg-slate-900 px-3 py-2.5 text-sm text-white disabled:opacity-40">{options.map(([optionValue, text]) => <option key={optionValue} value={String(optionValue)}>{text}</option>)}</select></label>;
}

function ExerciseMetric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-blue-200">{label}</p><p className="mt-1 font-bold text-white">{value}</p></div>;
}
