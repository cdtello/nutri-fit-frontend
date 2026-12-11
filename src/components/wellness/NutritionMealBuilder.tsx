'use client';

import { useEffect, useRef, useState } from 'react';
import { addMeal, deleteMeal, generateMealPlan, getFoodCatalog, getMeals, rebalanceMealPlan, updateMeal } from '../../modules/wellness/wellnessService';
import type { BasalSex, FoodCatalogItem, MacroTotals, MealPlanFormat, NutritionMeal, NutritionMealPlan } from '../../modules/wellness/types';

type MealFoodPayload = { foodId: string; amount: number };
type EditableMeal = { server: NutritionMeal; name: string; foods: MealFoodPayload[]; dirty: boolean };

export default function NutritionMealBuilder({ targets, sex, deficit }: { targets: MacroTotals; sex: BasalSex; deficit: number }) {
  const [catalog, setCatalog] = useState<FoodCatalogItem[]>([]);
  const [plan, setPlan] = useState<NutritionMealPlan>({ meals: [], totals: { calories: 0, protein: 0, carbs: 0, fat: 0 } });
  const [meals, setMeals] = useState<EditableMeal[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [mealFormat, setMealFormat] = useState<MealPlanFormat>('three');

  const applyPlan = (next: NutritionMealPlan) => {
    setPlan(next);
    setMeals(next.meals.map(toEditable));
  };

  useEffect(() => {
    Promise.all([getFoodCatalog(), getMeals()])
      .then(([foods, saved]) => { setCatalog(foods); applyPlan(saved); })
      .catch((loadError) => setMessage(loadError instanceof Error ? loadError.message : 'No fue posible cargar tus comidas'));
  }, []);

  const reload = async () => applyPlan(await getMeals());
  const patchMeal = (id: number, patch: Partial<Pick<EditableMeal, 'name' | 'foods'>>) => setMeals((current) => current.map((meal) => meal.server.id === id ? { ...meal, ...patch, dirty: true } : meal));
  const save = async (meal: EditableMeal) => {
    setBusy(true);
    try {
      await updateMeal(meal.server.id, { name: meal.name, foods: meal.foods });
      await reload();
      setMessage(`${meal.name} guardada y recalculada por el servidor.`);
    } finally {
      setBusy(false);
    }
  };
  const create = async () => {
    setBusy(true);
    try {
      await addMeal({ name: `Comida ${meals.length + 1}` });
      await reload();
    } finally {
      setBusy(false);
    }
  };
  const remove = async (id: number) => {
    setBusy(true);
    try {
      await deleteMeal(id);
      await reload();
    } finally {
      setBusy(false);
    }
  };
  const generate = async () => {
    setBusy(true);
    setMessage('');
    try {
      applyPlan(await generateMealPlan({ format: mealFormat, sex, deficit }));
      setMessage('Plan saludable generado y ajustado a tus metas por el servidor.');
    } catch (generateError) {
      setMessage(generateError instanceof Error ? generateError.message : 'No fue posible generar el plan');
    } finally {
      setBusy(false);
    }
  };
  const rebalance = async () => {
    setBusy(true);
    setMessage('');
    try {
      applyPlan(await rebalanceMealPlan({ format: mealFormat, sex, deficit }));
      setMessage('Cantidades ajustadas por el servidor para acercarse a tus metas.');
    } catch (rebalanceError) {
      setMessage(rebalanceError instanceof Error ? rebalanceError.message : 'No fue posible ajustar las cantidades');
    } finally {
      setBusy(false);
    }
  };

  return <section className="space-y-5">
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-sm font-bold uppercase tracking-wide text-emerald-600">Tus comidas del día</p><h2 className="mt-1 text-2xl font-bold text-slate-900">Registra lo que vas a comer</h2><p className="mt-1 text-sm text-slate-500">El servidor genera, calcula y ajusta el plan; esta pantalla únicamente muestra y edita tus elecciones.</p></div><div className="flex flex-col gap-2 sm:flex-row"><select aria-label="Formato del plan de comidas" disabled={busy} value={mealFormat} onChange={(event) => setMealFormat(event.target.value === 'six' ? 'six' : 'three')} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"><option value="three">3 comidas</option><option value="six">6 comidas</option></select><button disabled={busy} onClick={generate} className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-50">{busy ? 'Calculando…' : '✨ Generar plan saludable'}</button><button disabled={busy} onClick={rebalance} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-50">⚖️ Ajustar a mis metas</button><button disabled={busy} onClick={create} className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50">+ Nueva comida</button></div></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Summary label="Calorías" value={`${plan.totals.calories} / ${targets.calories} kcal`} warn={plan.totals.calories > targets.calories * 1.05} /><Summary label="Restantes" value={`${Math.round(targets.calories - plan.totals.calories)} kcal`} warn={plan.totals.calories > targets.calories} /><Summary label="Proteína" value={`${plan.totals.protein.toFixed(1)} / ${targets.protein} g`} /><Summary label="Carbohidratos" value={`${plan.totals.carbs.toFixed(1)} / ${targets.carbs} g`} /><Summary label="Grasas" value={`${plan.totals.fat.toFixed(1)} / ${targets.fat} g`} /></div>
    {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
    <div className="space-y-5">{meals.map((meal) => <MealCard key={meal.server.id} meal={meal} catalog={catalog} busy={busy} onChange={(patch) => patchMeal(meal.server.id, patch)} onSave={() => save(meal)} onDelete={() => remove(meal.server.id)} />)}</div>
    <p className="text-xs text-slate-500">Los planes son aproximaciones matemáticas con alimentos comunes. Los valores proceden de USDA e ICBF; en suplementos y productos de marca debes revisar la etiqueta.</p>
  </section>;
}

function MealCard({ meal, catalog, busy, onChange, onSave, onDelete }: { meal: EditableMeal; catalog: FoodCatalogItem[]; busy: boolean; onChange: (patch: Partial<Pick<EditableMeal, 'name' | 'foods'>>) => void; onSave: () => void; onDelete: () => void }) {
  const addFood = (foodId: string) => {
    const food = catalog.find((item) => item.id === foodId);
    if (food) onChange({ foods: [...meal.foods, { foodId, amount: food.defaultAmount }] });
  };
  return <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center justify-between gap-3"><input aria-label="Nombre de la comida" value={meal.name} onChange={(event) => onChange({ name: event.target.value })} className="min-w-0 flex-1 border-b border-transparent text-xl font-bold text-slate-900 outline-none focus:border-emerald-500" /><div className="text-right"><strong className="text-lg text-slate-900">{meal.server.totals.calories} kcal</strong><p className="text-xs text-slate-500">Proteína {meal.server.totals.protein.toFixed(1)} g · Carbos {meal.server.totals.carbs.toFixed(1)} g · Grasas {meal.server.totals.fat.toFixed(1)} g</p>{meal.dirty && <p className="mt-1 text-xs font-semibold text-amber-700">Guarda para recalcular</p>}</div></div>
    {meal.foods.length === 0 && <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">Esta comida está vacía. Selecciona un alimento abajo para comenzar.</p>}
    <div className="mt-4 space-y-3">{meal.foods.map((entry, index) => { const food = catalog.find((item) => item.id === entry.foodId); if (!food) return null; const serverEntry = !meal.dirty ? meal.server.foods[index] : undefined; return <div key={`${entry.foodId}-${index}`} className="rounded-xl bg-slate-50 p-4"><div className="grid gap-3 md:grid-cols-[1fr_150px_auto] md:items-center"><div className="flex min-w-0 items-start gap-3 sm:items-center"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-2xl ring-1 ring-slate-200">{food.icon || '🍽️'}</span><div className="min-w-0"><p className="break-words font-semibold text-slate-800">{food.name}</p><p className="break-words text-xs text-slate-500">{food.category} · {food.preparation}{serverEntry ? ` · equivalente a ${serverEntry.grams} g` : ''}</p></div></div><label className="flex min-w-0 items-center gap-2"><input aria-label={`Cantidad de ${food.name}`} type="number" min="0.1" step={food.amountStep} value={entry.amount} onChange={(event) => onChange({ foods: meal.foods.map((item, itemIndex) => itemIndex === index ? { ...item, amount: Number(event.target.value) } : item) })} className="min-w-0 w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 font-bold text-slate-950 shadow-inner outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"/><span className="min-w-12 text-sm font-semibold text-slate-700">{food.unitLabel}{food.entryMode === 'units' && entry.amount !== 1 ? 's' : ''}</span></label><button aria-label={`Quitar ${food.name}`} onClick={() => onChange({ foods: meal.foods.filter((_, itemIndex) => itemIndex !== index) })} className="w-full rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100 md:w-auto">Quitar</button></div>{serverEntry && <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4"><FoodMacro label="Calorías" value={`${serverEntry.nutrients.calories} kcal`} /><FoodMacro label="Proteína" value={`${serverEntry.nutrients.protein.toFixed(1)} g`} /><FoodMacro label="Carbos" value={`${serverEntry.nutrients.carbs.toFixed(1)} g`} /><FoodMacro label="Grasas" value={`${serverEntry.nutrients.fat.toFixed(1)} g`} /></div>}</div>; })}</div>
    <div className="mt-4"><FoodPicker catalog={catalog} onSelect={addFood} /></div>
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end"><button disabled={busy || !meal.dirty} onClick={onSave} className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-40">Guardar y recalcular</button><button disabled={busy} onClick={onDelete} className="rounded-xl px-4 py-3 font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40">Eliminar comida</button></div>
  </article>;
}

function FoodPicker({ catalog, onSelect }: { catalog: FoodCatalogItem[]; onSelect: (foodId: string) => void }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => { if (!pickerRef.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);
  const normalized = normalizeSearch(query);
  const matches = normalized ? catalog.filter((food) => normalizeSearch(`${food.name} ${food.category} ${food.preparation}`).includes(normalized)) : catalog;
  return <div ref={pickerRef} className="relative"><label className="mb-2 block text-sm font-semibold text-slate-700">Agregar alimento</label><div className="relative"><span className="pointer-events-none absolute left-4 top-3 text-xl">🔎</span><input value={query} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.blur(); } }} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} placeholder="Busca huevo, pollo, arroz…" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none focus:border-emerald-500" /></div>{open && <div className="absolute z-20 mt-2 max-h-96 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">{matches.length === 0 ? <p className="p-4 text-center text-sm text-slate-500">No encontramos ese alimento.</p> : matches.map((food) => <button type="button" key={food.id} onClick={() => { onSelect(food.id); setQuery(''); setOpen(false); }} className="flex w-full gap-3 rounded-xl p-3 text-left hover:bg-emerald-50"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">{food.icon || '🍽️'}</span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center justify-between gap-2"><strong className="text-slate-900">{food.name}</strong><span className="text-xs font-semibold text-emerald-700">{food.calories} kcal / 100 g</span></span><span className="mt-0.5 block text-xs text-slate-500">{food.category} · {food.preparation}</span></span></button>)}</div>}</div>;
}

function normalizeSearch(value: string) { return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function toEditable(meal: NutritionMeal): EditableMeal { return { server: meal, name: meal.name, foods: meal.foods.map(({ foodId, amount }) => ({ foodId, amount })), dirty: false }; }
function Summary({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) { return <div className={`rounded-xl p-4 ${warn ? 'bg-rose-50 text-rose-800' : 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</p><p className="mt-1 text-xl font-bold">{value}</p></div>; }
function FoodMacro({ label, value }: { label: string; value: string }) { return <div className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-200"><p className="text-[10px] font-semibold uppercase text-slate-400">{label}</p><p className="text-sm font-bold text-slate-700">{value}</p></div>; }
