'use client';

import { useEffect, useId, useState } from 'react';
import NutritionMealBuilder from '../../components/wellness/NutritionMealBuilder';
import WellnessLayout, { ErrorPanel, LoadingPanel } from '../../components/wellness/WellnessLayout';
import { PremiumButton, PremiumIcon } from '../../components/ui';
import { updateProfile } from '../../modules/auth/authService';
import type { BasalSex, ExerciseIntensity, ExerciseType, NutritionPlan } from '../../modules/wellness/types';
import { getNutritionPlan } from '../../modules/wellness/wellnessService';

export default function NutritionPage() {
  const [plan, setPlan] = useState<NutritionPlan | null>(null);
  const [error, setError] = useState('');
  const [deficit, setDeficit] = useState(15);
  const [sex, setSex] = useState<BasalSex>('male');
  const [exerciseType, setExerciseType] = useState<ExerciseType>('none');
  const [exerciseIntensity, setExerciseIntensity] = useState<ExerciseIntensity>('moderate');
  const [exerciseMinutes, setExerciseMinutes] = useState(45);
  const [exerciseDays, setExerciseDays] = useState(4);
  const [ready, setReady] = useState(false);
  const [savingActivity, setSavingActivity] = useState(false);
  const [activityMessage, setActivityMessage] = useState('');
  const [calculating, setCalculating] = useState(false);
  const [formulaError, setFormulaError] = useState('');

  useEffect(() => {
    getNutritionPlan()
      .then((result) => {
        setPlan(result);
        setSex(result.basalInputs.sex);
        setDeficit(result.selectedTarget.requestedPercentage);
        setExerciseType(result.exercisePreference.type);
        setExerciseIntensity(result.exercisePreference.intensity);
        setExerciseMinutes(result.exercisePreference.minutes);
        setExerciseDays(result.exercisePreference.days);
        setReady(true);
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'No fue posible cargar el plan'));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      setCalculating(true);
      setFormulaError('');
      getNutritionPlan({ sex, deficit, exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays: exerciseType === 'none' ? 0 : exerciseDays })
        .then(setPlan)
        .catch(() => setFormulaError('No se pudo actualizar el cálculo. Intenta de nuevo.'))
        .finally(() => setCalculating(false));
    }, 150);
    return () => window.clearTimeout(timer);
  }, [ready, sex, deficit, exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays]);

  const saveActivity = async () => {
    setSavingActivity(true);
    setActivityMessage('');
    try {
      const days = exerciseType === 'none' ? 0 : exerciseDays;
      await updateProfile({ exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays: days });
      setPlan(await getNutritionPlan({ sex, deficit, exerciseType, exerciseIntensity, exerciseMinutes, exerciseDays: days }));
      setActivityMessage('Actividad guardada. Tu rutina de ejercicios ya fue actualizada.');
    } catch (saveError) {
      setActivityMessage(saveError instanceof Error ? saveError.message : 'No fue posible guardar la actividad.');
    } finally {
      setSavingActivity(false);
    }
  };

  return (
    <WellnessLayout icon="apple" title="Mi plan nutricional" subtitle="Explora tu gasto estimado y ajusta un déficit que puedas sostener.">
      {error ? <ErrorPanel message={error} /> : !plan ? <LoadingPanel /> : (
        <div className="space-y-8">
          <section className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 p-7 text-white shadow-lg">
            <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Base de tu meta alimentaria</p>
                <div className="mt-5 space-y-4">
                  <EnergyRow label="Metabolismo basal" value={plan.basalCalories} detail="Gasto estimado en reposo" calculation={plan.explanations.basal} />
                  <label className="block text-xs font-semibold text-blue-200">
                    Sexo usado en la fórmula
                    <select value={sex} disabled={calculating} onChange={(event) => setSex(event.target.value as BasalSex)} className="ml-3 rounded-lg border border-white/20 bg-slate-900 px-2 py-1 text-white">
                      {plan.options.sexes.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </label>
                  {formulaError && <p role="alert" className="text-sm text-rose-200">{formulaError}</p>}
                  <EnergyRow label="Gasto base diario" value={plan.baseDailyCalories} detail="Rutina cotidiana sin entrenamiento planificado" calculation={plan.explanations.baseDaily} />
                  <EnergyRow label="Gasto diario con ejercicio" value={plan.totalDailyCalories} detail={exerciseType === 'none' ? 'Sin ejercicio seleccionado' : `Incluye ${plan.exerciseExpenditure.averageDailyCalories} kcal diarias de ejercicio`} calculation={plan.explanations.exercise} />
                  <EnergyRow label={`Meta de alimentación · déficit ${deficit}%`} value={plan.selectedTarget.calories} detail={`${plan.selectedTarget.dailyDeficit} kcal menos que tu gasto diario`} calculation={plan.explanations.target} active />
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 p-6">
                <div className="flex items-end justify-between"><div><p className="text-sm text-blue-200">Selecciona el déficit</p><p className="mt-1 text-4xl font-bold">{deficit}%</p></div><p className="text-right text-sm text-blue-100">Meta diaria<br/><strong className="text-xl text-white">{plan.selectedTarget.calories} kcal</strong></p></div>
                <input aria-label="Porcentaje de déficit" type="range" min={plan.options.deficits[0]} max={plan.options.deficits.at(-1)} step={plan.options.deficits[1] - plan.options.deficits[0]} value={deficit} onChange={(event) => setDeficit(Number(event.target.value))} className="mt-7 w-full accent-emerald-400" />
                <div className="mt-2 flex justify-between text-xs text-blue-200"><span>{plan.options.deficits[0]}% suave</span><span>{plan.options.deficits[Math.floor(plan.options.deficits.length / 2)]}% moderado</span><span>{plan.options.deficits.at(-1)}% alto</span></div>
                <div className="mt-6 border-t border-white/15 pt-5">
                  <p className="text-sm font-semibold text-blue-100">Actividad física planificada</p>
                  <p className="mt-1 text-xs text-blue-200">El tipo y la intensidad eligen un MET de referencia. Los minutos y días determinan cuánta actividad se suma a tu gasto.</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <ExerciseSelect label="Tipo" value={exerciseType} onChange={(value) => setExerciseType(value as ExerciseType)} options={plan.options.exerciseTypes.map(({ value, label }) => [value, label])} />
                    <ExerciseSelect label="Intensidad" value={exerciseIntensity} disabled={exerciseType === 'none'} onChange={(value) => setExerciseIntensity(value as ExerciseIntensity)} options={plan.options.exerciseIntensities.map(({ value, label }) => [value, label])} />
                    <ExerciseSelect label="Minutos por sesión" value={String(exerciseMinutes)} disabled={exerciseType === 'none'} onChange={(value) => setExerciseMinutes(Number(value))} options={plan.options.exerciseMinutes.map((minutes) => [minutes, `${minutes} minutos`])} />
                    <ExerciseSelect label="Días por semana" value={String(exerciseDays)} disabled={exerciseType === 'none'} onChange={(value) => setExerciseDays(Number(value))} options={plan.options.exerciseDays.map((days) => [days, `${days} ${days === 1 ? 'día' : 'días'}`])} />
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm"><ExerciseMetric label="Por sesión" value={`${plan.exerciseExpenditure.sessionCalories} kcal`} /><ExerciseMetric label="Por semana" value={`${plan.exerciseExpenditure.weeklyCalories} kcal`} /><ExerciseMetric label="Promedio diario" value={`${plan.exerciseExpenditure.averageDailyCalories} kcal`} /><ExerciseMetric label="Déficit diario" value={`${plan.selectedTarget.dailyDeficit} kcal`} /></div>
                <p className="mt-2 text-xs text-blue-200">Se suma el gasto extra estimado, repartido entre los 7 días. En fuerza, incluye los descansos dentro del tiempo de sesión.</p>
                <PremiumButton type="button" disabled={savingActivity} onClick={saveActivity} icon="save" className="mt-4 w-full">{savingActivity ? 'Guardando…' : 'Guardar actividad y crear rutina'}</PremiumButton>
                {activityMessage && <p className="mt-2 text-center text-xs font-semibold text-emerald-100">{activityMessage}</p>}
                {plan.selectedTarget.minimumApplied && <p className="mt-3 rounded-lg bg-white/10 p-3 text-xs text-blue-100">La meta se ajustó al mínimo configurado. El porcentaje efectivo es {plan.selectedTarget.effectivePercentage.toFixed(1)}%.</p>}
              </div>
            </div>
          </section>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"><Metric label="Meta seleccionada" value={`${plan.selectedTarget.calories} kcal`} color="blue" /><Metric label="Proteína" value={`${plan.targetMacros.protein} g`} color="emerald" /><Metric label="Carbohidratos" value={`${plan.targetMacros.carbs} g`} color="amber" /><Metric label="Grasas" value={`${plan.targetMacros.fat} g`} color="rose" /><Metric label="Agua" value={`${plan.waterLiters} L`} color="cyan" /></div>
          <NutritionMealBuilder targets={plan.targetMacros} sex={sex} deficit={deficit} formats={plan.options.mealFormats} />
          <section className="premium-panel rounded-2xl p-6 text-white"><h2 className="text-xl font-bold">Recomendaciones</h2><ul className="mt-3 space-y-2 text-slate-200">{plan.guidance.map((item) => <li key={item} className="flex items-start gap-2"><PremiumIcon name="check" className="mt-0.5 size-4 shrink-0 text-emerald-400" /><span>{item}</span></li>)}</ul></section>
        </div>
      )}
    </WellnessLayout>
  );
}

function EnergyRow({ label, value, detail, calculation, active = false }: { label: string; value: number; detail: string; calculation: string; active?: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  return <div className={`rounded-xl border p-4 ${active ? 'border-blue-400/30 bg-blue-500/15 text-white' : 'border-white/10 bg-white/5'}`}><div className="flex items-center justify-between gap-3"><div><p className="font-semibold">{label}</p><p className="text-xs text-slate-400">{detail}</p></div><div className="flex shrink-0 items-center gap-2"><strong className="whitespace-nowrap text-lg tabular-nums">{value} kcal</strong><button type="button" aria-label={`Ver cálculo: ${label}`} aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded((open) => !open)} onKeyDown={(event) => { if (event.key === 'Escape') setExpanded(false); }} className={`grid size-8 shrink-0 place-items-center rounded-full border border-current/20 text-sm font-semibold transition focus-visible:outline-2 ${expanded ? 'bg-white/10 text-white' : 'hover:bg-white/10'}`}><span aria-hidden="true">i</span></button></div></div><div id={panelId} hidden={!expanded} className="mt-3 rounded-xl border border-blue-400/20 bg-[#0b121e] px-4 py-3 text-slate-200 shadow-sm"><p className="text-xs font-semibold text-blue-300">Cómo se calcula</p><p className="mt-1 text-sm leading-relaxed text-slate-400">{calculation}</p></div></div>;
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
