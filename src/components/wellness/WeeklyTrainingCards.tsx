import { useEffect, useMemo, useState } from "react";
import type {
  AchievementSummary,
  CardioHitLevel,
  ExerciseItem,
  TrainingPlan,
  WorkoutBlockStatus,
  WorkoutSession,
} from "../../modules/wellness/types";
import {
  finishWorkoutSession,
  getAchievementSummary,
  resetWorkoutSession,
  startWorkoutSession,
  updateWorkoutBlock,
} from "../../modules/wellness/wellnessService";
import TrainingBlock from "./TrainingBlock";
import WarmupCard from "./WarmupCard";
import ExercisePicker from "./ExercisePicker";
import ActiveBlockStage from "./ActiveBlockStage";
import { PremiumIcon } from "../ui";

export default function WeeklyTrainingCards({
  plan,
  onChangeCardio,
  busy = false,
  message = "",
  onSaveMax,
  catalog = [],
  onReplaceExercise,
  onChangeLoadMode,
  onChangeCardioSettings,
}: {
  plan: TrainingPlan;
  onChangeCardio?: (machine: TrainingPlan["cardioMachine"]) => void;
  busy?: boolean;
  message?: string;
  onSaveMax?: (exerciseId: string, maxWeightKg: number) => Promise<void>;
  catalog?: ExerciseItem[];
  onReplaceExercise?: (
    exerciseKey: string,
    replacementExerciseId: string,
  ) => Promise<void>;
  onChangeLoadMode?: (
    exerciseKey: string,
    mode: NonNullable<ExerciseItem["loadMode"]>,
  ) => Promise<void>;
  onChangeCardioSettings?: (settings: {
    machine?: "treadmill" | "bike" | "elliptical" | "stairs";
    mode?: "standard" | "hiit";
    intensity?: "low" | "moderate" | "high";
    hitLevel?: CardioHitLevel;
    hitDuration?: 10 | 15 | 25;
  }) => Promise<void>;
}) {
  const sessions = plan.sessions;
  const [selectedDay, setSelectedDay] = useState(0);
  const [workout, setWorkout] = useState<WorkoutSession | null>(null);
  const [workoutError, setWorkoutError] = useState("");
  const [workoutNotice, setWorkoutNotice] = useState("");
  const [achievementSummary, setAchievementSummary] =
    useState<AchievementSummary | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeBlockKey, setActiveBlockKey] = useState<string | null>(null);
  const [replacementTarget, setReplacementTarget] =
    useState<ExerciseItem | null>(null);
  const [replacementQuery, setReplacementQuery] = useState("");
  const dayIndex = Math.min(selectedDay, sessions.length - 1);
  const session = sessions[dayIndex];
  const workoutBlockKeys = useMemo(() => {
    if (!session) return [];
    return [
      ...(session.warmup ? ["warmup"] : []),
      ...(session.blocks ?? []).map((block) => `strength:${block.index}`),
      ...((session.cardio?.minutes ?? session.cardioMinutes ?? 0) > 0
        ? ["cardio"]
        : []),
    ];
  }, [session]);
  const workoutBlockSignature = workoutBlockKeys.join("|");

  useEffect(() => {
    if (!session || !workoutBlockSignature) return;
    let active = true;
    setWorkout(null);
    setWorkoutError("");
    setWorkoutNotice("");
    startWorkoutSession(
      session.day,
      localDate(),
      workoutBlockSignature.split("|"),
    )
      .then((result) => {
        if (active) setWorkout(result);
      })
      .catch((error) => {
        if (active)
          setWorkoutError(
            error instanceof Error
              ? error.message
              : "No fue posible cargar el progreso del día",
          );
      });
    return () => {
      active = false;
    };
  }, [session, workoutBlockSignature]);

  useEffect(() => {
    setActiveBlockKey(null);
  }, [dayIndex]);

  useEffect(() => {
    if (workout?.status !== "completed") {
      setAchievementSummary(null);
      return;
    }
    let active = true;
    getAchievementSummary()
      .then((summary) => {
        if (active) setAchievementSummary(summary);
      })
      .catch(() => {
        if (active) setAchievementSummary(null);
      });
    return () => {
      active = false;
    };
  }, [workout?.id, workout?.status, workout?.progressPercentage]);

  if (!session) return null;

  const byId = new Map(
    session.exercises.map((exercise) => [exercise.id, exercise]),
  );
  const byKey = new Map(
    session.exercises.flatMap((exercise) =>
      exercise.key ? [[exercise.key, exercise] as const] : [],
    ),
  );
  const blocks = (session.blocks ?? [])
    .map((block) => ({
      block,
      exercises: (block.exerciseKeys?.length
        ? block.exerciseKeys.map((key) => byKey.get(key))
        : (block.exerciseIds ?? []).map((id) => byId.get(id))
      ).filter((exercise): exercise is ExerciseItem => Boolean(exercise)),
    }))
    .filter(
      ({ exercises }) =>
        exercises.length > 0 &&
        exercises.some((exercise) => exercise.bodyPart !== "cardio"),
    );

  const statusFor = (key: string): WorkoutBlockStatus =>
    workout?.blocks.find((block) => block.key === key)?.status ?? "pending";
  const ensureWorkout = async () => {
    if (workout) return workout;
    const created = await startWorkoutSession(
      session.day,
      localDate(),
      workoutBlockSignature.split("|"),
    );
    setWorkout(created);
    return created;
  };
  const changeBlockStatus = async (key: string, status: WorkoutBlockStatus) => {
    setWorkoutError("");
    setWorkoutNotice("");
    try {
      const currentWorkout = await ensureWorkout();
      const updated = await updateWorkoutBlock(currentWorkout.id, key, status);
      setWorkout(updated);
      if (status !== "pending") {
        const currentIndex = workoutBlockKeys.indexOf(key);
        const nextKey = workoutBlockKeys
          .slice(currentIndex + 1)
          .find(
            (candidate) =>
              updated.blocks.find((block) => block.key === candidate)
                ?.status === "pending",
          );
        if (nextKey) {
          window.setTimeout(() => {
            document
              .querySelector<HTMLElement>(`[data-workout-key="${nextKey}"]`)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }, 120);
        }
      }
    } catch (error) {
      setWorkoutError(
        error instanceof Error
          ? error.message
          : "No fue posible actualizar el bloque",
      );
      throw error;
    }
  };
  const finishDay = async () => {
    if (!workout || workout.status === "completed") return;
    setFinishing(true);
    setWorkoutError("");
    setWorkoutNotice("");
    try {
      setWorkout(await finishWorkoutSession(workout.id));
    } catch (error) {
      setWorkoutError(
        error instanceof Error
          ? error.message
          : "No fue posible terminar el entrenamiento",
      );
    } finally {
      setFinishing(false);
    }
  };
  const resetDay = async () => {
    if (!workout) return;
    setResetting(true);
    setWorkoutError("");
    setWorkoutNotice("");
    try {
      const resetWorkout = await resetWorkoutSession(workout.id);
      setWorkout(resetWorkout);
      setActiveBlockKey(null);
      setReplacementTarget(null);
      setReplacementQuery("");
      setWorkoutNotice("Día reiniciado correctamente. Todos los bloques están pendientes.");
    } catch (error) {
      setWorkoutError(
        error instanceof Error
          ? error.message
          : "No fue posible reiniciar el día",
      );
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <nav
        aria-label="Días de entrenamiento"
        className="grid grid-cols-4 gap-2 rounded-2xl bg-slate-100 p-2 sm:grid-cols-7"
      >
        {sessions.map((item, index) => (
          <button
            key={item.day}
            type="button"
            aria-pressed={dayIndex === index}
            onClick={() => setSelectedDay(index)}
            className={`rounded-xl px-3 py-2.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-blue-700 ${dayIndex === index ? "bg-slate-900 text-white" : "bg-white text-slate-700 hover:bg-blue-50"}`}
          >
            Día {item.day}
          </button>
        ))}
      </nav>

      <section aria-labelledby="weekly-training-title" className="space-y-5">
        <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-blue-700">
              Día {session.day} de {sessions.length}
            </p>
            <div className="mt-1 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <h2
                id="weekly-training-title"
                className="text-2xl font-bold tracking-tight text-slate-950"
              >
                {session.title}
              </h2>
              <span className="max-w-full rounded-xl bg-violet-100 px-3 py-1.5 text-sm font-black leading-snug text-violet-900 sm:rounded-full">
                Total del día · ≈ {session.estimatedCalories.min}–
                {session.estimatedCalories.max} kcal
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {session.durationMinutes} min · {session.intensity} ·
              calentamiento + fuerza + cardio
            </p>
          </div>
          <a
            href="/nutrition"
            className="text-sm font-semibold text-blue-800 hover:underline"
          >
            Ajustar actividad
          </a>
        </header>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-950">
                Progreso del día
              </p>
              <p className="text-xs text-slate-500">
                {workout
                  ? `${workout.doneBlocks} de ${workout.totalBlocks} bloques terminados${workout.canceledBlocks ? ` · ${workout.canceledBlocks} cancelados` : ""}`
                  : "Cargando estado…"}
              </p>
              <p className="mt-1 text-xs font-medium text-blue-700">
                {workout?.status === "completed"
                  ? "Día guardado y finalizado."
                  : "Borrador en curso: se guarda como finalizado al llegar al 100% o al terminarlo manualmente."}
              </p>
            </div>
            <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-start">
              <button
                type="button"
                disabled={!workout || resetting || finishing}
                onClick={() => void resetDay()}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {resetting ? "Reiniciando…" : <span className="inline-flex items-center gap-1.5"><PremiumIcon name="refresh" /> Reiniciar día</span>}
              </button>
              <span className="text-lg font-black tabular-nums text-emerald-700">
                {workout?.progressPercentage ?? 0}%
              </span>
            </div>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${workout?.progressPercentage ?? 0}%` }}
            />
          </div>
          {workout?.status === "completed" && (
            <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-3 text-emerald-800">
              <p className="inline-flex items-center gap-2 text-sm font-bold"><PremiumIcon name="check" /> Entrenamiento guardado como terminado.</p>
              {achievementSummary && (
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-emerald-300/30 pt-3 text-center">
                  <WorkoutAchievement icon="calendar" label="Días" value={achievementSummary.daysTrained} />
                  <WorkoutAchievement icon="flame" label="Racha" value={achievementSummary.currentStreak} />
                  <WorkoutAchievement icon="trophy" label="Récord" value={achievementSummary.bestStreak} />
                </div>
              )}
            </div>
          )}
        </div>

        {session.recovery && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Día de recuperación activa: mantén un ritmo suave y prioriza
            movilidad.
          </p>
        )}

        {session.warmup &&
          (!activeBlockKey || activeBlockKey === "warmup") && (
            <ActiveBlockStage
              active={activeBlockKey === "warmup"}
              key="warmup"
            >
              <div data-workout-key="warmup">
                <WarmupCard
                  warmup={session.warmup}
                  options={plan.cardioOptions ?? []}
                  cardioPresentation={plan.presentation.cardio}
                  disabled={
                    busy ||
                    (!onChangeCardio && !onChangeCardioSettings) ||
                    workout?.status === "completed"
                  }
                  status={statusFor("warmup")}
                  onSelect={(machine) =>
                    onChangeCardioSettings
                      ? onChangeCardioSettings({
                          machine: machine as
                            | "treadmill"
                            | "bike"
                            | "elliptical"
                            | "stairs",
                        })
                      : Promise.resolve(
                          onChangeCardio?.(
                            machine as TrainingPlan["cardioMachine"],
                          ),
                        )
                  }
                  onStatusChange={(status) =>
                    changeBlockStatus("warmup", status)
                  }
                  onFocusChange={setActiveBlockKey}
                />
              </div>
            </ActiveBlockStage>
          )}

        {blocks
          .filter(
            ({ block }) =>
              !activeBlockKey || activeBlockKey === `strength:${block.index}`,
          )
          .map(({ block, exercises }) => (
            <ActiveBlockStage
              key={`${session.day}-${block.index}`}
              active={activeBlockKey === `strength:${block.index}`}
            >
              <div data-workout-key={`strength:${block.index}`}>
                <TrainingBlock
                  block={block}
                  exercises={exercises}
                  presentation={plan.presentation}
                  busy={busy}
                  status={statusFor(`strength:${block.index}`)}
                  onSaveMax={onSaveMax}
                  onChangeLoadMode={onChangeLoadMode}
                  onRequestReplace={setReplacementTarget}
                  onStatusChange={(status) =>
                    changeBlockStatus(`strength:${block.index}`, status)
                  }
                  onFocusChange={setActiveBlockKey}
                />
              </div>
            </ActiveBlockStage>
          ))}

        {session.cardio?.estimatedCalories &&
          (!activeBlockKey || activeBlockKey === "cardio") && (
            <ActiveBlockStage
              active={activeBlockKey === "cardio"}
              key="cardio"
            >
              <div data-workout-key="cardio">
                <WarmupCard
                  mode="cardio"
                  warmup={{
                    machine: session.cardio.machine,
                    minutes: session.cardio.minutes,
                    pace: session.cardio.pace,
                    estimatedCalories: session.cardio.estimatedCalories,
                    mode: session.cardio.mode,
                    intensity: session.cardio.intensity,
                    hitLevel: session.cardio.hitLevel,
                    hitDuration: session.cardio.hitDuration,
                    intervals: session.cardio.intervals,
                  }}
                  options={plan.cardioOptions ?? []}
                  cardioPresentation={plan.presentation.cardio}
                  disabled={
                    busy ||
                    (!onChangeCardio && !onChangeCardioSettings) ||
                    workout?.status === "completed"
                  }
                  status={statusFor("cardio")}
                  onSelect={(machine) =>
                    onChangeCardioSettings
                      ? onChangeCardioSettings({
                          machine: machine as
                            | "treadmill"
                            | "bike"
                            | "elliptical"
                            | "stairs",
                        })
                      : Promise.resolve(
                          onChangeCardio?.(
                            machine as TrainingPlan["cardioMachine"],
                          ),
                        )
                  }
                  onCardioSettings={onChangeCardioSettings}
                  onStatusChange={(status) =>
                    changeBlockStatus("cardio", status)
                  }
                  onFocusChange={setActiveBlockKey}
                />
              </div>
            </ActiveBlockStage>
          )}

        {!activeBlockKey && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-950 p-5 text-white">
            <div>
              <p className="font-bold">Finalizar entrenamiento del día</p>
              <p className="mt-1 text-xs text-slate-300">
                Los bloques pendientes se guardarán como cancelados; los
                terminados conservarán su estado.
              </p>
            </div>
            <button
              type="button"
              disabled={
                !workout || finishing || workout.status === "completed"
              }
              onClick={() => void finishDay()}
              className="rounded-xl bg-white px-5 py-3 text-sm font-black text-slate-950 disabled:opacity-50"
            >
              {workout?.status === "completed"
                ? "Entrenamiento terminado"
                : finishing
                  ? "Guardando…"
                  : "Terminar entrenamiento"}
            </button>
          </div>
        )}

        {(message || workoutError || workoutNotice) && (
          <p
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${workoutError ? "bg-rose-50 text-rose-800" : workoutNotice ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
          >
            {workoutError || workoutNotice || message}
          </p>
        )}
      </section>
      {replacementTarget && onReplaceExercise && (
        <ExercisePicker
          exercises={catalog.filter(
            (exercise) =>
              exercise.id !== replacementTarget.id &&
              exercise.bodyPart === replacementTarget.bodyPart &&
              exercise.target === replacementTarget.target &&
              Boolean(exercise.gifUrl) &&
              `${exercise.name} ${exercise.equipment}`
                .toLowerCase()
                .includes(replacementQuery.toLowerCase().trim()),
          )}
          query={replacementQuery}
          setQuery={setReplacementQuery}
          onChoose={(exercise) => {
            if (!replacementTarget.key) return;
            void onReplaceExercise(replacementTarget.key, exercise.id)
              .then(() => {
                setReplacementTarget(null);
                setReplacementQuery("");
              })
              .catch((error) =>
                setWorkoutError(
                  error instanceof Error
                    ? error.message
                    : "No fue posible cambiar el ejercicio",
                ),
              );
          }}
          onClose={() => {
            setReplacementTarget(null);
            setReplacementQuery("");
          }}
        />
      )}
    </div>
  );
}

function localDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function WorkoutAchievement({ icon, label, value }: { icon: 'calendar' | 'flame' | 'trophy'; label: string; value: number }) {
  return <div className="min-w-0 rounded-lg bg-white/50 px-2 py-2"><span className="mx-auto flex w-fit items-center gap-1 text-xs font-bold"><PremiumIcon name={icon} className="size-3.5" /> {label}</span><p className="mt-0.5 text-xl font-black tabular-nums">{value}</p></div>;
}
