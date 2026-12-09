'use client';

import { useEffect, useRef, useState } from 'react';
import { addMeal, deleteMeal, getFoodCatalog, getMeals, updateMeal } from '../../modules/wellness/wellnessService';
import type { FoodCatalogItem, MacroTotals, NutritionMeal } from '../../modules/wellness/types';

type EditableMeal = { id: number; name: string; foods: Array<{ foodId: string; amount: number }> };
type MacroTargets = { protein: number; carbs: number; fat: number };
type NutritionTargets = MacroTargets & { calories: number };

export default function NutritionMealBuilder({ calorieTarget, macroTargets }: { calorieTarget: number; macroTargets: MacroTargets }) {
  const [catalog, setCatalog] = useState<FoodCatalogItem[]>([]);
  const [meals, setMeals] = useState<EditableMeal[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [mealFormat, setMealFormat] = useState<'three' | 'six'>('three');

  useEffect(() => { Promise.all([getFoodCatalog(), getMeals()]).then(([foods, saved]) => { setCatalog(foods); setMeals(saved.map(toEditable)); }).catch((error) => setMessage(error instanceof Error ? error.message : 'No fue posible cargar tus comidas')); }, []);
  const dailyTotals = meals.reduce((sum, meal) => addTotals(sum, calculateTotals(meal, catalog)), emptyTotals());

  const patchMeal = (id: number, patch: Partial<EditableMeal>) => setMeals((current) => current.map((meal) => meal.id === id ? { ...meal, ...patch } : meal));
  const save = async (meal: EditableMeal) => { const saved = await updateMeal(meal.id, { name: meal.name, foods: meal.foods }); patchMeal(meal.id, toEditable(saved)); setMessage(`${meal.name} guardada`); };
  const create = async () => { const saved = await addMeal({ name: `Comida ${meals.length + 1}` }); setMeals((current) => [...current, toEditable(saved)]); };
  const remove = async (id: number) => { await deleteMeal(id); setMeals((current) => current.filter((meal) => meal.id !== id)); };
  const targets: NutritionTargets = { calories: calorieTarget, ...macroTargets };

  const persistPlan = async (nextMeals: EditableMeal[], successMessage: string) => {
    const saved = await Promise.all(nextMeals.map((meal) => updateMeal(meal.id, { name: meal.name, foods: meal.foods })));
    setMeals(saved.map(toEditable));
    setMessage(successMessage);
  };

  const generateHealthyPlan = async () => {
    if (!catalog.length || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const working = [...meals];
      const templates = mealFormat === 'six' ? [
        { name: 'Comida 1 · Después de entrenar', foods: [{ foodId: 'egg-whole', amount: 3 }, { foodId: 'rice-white-cooked', amount: 100 }, { foodId: 'broccoli-cooked', amount: 100 }] },
        { name: 'Comida 2 · Yogur y fruta', foods: [{ foodId: 'greek-yogurt-nonfat', amount: 180 }, { foodId: 'strawberry', amount: 100 }] },
        { name: 'Comida 3 · Almuerzo', foods: [{ foodId: 'chicken-breast-raw', amount: 150 }, { foodId: 'rice-white-cooked', amount: 100 }, { foodId: 'broccoli-cooked', amount: 120 }] },
        { name: 'Comida 4 · Merienda', foods: [{ foodId: 'greek-yogurt-nonfat', amount: 180 }, { foodId: 'oats-dry', amount: 30 }] },
        { name: 'Comida 5 · Pescado y verduras', foods: [{ foodId: 'tilapia-cooked', amount: 120 }, { foodId: 'spinach-raw', amount: 100 }] },
        { name: 'Comida 6 · Cena', foods: [{ foodId: 'chicken-breast-raw', amount: 120 }, { foodId: 'rice-white-cooked', amount: 100 }, { foodId: 'broccoli-cooked', amount: 120 }] },
      ] : [
        { name: 'Desayuno', foods: [{ foodId: 'egg-whole', amount: 2 }, { foodId: 'oats-dry', amount: 50 }, { foodId: 'banana', amount: 100 }, { foodId: 'greek-yogurt-nonfat', amount: 150 }] },
        { name: 'Almuerzo', foods: [{ foodId: 'chicken-breast-roasted', amount: 160 }, { foodId: 'rice-white-cooked', amount: 180 }, { foodId: 'broccoli-cooked', amount: 120 }, { foodId: 'avocado', amount: 60 }] },
        { name: 'Cena', foods: [{ foodId: 'salmon-atlantic-cooked', amount: 130 }, { foodId: 'potato-boiled', amount: 200 }, { foodId: 'spinach-raw', amount: 100 }] },
      ];
      while (working.length < templates.length) working.push(toEditable(await addMeal({ name: templates[working.length].name })));
      const prepared = working.map((meal, index) => index < templates.length ? { ...meal, ...templates[index] } : { ...meal, foods: [] });
      await persistPlan(optimizeMeals(prepared, catalog, targets), 'Plan saludable generado y ajustado a tus metas. Puedes modificarlo y volver a ajustarlo cuando quieras.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible generar el plan');
    } finally { setBusy(false); }
  };

  const adjustCurrentPlan = async () => {
    if (!catalog.length || busy) return;
    if (!meals.some((meal) => meal.foods.length)) { await generateHealthyPlan(); return; }
    setBusy(true);
    setMessage('');
    try {
      const balanced = addBalancingFoods(meals, catalog, targets);
      await persistPlan(optimizeMeals(balanced, catalog, targets), 'Cantidades ajustadas para acercarse a tu meta de calorías y macronutrientes.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'No fue posible ajustar las cantidades');
    } finally { setBusy(false); }
  };

  return <section className="space-y-5">
    <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-sm font-bold uppercase tracking-wide text-emerald-600">Tus comidas del día</p><h2 className="mt-1 text-2xl font-bold text-slate-900">Registra lo que vas a comer</h2><p className="mt-1 text-sm text-slate-500">Elige el número de comidas. Generar un plan reemplaza los alimentos del plan actual.</p></div><div className="flex flex-col gap-2 sm:flex-row"><select aria-label="Formato del plan de comidas" disabled={busy} value={mealFormat} onChange={(event) => setMealFormat(event.target.value === 'six' ? 'six' : 'three')} className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"><option value="three">3 comidas</option><option value="six">6 comidas</option></select><button disabled={busy} onClick={generateHealthyPlan} className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-50">{busy ? 'Calculando…' : '✨ Generar plan saludable'}</button><button disabled={busy} onClick={adjustCurrentPlan} className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-50">⚖️ Ajustar a mis metas</button><button disabled={busy} onClick={create} className="rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-slate-50">+ Nueva comida</button></div></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><Summary label="Calorías" value={`${dailyTotals.calories} / ${calorieTarget} kcal`} warn={dailyTotals.calories > calorieTarget * 1.05} /><Summary label="Restantes" value={`${Math.round(calorieTarget - dailyTotals.calories)} kcal`} warn={dailyTotals.calories > calorieTarget} /><Summary label="Proteína" value={`${dailyTotals.protein.toFixed(1)} / ${macroTargets.protein} g`} /><Summary label="Carbohidratos" value={`${dailyTotals.carbs.toFixed(1)} / ${macroTargets.carbs} g`} /><Summary label="Grasas" value={`${dailyTotals.fat.toFixed(1)} / ${macroTargets.fat} g`} /></div>
    {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
    <div className="space-y-5">{meals.map((meal) => <MealCard key={meal.id} meal={meal} fullCatalog={catalog} onChange={(patch) => patchMeal(meal.id, patch)} onSave={() => save(meal)} onDelete={() => remove(meal.id)} />)}</div>
    <p className="text-xs text-slate-500">Los planes son aproximaciones matemáticas con alimentos comunes. Los valores proceden de USDA e ICBF; en suplementos y productos de marca debes revisar la etiqueta.</p>
  </section>;
}

function MealCard({ meal, fullCatalog, onChange, onSave, onDelete }: { meal: EditableMeal; fullCatalog: FoodCatalogItem[]; onChange: (patch: Partial<EditableMeal>) => void; onSave: () => void; onDelete: () => void }) {
  const totals = calculateTotals(meal, fullCatalog);
  const addFood = (foodId: string) => { const food = fullCatalog.find((item) => item.id === foodId); if (!food) return; onChange({ foods: [...meal.foods, { foodId, amount: food.entryMode === 'units' ? 1 : 100 }] }); };
  return <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200"><div className="flex flex-wrap items-center justify-between gap-3"><input aria-label="Nombre de la comida" value={meal.name} onChange={(event) => onChange({ name: event.target.value })} className="min-w-0 flex-1 border-b border-transparent text-xl font-bold text-slate-900 outline-none focus:border-emerald-500" /><div className="text-right"><strong className="text-lg text-slate-900">{totals.calories} kcal</strong><p className="text-xs text-slate-500">Proteína {totals.protein.toFixed(1)} g · Carbos {totals.carbs.toFixed(1)} g · Grasas {totals.fat.toFixed(1)} g</p></div></div>
    {meal.foods.length === 0 && <p className="mt-4 rounded-xl border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">Esta comida está vacía. Selecciona un alimento abajo para comenzar.</p>}
    <div className="mt-4 space-y-3">{meal.foods.map((entry, index) => { const food = fullCatalog.find((item) => item.id === entry.foodId)!; const itemTotals = calculateFood(food, entry.amount); return <div key={`${entry.foodId}-${index}`} className="rounded-xl bg-slate-50 p-4"><div className="grid gap-3 md:grid-cols-[1fr_150px_auto] md:items-center"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-2xl ring-1 ring-slate-200">{food.icon || '🍽️'}</span><div><p className="font-semibold text-slate-800">{food.name}</p><p className="text-xs text-slate-500">{food.category} · {food.preparation} · equivalente a {itemTotals.grams} g</p></div></div><label className="flex items-center gap-2"><input aria-label={`Cantidad de ${food.name}`} type="number" min="0.1" step={food.entryMode === 'units' ? '0.5' : '1'} value={entry.amount} onChange={(event) => onChange({ foods: meal.foods.map((item, itemIndex) => itemIndex === index ? { ...item, amount: Number(event.target.value) } : item) })} className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 font-bold text-slate-950 shadow-inner outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"/><span className="min-w-12 text-sm font-semibold text-slate-700">{food.unitLabel}{food.entryMode === 'units' && entry.amount !== 1 ? 's' : ''}</span></label><button aria-label={`Quitar ${food.name}`} onClick={() => onChange({ foods: meal.foods.filter((_, itemIndex) => itemIndex !== index) })} className="rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-100">Quitar</button></div><div className="mt-3 grid grid-cols-4 gap-2 text-center"><FoodMacro label="Calorías" value={`${itemTotals.calories} kcal`} /><FoodMacro label="Proteína" value={`${itemTotals.protein.toFixed(1)} g`} /><FoodMacro label="Carbos" value={`${itemTotals.carbs.toFixed(1)} g`} /><FoodMacro label="Grasas" value={`${itemTotals.fat.toFixed(1)} g`} /></div></div>; })}</div>
    <div className="mt-4"><FoodPicker catalog={fullCatalog} onSelect={addFood} /></div>
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end"><button onClick={onSave} className="rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">Guardar cambios</button><button onClick={onDelete} className="rounded-xl px-4 py-3 font-semibold text-rose-600 hover:bg-rose-50">Eliminar comida</button></div>
  </article>;
}

function FoodPicker({ catalog, onSelect }: { catalog: FoodCatalogItem[]; onSelect: (foodId: string) => void }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick);
  }, []);
  const normalized = normalizeSearch(query);
  const matches = normalized
    ? catalog.filter((food) => normalizeSearch(`${food.name} ${food.category} ${food.preparation}`).includes(normalized))
    : catalog;
  const select = (food: FoodCatalogItem) => { onSelect(food.id); setQuery(''); setOpen(false); };
  return <div ref={pickerRef} className="relative"><label className="mb-2 block text-sm font-semibold text-slate-700">Agregar alimento</label><div className="relative"><span className="pointer-events-none absolute left-4 top-3 text-xl">🔎</span><input value={query} onFocus={() => setOpen(true)} onKeyDown={(event) => { if (event.key === 'Escape') { setOpen(false); event.currentTarget.blur(); } }} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} placeholder="Busca huevo, pollo, arroz…" className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-12 pr-4 text-slate-900 outline-none focus:border-emerald-500" /></div>
    {open && <div className="absolute z-20 mt-2 max-h-96 w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">{matches.length === 0 ? <p className="p-4 text-center text-sm text-slate-500">No encontramos ese alimento.</p> : matches.map((food) => <button type="button" key={food.id} onClick={() => select(food)} className="flex w-full gap-3 rounded-xl p-3 text-left hover:bg-emerald-50"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-2xl">{food.icon || '🍽️'}</span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center justify-between gap-2"><strong className="text-slate-900">{food.name}</strong><span className="text-xs font-semibold text-emerald-700">{food.calories} kcal / 100 g</span></span><span className="mt-0.5 block text-xs text-slate-500">{food.category} · {food.preparation}{food.entryMode === 'units' ? ` · 1 ${food.unitLabel} ≈ ${food.unitWeightGrams} g` : ''}</span><span className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-600"><span><b>P</b> {food.protein} g</span><span><b>C</b> {food.carbs} g</span><span><b>G</b> {food.fat} g</span></span></span></button>)}</div>}
  </div>;
}

function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function addBalancingFoods(meals: EditableMeal[], catalog: FoodCatalogItem[], targets: NutritionTargets) {
  const result = cloneMeals(meals);
  if (!result.length) return result;
  const totals = result.reduce((sum, meal) => addTotals(sum, calculateTotals(meal, catalog)), emptyTotals());
  const addIfMissing = (mealIndex: number, foodId: string, amount: number) => {
    if (!result.some((meal) => meal.foods.some((entry) => entry.foodId === foodId))) result[Math.min(mealIndex, result.length - 1)].foods.push({ foodId, amount });
  };
  if (totals.protein < targets.protein * 0.85) addIfMissing(result.length - 1, 'protein-powder-unsweetened', 1);
  if (totals.carbs < targets.carbs * 0.85) addIfMissing(1, 'rice-white-cooked', 100);
  if (totals.fat < targets.fat * 0.8) addIfMissing(1, 'avocado', 50);
  return result;
}

function optimizeMeals(source: EditableMeal[], catalog: FoodCatalogItem[], targets: NutritionTargets) {
  const meals = cloneMeals(source);
  const current = meals.reduce((sum, meal) => addTotals(sum, calculateTotals(meal, catalog)), emptyTotals());
  if (current.calories > 0) {
    const scale = Math.min(2.5, Math.max(0.35, targets.calories / current.calories));
    meals.forEach((meal) => meal.foods.forEach((entry) => {
      const food = catalog.find((item) => item.id === entry.foodId);
      if (!food) return;
      entry.amount = clampAmount(entry.amount * scale, food);
    }));
  }
  for (let iteration = 0; iteration < 350; iteration += 1) {
    let bestScore = planScore(meals, catalog, targets);
    let bestChange: { mealIndex: number; foodIndex: number; amount: number } | null = null;
    meals.forEach((meal, mealIndex) => meal.foods.forEach((entry, foodIndex) => {
      const food = catalog.find((item) => item.id === entry.foodId);
      if (!food) return;
      const step = food.entryMode === 'units' ? 0.25 : 5;
      for (const direction of [-1, 1]) {
        const candidate = clampAmount(entry.amount + step * direction, food);
        if (candidate === entry.amount) continue;
        const previous = entry.amount;
        entry.amount = candidate;
        const score = planScore(meals, catalog, targets);
        entry.amount = previous;
        if (score < bestScore - 0.000001) { bestScore = score; bestChange = { mealIndex, foodIndex, amount: candidate }; }
      }
    }));
    const change = bestChange as { mealIndex: number; foodIndex: number; amount: number } | null;
    if (!change) break;
    meals[change.mealIndex].foods[change.foodIndex].amount = change.amount;
  }
  return meals;
}

function planScore(meals: EditableMeal[], catalog: FoodCatalogItem[], targets: NutritionTargets) {
  const totals = meals.reduce((sum, meal) => addTotals(sum, calculateTotals(meal, catalog)), emptyTotals());
  const error = (actual: number, target: number) => target ? ((actual - target) / target) ** 2 : 0;
  return error(totals.calories, targets.calories) * 0.7 + error(totals.protein, targets.protein) * 1.2 + error(totals.carbs, targets.carbs) + error(totals.fat, targets.fat);
}

function clampAmount(amount: number, food: FoodCatalogItem) {
  if (food.entryMode === 'units') return Math.round(Math.min(10, Math.max(0.25, amount)) * 4) / 4;
  return Math.round(Math.min(600, Math.max(5, amount)));
}

function cloneMeals(meals: EditableMeal[]): EditableMeal[] {
  return meals.map((meal) => ({ ...meal, foods: meal.foods.map((food) => ({ ...food })) }));
}

function calculateFood(food: FoodCatalogItem, amount: number) { const grams = food.entryMode === 'units' ? amount * (food.unitWeightGrams ?? 0) : amount; const ratio = grams / 100; return { grams: Math.round(grams * 10) / 10, calories: Math.round(food.calories * ratio), protein: food.protein * ratio, carbs: food.carbs * ratio, fat: food.fat * ratio }; }
function calculateTotals(meal: EditableMeal, catalog: FoodCatalogItem[]) { return meal.foods.reduce((sum, entry) => { const food = catalog.find((item) => item.id === entry.foodId); return food ? addTotals(sum, calculateFood(food, entry.amount)) : sum; }, emptyTotals()); }
function emptyTotals(): MacroTotals { return { calories: 0, protein: 0, carbs: 0, fat: 0 }; }
function addTotals(a: MacroTotals, b: MacroTotals): MacroTotals { return { calories: a.calories + b.calories, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat }; }
function toEditable(meal: NutritionMeal): EditableMeal { return { id: meal.id, name: meal.name, foods: meal.foods.map(({ foodId, amount }) => ({ foodId, amount })) }; }
function Summary({ label, value, warn = false }: { label: string; value: string; warn?: boolean }) { return <div className={`rounded-xl p-4 ${warn ? 'bg-rose-50 text-rose-800' : 'bg-white text-slate-800 shadow-sm ring-1 ring-slate-200'}`}><p className="text-xs font-semibold uppercase tracking-wide opacity-60">{label}</p><p className="mt-1 text-xl font-bold">{value}</p></div>; }
function FoodMacro({ label, value }: { label: string; value: string }) { return <div className="rounded-lg bg-white px-2 py-2 ring-1 ring-slate-200"><p className="text-[10px] font-semibold uppercase text-slate-400">{label}</p><p className="text-sm font-bold text-slate-700">{value}</p></div>; }
