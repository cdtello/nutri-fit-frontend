"use client";

import { useEffect, useRef, useState } from "react";
import ExerciseDemoCard from "./ExerciseDemoCard";
import { equipmentLabel } from "../../modules/wellness/labels";
import type {
  ExerciseItem,
  TrainingPlan,
  WorkoutBlockStatus,
} from "../../modules/wellness/types";
import MaxWeightControl from "./MaxWeightControl";
import LoadModeControl from "./LoadModeControl";
import { PremiumButton, PremiumIcon } from "../ui";

type PlanBlock = NonNullable<
  TrainingPlan["sessions"][number]["blocks"]
>[number];
type Phase = "idle" | "exercise" | "countdown" | "complete";
type Target = { round: number; exerciseIndex: number };

export default function TrainingBlock({
  block,
  exercises,
  presentation,
  busy = false,
  status = "pending",
  onSaveMax,
  onChangeLoadMode,
  onRequestReplace,
  onStatusChange,
  onFocusChange,
}: {
  block: PlanBlock;
  exercises: ExerciseItem[];
  presentation: TrainingPlan["presentation"];
  busy?: boolean;
  status?: WorkoutBlockStatus;
  onSaveMax?: (exerciseId: string, maxWeightKg: number) => Promise<void>;
  onChangeLoadMode?: (
    exerciseKey: string,
    mode: NonNullable<ExerciseItem["loadMode"]>,
  ) => Promise<void>;
  onRequestReplace?: (exercise: ExerciseItem) => void;
  onStatusChange?: (status: WorkoutBlockStatus) => Promise<void>;
  onFocusChange?: (blockKey: string | null) => void;
}) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(1);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [nextTarget, setNextTarget] = useState<Target | null>(null);
  const activityPanelRef = useRef<HTMLDivElement | null>(null);
  const activeCardRef = useRef<HTMLDivElement | null>(null);
  const mobileStageRef = useRef<HTMLDivElement | null>(null);
  const previousPhaseRef = useRef<Phase>("idle");

  const rounds = Math.max(1, block.rounds ?? 1);
  const combined = exercises.length > 1;
  const activeExercise = exercises[exerciseIndex];
  const targetExercise = nextTarget
    ? exercises[nextTarget.exerciseIndex]
    : undefined;
  const order = exercises
    .map((_, index) => String.fromCharCode(65 + index))
    .join(" → ");
  const title = combined
    ? `${presentation.blockLabels[block.type] || "Serie"} ${order}`
    : exercises[0]?.name;
  const note =
    (!block.loadLabel && block.note) ||
    (combined
      ? exercises
          .map((exercise) => equipmentLabel(exercise.equipment))
          .join(" + ")
      : equipmentLabel(exercises[0]?.equipment ?? ""));
  const restSeconds = block.restSeconds ?? presentation.defaults.restSeconds;
  const rest = block.restLabel ?? `${restSeconds} s`;
  const caloriesPerRound = block.estimatedCaloriesPerRound;
  const totalSteps = rounds * exercises.length;
  const completedSteps =
    phase === "complete"
      ? totalSteps
      : phase === "countdown" && nextTarget
        ? (nextTarget.round - 1) * exercises.length + nextTarget.exerciseIndex
        : phase === "exercise"
          ? (round - 1) * exercises.length + exerciseIndex
          : 0;
  const progress = totalSteps
    ? Math.round((completedSteps / totalSteps) * 100)
    : 0;
  const mobileFocusMode = phase === "exercise" || phase === "countdown";
  const focusKey = `strength:${block.index}`;

  useEffect(() => {
    if (phase !== "countdown" || !nextTarget) return;
    if (remainingSeconds <= 0) {
      setRound(nextTarget.round);
      setExerciseIndex(nextTarget.exerciseIndex);
      setNextTarget(null);
      setPhase("exercise");
      return;
    }
    const timer = window.setTimeout(
      () => setRemainingSeconds((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [phase, remainingSeconds, nextTarget]);

  useEffect(() => {
    if (status === "done") setPhase("complete");
    if (status === "canceled") setPhase("idle");
    if (status === "pending" && phase === "complete") {
      setRound(1);
      setExerciseIndex(0);
      setRemainingSeconds(0);
      setNextTarget(null);
      setPhase("idle");
    }
  }, [status, phase]);

  useEffect(() => {
    const previousPhase = previousPhaseRef.current;
    previousPhaseRef.current = phase;
    if (phase !== "exercise" && phase !== "countdown") return;
    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    if (isMobile && !(phase === "exercise" && previousPhase === "idle")) {
      return;
    }
    const timeout = window.setTimeout(() => {
      const target = isMobile
        ? mobileStageRef.current
        : phase === "exercise"
          ? activeCardRef.current
          : activityPanelRef.current;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    return () => window.clearTimeout(timeout);
  }, [phase, exerciseIndex, round]);

  useEffect(() => {
    if (!mobileFocusMode || !window.matchMedia("(max-width: 639px)").matches) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileFocusMode]);

  useEffect(() => {
    const leavePreviousBlock = (event: Event) => {
      if ((event as CustomEvent<string>).detail === focusKey) return;
      if (phase !== "exercise" && phase !== "countdown") return;
      setRound(1);
      setExerciseIndex(0);
      setRemainingSeconds(0);
      setNextTarget(null);
      setPhase("idle");
    };
    window.addEventListener("nutrifit:block-focus", leavePreviousBlock);
    return () =>
      window.removeEventListener("nutrifit:block-focus", leavePreviousBlock);
  }, [focusKey, phase]);

  if (exercises.length === 0) return null;

  function start() {
    window.dispatchEvent(
      new CustomEvent("nutrifit:block-focus", { detail: focusKey }),
    );
    setRound(1);
    setExerciseIndex(0);
    setRemainingSeconds(0);
    setNextTarget(null);
    setPhase("exercise");
    onFocusChange?.(focusKey);
  }

  function beginCountdown(target: Target) {
    const seconds = Math.max(0, restSeconds);
    if (seconds === 0) {
      setRound(target.round);
      setExerciseIndex(target.exerciseIndex);
      setPhase("exercise");
      return;
    }
    setNextTarget(target);
    setRemainingSeconds(seconds);
    setPhase("countdown");
  }

  async function finishExercise() {
    if (exerciseIndex < exercises.length - 1) {
      beginCountdown({ round, exerciseIndex: exerciseIndex + 1 });
      return;
    }
    if (round < rounds) {
      beginCountdown({ round: round + 1, exerciseIndex: 0 });
      return;
    }
    setPhase("complete");
    try {
      await onStatusChange?.("done");
      onFocusChange?.(null);
    } catch (error) {
      setPhase("exercise");
      console.error(error);
    }
  }

  async function cancelBlock() {
    try {
      await onStatusChange?.("canceled");
      setPhase("idle");
      onFocusChange?.(null);
    } catch (error) {
      console.error(error);
    }
  }

  const articleTone =
    status === "done"
      ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200"
      : status === "canceled"
        ? "border-slate-300 bg-slate-100 opacity-80"
        : phase === "exercise"
          ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-200"
          : phase === "countdown"
            ? "border-amber-400 bg-amber-50/40 ring-2 ring-amber-200"
            : phase === "complete"
              ? "border-emerald-300 bg-emerald-50"
              : "border-amber-300 bg-amber-50/50";

  return (
    <article
      className={`rounded-2xl border shadow-sm transition-colors ${mobileFocusMode ? `max-sm:min-h-[100dvh] max-sm:rounded-none max-sm:border-0 max-sm:ring-0 ${phase === "countdown" ? "max-sm:bg-amber-50" : "max-sm:bg-emerald-50"}` : ""} ${phase === "exercise" ? "pb-24 sm:pb-0" : ""} ${articleTone}`}
    >
      <header
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5 ${status === "done" ? "border-emerald-200 bg-emerald-100" : status === "canceled" ? "border-slate-300 bg-slate-200" : phase === "exercise" ? "border-emerald-200 bg-emerald-100" : "border-amber-200 bg-amber-100"}`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-950">{title}</h3>
            {block.estimatedCalories ? (
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-900">
                Bloque completo · ≈ {block.estimatedCalories.min}–
                {block.estimatedCalories.max} kcal
              </span>
            ) : null}
            {block.loadLabel ? (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-950">
                {block.loadLabel}
              </span>
            ) : null}
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${status === "done" ? "bg-emerald-600 text-white" : status === "canceled" ? "bg-slate-500 text-white" : "bg-amber-500 text-slate-950"}`}
            >
              {status === "done"
                ? "Terminado"
                : status === "canceled"
                  ? "Cancelado"
                  : "Pendiente"}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{note}</p>
          {caloriesPerRound ? (
            <p className="mt-1 text-xs font-medium text-violet-800">
              Incluye {rounds}{" "}
              {combined
                ? "vueltas de todos los ejercicios"
                : rounds === 1
                  ? "serie"
                  : "series"}{" "}
              · ≈ {caloriesPerRound.min}–{caloriesPerRound.max} kcal por{" "}
              {combined ? "vuelta" : "serie"}
            </p>
          ) : null}
        </div>
        <div className="grid w-full grid-cols-2 gap-2 text-xs font-semibold sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <span className="rounded-full bg-white px-3 py-1.5 text-slate-800 ring-1 ring-slate-200">
            {rounds} {rounds === 1 ? "serie" : "series"}
          </span>
          {rest ? (
            <span className="rounded-full bg-blue-100 px-3 py-1.5 text-blue-950">
              {rest} de transición
            </span>
          ) : null}
          {status === "pending" && phase === "idle" && (
            <PremiumButton
              type="button"
              onClick={start}
              className="col-span-2 sm:col-span-1"
              icon="play"
              variant="success"
            >
              Iniciar bloque
            </PremiumButton>
          )}
          {status === "pending" && (
            <button
              type="button"
              onClick={() => void cancelBlock()}
              className="col-span-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 sm:col-span-1"
            >
              Cancelar bloque
            </button>
          )}
        </div>
      </header>

      {phase !== "idle" && (
        <div
          ref={activityPanelRef}
          className={`hidden scroll-mt-24 border-b px-5 py-4 sm:block ${phase === "countdown" ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50"}`}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            {phase === "exercise" && activeExercise ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                  Serie {round} de {rounds} · Ejercicio {exerciseIndex + 1} de{" "}
                  {exercises.length}
                </p>
                <p className="mt-1 text-lg font-black text-slate-950">
                  Ahora: {activeExercise.name}
                </p>
                {activeExercise.suggestedWeightsKg?.[round - 1] ? (
                  <p className="mt-1 text-sm font-semibold text-emerald-900">
                    Carga sugerida:{" "}
                    {activeExercise.suggestedWeightsKg[round - 1]} kg
                  </p>
                ) : null}
              </div>
            ) : phase === "countdown" ? (
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
                  Prepárate para continuar
                </p>
                <p className="mt-1 text-lg font-black text-slate-950">
                  Siguiente: {targetExercise?.name}
                </p>
              </div>
            ) : (
              <div>
                <p className="flex items-center gap-2 text-lg font-black text-emerald-900">
                  <PremiumIcon name="check" className="size-5" /> Bloque terminado
                </p>
                <p className="text-sm text-emerald-800">
                  Completaste {rounds} {rounds === 1 ? "serie" : "series"}.
                </p>
              </div>
            )}

            {phase === "exercise" && (
              <PremiumButton
                type="button"
                onClick={() => void finishExercise()}
                className="hidden sm:inline-flex"
                icon="check"
                variant="success"
              >
                Terminé{" "}
                {combined
                  ? String.fromCharCode(65 + exerciseIndex)
                  : "la serie"}
              </PremiumButton>
            )}
            {phase === "countdown" && (
              <div className="flex items-center gap-3">
                <span className="min-w-24 rounded-2xl bg-slate-950 px-5 py-3 text-center text-3xl font-black tabular-nums text-white">
                  {formatTime(remainingSeconds)}
                </span>
                <button
                  type="button"
                  onClick={() => setRemainingSeconds(0)}
                  className="rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-bold text-amber-900"
                >
                  Omitir
                </button>
              </div>
            )}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {phase !== "idle" && (
        <div
          ref={mobileStageRef}
          className={`min-h-[32rem] scroll-mt-20 sm:hidden ${phase === "countdown" ? "bg-amber-50" : "bg-emerald-50"}`}
          aria-live="polite"
        >
          {phase === "exercise" && activeExercise ? (
            <div className="flex min-h-[32rem] flex-col">
              <div className="border-b border-emerald-200 px-4 py-3">
                <p className="text-xs font-black uppercase tracking-wide text-emerald-700">
                  Serie {round} de {rounds} · Ejercicio {exerciseIndex + 1} de{" "}
                  {exercises.length}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white ring-1 ring-emerald-200">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <ExerciseDemoCard
                exercise={{
                  name: activeExercise.name,
                  reps:
                    activeExercise.repetitions ?? activeExercise.prescription,
                  gifUrl: activeExercise.gifUrl,
                  variant: activeExercise.technique,
                }}
                position={
                  combined ? String.fromCharCode(65 + exerciseIndex) : "✓"
                }
                eager
              >
                <div className="space-y-3">
                  {activeExercise.suggestedWeightsKg?.[round - 1] ? (
                    <p className="rounded-xl bg-emerald-100 px-4 py-3 text-center text-sm font-black text-emerald-950 ring-1 ring-emerald-300">
                      Carga sugerida:{" "}
                      {activeExercise.suggestedWeightsKg[round - 1]} kg
                    </p>
                  ) : activeExercise.loadInstruction ? (
                    <p className="rounded-xl bg-blue-50 px-4 py-3 text-center text-sm font-bold text-blue-950 ring-1 ring-blue-200">
                      {activeExercise.loadInstruction}
                    </p>
                  ) : null}
                  {(activeExercise.instructions?.length ?? 0) > 0 && (
                    <div className="rounded-xl bg-white px-4 py-3 text-left ring-1 ring-slate-200">
                      <p className="text-xs font-black uppercase tracking-wide text-blue-800">
                        Cómo hacerlo
                      </p>
                      <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                        {activeExercise.instructions
                          .slice(0, 3)
                          .map((instruction, index) => (
                            <li key={`${activeExercise.id}-${index}`}>
                              {index + 1}. {instruction}
                            </li>
                          ))}
                      </ol>
                    </div>
                  )}
                </div>
              </ExerciseDemoCard>
            </div>
          ) : phase === "countdown" ? (
            <div className="flex min-h-[32rem] flex-col items-center justify-center px-6 py-10 text-center">
              <span className="grid size-14 place-items-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-300" aria-hidden="true"><TimerIcon /></span>
              <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-amber-700">
                Descanso
              </p>
              <p className="mt-2 text-6xl font-black tabular-nums text-slate-950">
                {formatTime(remainingSeconds)}
              </p>
              <p className="mt-5 text-sm font-semibold text-slate-600">
                Después continúa
              </p>
              <p className="mt-1 text-xl font-black text-slate-950">
                {targetExercise?.name}
              </p>
              <p className="mt-2 text-sm font-bold text-amber-800">
                Serie {nextTarget?.round} de {rounds}
              </p>
              <button
                type="button"
                onClick={() => setRemainingSeconds(0)}
                className="mt-8 rounded-xl border border-amber-300 bg-white px-6 py-3 text-sm font-black text-amber-900 shadow-sm"
              >
                Omitir descanso
              </button>
            </div>
          ) : (
            <div className="flex min-h-[32rem] flex-col items-center justify-center px-6 text-center">
              <span className="grid size-16 place-items-center rounded-2xl border border-emerald-400/20 bg-emerald-500/10 text-emerald-300" aria-hidden="true"><CheckIcon /></span>
              <p className="mt-4 text-2xl font-black text-emerald-900">
                Bloque terminado
              </p>
              <p className="mt-2 text-sm text-emerald-800">
                Completaste {rounds} {rounds === 1 ? "serie" : "series"}.
              </p>
            </div>
          )}
        </div>
      )}

      <div
        className={`${phase === "idle" ? "grid" : "hidden sm:grid"} items-stretch divide-y divide-slate-200 sm:divide-x sm:divide-y-0 ${exercises.length === 3 ? "sm:grid-cols-3" : combined ? "sm:grid-cols-2" : ""}`}
      >
        {exercises.map((exercise, index) => {
          const isCurrent = phase === "exercise" && index === exerciseIndex;
          return (
            <div
              ref={isCurrent ? activeCardRef : undefined}
              key={`${exercise.id}-${index}`}
              className={`h-full scroll-mt-24 ${isCurrent ? "bg-emerald-100 ring-2 ring-inset ring-emerald-400" : phase === "exercise" ? "opacity-70" : ""}`}
            >
              <ExerciseDemoCard
                exercise={{
                  name: exercise.name,
                  reps: exercise.repetitions ?? exercise.prescription,
                  gifUrl: exercise.gifUrl,
                  variant: exercise.technique,
                }}
                position={
                  combined ? String.fromCharCode(65 + index) : undefined
                }
              >
                {exercise.key && exercise.loadMode && onChangeLoadMode ? (
                  <LoadModeControl
                    mode={exercise.loadMode}
                    options={presentation.loadModes}
                    disabled={busy || phase !== "idle" || status !== "pending"}
                    onChange={(mode) => onChangeLoadMode(exercise.key!, mode)}
                  />
                ) : null}
                {exercise.supportsWeight &&
                onSaveMax &&
                (exercise.loadMode === "progressive" ||
                  exercise.loadMode === "constant") ? (
                  <MaxWeightControl
                    exerciseName={exercise.name}
                    maxWeightKg={exercise.maxWeightKg}
                    suggestedWeightsKg={exercise.suggestedWeightsKg}
                    loadMode={exercise.loadMode}
                    seriesCount={rounds}
                    activeSeries={isCurrent ? round : undefined}
                    disabled={busy}
                    onSave={(value) => onSaveMax(exercise.id, value)}
                  />
                ) : exercise.loadInstruction ? (
                  <p className="mt-3 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-950 ring-1 ring-blue-200">
                    {exercise.loadInstruction}
                  </p>
                ) : null}
                {exercise.key && onRequestReplace ? (
                  <button
                    type="button"
                    disabled={busy || phase !== "idle" || status !== "pending"}
                    onClick={() => onRequestReplace(exercise)}
                    className="mt-3 w-full rounded-xl border border-blue-300 bg-white px-4 py-2.5 text-sm font-black text-blue-800 hover:bg-blue-50 disabled:opacity-50"
                  >
                    Cambiar por otro de{" "}
                    {exercise.target === "abs"
                      ? "abdomen"
                      : "la misma categoría"}
                  </button>
                ) : null}
              </ExerciseDemoCard>
            </div>
          );
        })}
      </div>
      {phase === "exercise" && activeExercise && status === "pending" && (
        <div className="sticky bottom-0 z-20 border-t border-emerald-400/25 bg-[#0b121e]/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-14px_36px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:hidden">
          <div className="mx-auto flex max-w-lg items-center gap-3">
            <p className="min-w-0 flex-1 text-xs font-black uppercase tracking-wide text-emerald-700">
              Serie {round}/{rounds} ·{" "}
              {combined
                ? String.fromCharCode(65 + exerciseIndex)
                : "Ejercicio actual"}
            </p>
            <button
              type="button"
              onClick={() => void finishExercise()}
              className="shrink-0 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white shadow-sm"
            >
              ✓ Terminé
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function TimerIcon() { return <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="13" r="8" /><path d="M9 2h6M12 5v3m0 5 3-2" strokeLinecap="round" /></svg>; }
function CheckIcon() { return <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
