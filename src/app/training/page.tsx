'use client';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useState } from 'react';
import EmptyTraining from '../../components/wellness/EmptyTraining';
import ExercisePicker from '../../components/wellness/ExercisePicker';
import ExerciseRow from '../../components/wellness/ExerciseRow';
import Metric from '../../components/wellness/Metric';
import WeeklyTrainingCards from '../../components/wellness/WeeklyTrainingCards';
import WellnessLayout, { ErrorPanel, LoadingPanel } from '../../components/wellness/WellnessLayout';
import { PremiumButton, PremiumCard } from '../../components/ui';
import { bodyPartLabel, equipmentLabel } from '../../modules/wellness/labels';
import { getExerciseCatalog, getTrainingPlan, saveExerciseMax, saveTrainingPlan, updateCardioPreferences, updateTrainingExercise } from '../../modules/wellness/wellnessService';
import type { CardioHitLevel, ExerciseItem, TrainingPlan } from '../../modules/wellness/types';

export default function TrainingPage() {
  const [plan, setPlan] = useState<TrainingPlan | null>(null), [catalog, setCatalog] = useState<ExerciseItem[]>([]);
  const [error, setError] = useState(''), [saving, setSaving] = useState(false), [message, setMessage] = useState('');
  const [picker, setPicker] = useState<{ day: number; replaceIndex?: number } | null>(null), [query, setQuery] = useState('');
  useEffect(() => { Promise.all([getTrainingPlan(), getExerciseCatalog()]).then(([training, exercises]) => { setPlan(training); setCatalog(exercises); }).catch((reason) => setError(reason instanceof Error ? reason.message : 'No fue posible cargar la rutina')); }, []);
  const weeklyMin = plan?.sessions.reduce((sum, session) => sum + session.estimatedCalories.min, 0) ?? 0, weeklyMax = plan?.sessions.reduce((sum, session) => sum + session.estimatedCalories.max, 0) ?? 0;
  const filtered = useMemo(() => { const value = query.toLowerCase().trim(); return catalog.filter((item) => !value || `${item.name} ${bodyPartLabel(item.bodyPart)} ${equipmentLabel(item.equipment)}`.toLowerCase().includes(value)).slice(0, 60); }, [catalog, query]);
  const updateExercises = (day: number, updater: (items: ExerciseItem[]) => ExerciseItem[]) => setPlan((current) => current ? { ...current, sessions: current.sessions.map((session) => session.day === day ? { ...session, exercises: updater(session.exercises) } : session) } : current);
  const chooseExercise = (exercise: ExerciseItem) => { if (!picker) return; updateExercises(picker.day, (items) => picker.replaceIndex === undefined ? [...items, exercise] : items.map((item, index) => index === picker.replaceIndex ? exercise : item)); setPicker(null); setQuery(''); setMessage('Tienes cambios sin guardar.'); };
  const persist = async () => { if (!plan) return; setSaving(true); setMessage(''); try { setPlan(await saveTrainingPlan(plan.sessions.map((session) => session.exercises.map((exercise) => exercise.id)), plan.cardioMachine)); setMessage('Rutina guardada correctamente.'); } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'No fue posible guardar.'); } finally { setSaving(false); } };
  const regenerate = async () => { if (!plan) return; setSaving(true); setMessage(''); try { setPlan(await saveTrainingPlan([], plan.cardioMachine === 'none' ? 'treadmill' : plan.cardioMachine)); setMessage('Rutina regenerada con máquinas de gimnasio.'); } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'No fue posible regenerar.'); } finally { setSaving(false); } };
  const changeCardio = (cardioMachine: TrainingPlan['cardioMachine']) => { if (plan) { setPlan({ ...plan, cardioMachine }); setMessage('Guarda para aplicar el cardio a la rutina.'); } };
  const changeInteractiveCardio = async (settings: { machine?: 'treadmill' | 'bike' | 'elliptical' | 'stairs'; mode?: 'standard' | 'hiit'; intensity?: 'low' | 'moderate' | 'high'; hitLevel?: CardioHitLevel; hitDuration?: 10 | 15 | 25 }) => { setSaving(true); setMessage(''); try { setPlan(await updateCardioPreferences(settings)); setMessage('Cardio actualizado y guía recalculada.'); } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'No fue posible actualizar el cardio.'); throw reason; } finally { setSaving(false); } };
  const replaceInteractiveExercise = async (exerciseKey: string, replacementExerciseId: string) => { setSaving(true); setMessage(''); try { setPlan(await updateTrainingExercise(exerciseKey, { replacementExerciseId })); setMessage('Ejercicio reemplazado dentro de la misma categoría.'); } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'No fue posible reemplazar el ejercicio.'); throw reason; } finally { setSaving(false); } };
  const changeInteractiveLoad = async (exerciseKey: string, loadMode: NonNullable<ExerciseItem['loadMode']>) => { setSaving(true); setMessage(''); try { setPlan(await updateTrainingExercise(exerciseKey, { loadMode })); setMessage('Tipo de carga actualizado y pesos recalculados.'); } catch (reason) { setMessage(reason instanceof Error ? reason.message : 'No fue posible actualizar la carga.'); throw reason; } finally { setSaving(false); } };
  const updateMax = async (exerciseId: string, maxWeightKg: number) => {
    setSaving(true);
    setMessage('');
    try {
      await saveExerciseMax(exerciseId, maxWeightKg);
      setPlan(await getTrainingPlan());
      setMessage('Peso máximo guardado y cargas recalculadas.');
    } finally {
      setSaving(false);
    }
  };

  if (plan?.type === 'mixed' && plan.sessions.length >= 6) {
    return <WellnessLayout icon="dumbbell" title="Mi entrenamiento" subtitle="Tu rutina semanal por bloques.">
      <WeeklyTrainingCards plan={plan} catalog={catalog} busy={saving} message={message} onSaveMax={updateMax} onReplaceExercise={replaceInteractiveExercise} onChangeLoadMode={changeInteractiveLoad} onChangeCardioSettings={changeInteractiveCardio} />
    </WellnessLayout>;
  }

  return <WellnessLayout icon="dumbbell" title="Mi entrenamiento" subtitle="Rutina editable con ejercicios de gimnasio, abdominales y cardio.">{error ? <ErrorPanel message={error} /> : !plan ? <LoadingPanel /> : plan.sessions.length === 0 ? <EmptyTraining /> : <div className="space-y-7">
    <section className="rounded-3xl bg-gradient-to-br from-slate-950 to-blue-950 p-7 text-white shadow-lg"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-sm font-semibold uppercase tracking-wide text-blue-300">Tu semana de entrenamiento</p><h2 className="mt-2 text-3xl font-black">{plan.daysPerWeek} días organizados</h2><p className="mt-2 max-w-2xl text-sm text-blue-100">Cada día agrupa músculos compatibles. Priorizamos poleas, prensa, máquinas guiadas, Smith y pesas habituales de gimnasio; el core aparece 2 o 3 veces por semana.</p></div><Link href="/nutrition" className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold">Editar días e intensidad</Link></div></section>
    <div className="grid gap-4 sm:grid-cols-3"><Metric color="blue" label="Frecuencia semanal" value={`${plan.daysPerWeek} días`} /><Metric color="emerald" label="Duración seleccionada" value={`${plan.sessionMinutes} min`} /><Metric color="violet" label="Gasto semanal estimado" value={`${weeklyMin}–${weeklyMax} kcal`} /></div>
    <PremiumCard className="p-6"><div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-xl font-black text-slate-900">Bloque de cardio</h2><p className="mt-1 max-w-2xl text-sm text-slate-600">Cada día muestra el tiempo total de cardio. En los días mixtos va después de la fuerza. En recuperación, mantén un ritmo suave.</p></div><select value={plan.cardioMachine} onChange={(event) => changeCardio(event.target.value as TrainingPlan['cardioMachine'])} className="rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-900">{plan.cardioOptions?.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}{plan.type !== 'cardio' && <option value="none">Sin cardio en días de fuerza</option>}</select></div></PremiumCard>
    <nav aria-label="Días del plan" className="flex flex-wrap gap-2">
      {plan.sessions.map((session) => <a key={session.day} href={`#dia-${session.day}`} className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-blue-50">Día {session.day}</a>)}
    </nav>
    <section className="space-y-7">
      {plan.sessions.map((session) => {
        const blockStart = session.exercises.findIndex((exercise) => exercise.id === session.block?.exerciseIds[0]);
        const block = blockStart >= 0 && session.block?.exerciseIds.every((id, index) => session.exercises[blockStart + index]?.id === id) ? session.block : undefined;
        return (
          <article key={session.day} id={`dia-${session.day}`} className="scroll-mt-24 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <header className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">Día {session.day}</p>
                <h2 className="text-xl font-bold">{session.title}</h2>
                <p className="mt-1 text-sm text-slate-300">{session.durationMinutes} min · {session.intensity}{session.cardioMinutes ? ` · ${session.cardioMinutes} min de cardio` : ''}</p>
              </div>
              <PremiumButton onClick={() => setPicker({ day: session.day })} icon="add" className="text-sm">Agregar ejercicio</PremiumButton>
            </header>
            <div className="overflow-x-auto">
              <table aria-label={`Rutina del día ${session.day}`} className="w-full min-w-[760px] text-left text-sm text-slate-800">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    {['Ejercicio', 'Series', 'Reps. o tiempo', 'Carga y técnica', 'Descanso', 'Demostración', 'Edición'].map((label) => <th key={label} scope="col" className="px-4 py-3">{label}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {session.exercises.map((exercise, index) => {
                    const position = block && index >= blockStart && index < blockStart + block.exerciseIds.length
                      ? String.fromCharCode(65 + index - blockStart) : undefined;
                    return (
                      <Fragment key={`${exercise.id}-${index}`}>
                        {block && index === blockStart && (
                          <tr className="bg-blue-50 text-blue-950">
                            <td colSpan={7} className="px-4 py-3">
                              <strong>{block.exerciseIds.length === 3 ? 'Triserie A → B → C' : 'Biserie A → B'}</strong>
                              <span className="ml-2">{block.rounds} vueltas · {block.restSeconds} s de descanso al terminar cada vuelta</span>
                            </td>
                          </tr>
                        )}
                        <ExerciseRow exercise={exercise} blockPosition={position}
                          onSaveMax={updateMax}
                          onRemove={() => {
                            updateExercises(session.day, (items) => items.filter((_, itemIndex) => itemIndex !== index));
                            setMessage('Tienes cambios sin guardar.');
                          }}
                          onReplace={() => setPicker({ day: session.day, replaceIndex: index })} />
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        );
      })}
    </section>
    <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-950 p-4 text-white shadow-2xl"><p className="text-sm">{message || 'Agrega, reemplaza o quita ejercicios y guarda tu rutina.'}</p><div className="flex flex-wrap gap-2"><button disabled={saving} onClick={regenerate} className="rounded-xl bg-white/10 px-4 py-3 text-sm font-bold hover:bg-white/20 disabled:opacity-60">Regenerar con máquinas</button><button disabled={saving} onClick={persist} className="rounded-xl bg-emerald-400 px-5 py-3 font-black text-slate-950 disabled:opacity-60">{saving ? 'Guardando…' : 'Guardar rutina'}</button></div></div>
    {picker && <ExercisePicker exercises={filtered} query={query} setQuery={setQuery} onChoose={chooseExercise} onClose={() => { setPicker(null); setQuery(''); }} />}
  </div>}</WellnessLayout>;
}
