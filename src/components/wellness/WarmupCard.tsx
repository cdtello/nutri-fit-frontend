"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type {
  CardioHitLevel,
  CardioInterval,
  TrainingPlan,
  WorkoutBlockStatus,
} from "../../modules/wellness/types";
import ExerciseDemoCard from "./ExerciseDemoCard";
import { PremiumButton } from "../ui";

type TimedMachineBlock = {
  machine: string;
  minutes: number;
  pace: string;
  estimatedCalories: { min: number; max: number };
  mode?: "standard" | "hiit";
  intensity?: "low" | "moderate" | "high";
  hitLevel?: CardioHitLevel;
  hitDuration?: 10 | 15 | 25;
  intervals?: CardioInterval[];
};
type CardioOption = NonNullable<TrainingPlan["cardioOptions"]>[number];
type TimerState = "idle" | "running" | "paused" | "complete";

export default function WarmupCard({
  warmup,
  options,
  cardioPresentation,
  disabled = false,
  mode = "warmup",
  status = "pending",
  onSelect,
  onCardioSettings,
  onStatusChange,
  onFocusChange,
}: {
  warmup: TimedMachineBlock;
  options: CardioOption[];
  cardioPresentation: TrainingPlan["presentation"]["cardio"];
  disabled?: boolean;
  mode?: "warmup" | "cardio";
  status?: WorkoutBlockStatus;
  onSelect: (machine: string) => void | Promise<void>;
  onCardioSettings?: (settings: {
    mode?: "standard" | "hiit";
    intensity?: "low" | "moderate" | "high";
    hitLevel?: CardioHitLevel;
    hitDuration?: 10 | 15 | 25;
  }) => Promise<void>;
  onStatusChange?: (status: WorkoutBlockStatus) => Promise<void>;
  onFocusChange?: (blockKey: string | null) => void;
}) {
  const totalSeconds = warmup.minutes * 60;
  const [remainingSeconds, setRemainingSeconds] = useState(totalSeconds);
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const selected =
    options.find((option) => option.id === warmup.machine) ?? options[0];
  const machineName = selected?.name ?? "Máquina de cardio";
  const mobileFocusMode = timerState === "running" || timerState === "paused";
  const focusKey = mode;

  useEffect(() => {
    setRemainingSeconds(totalSeconds);
    setTimerState("idle");
  }, [totalSeconds]);

  useEffect(() => {
    if (timerState !== "running") return;
    if (remainingSeconds <= 0) {
      setTimerState("complete");
      void onStatusChange?.("done")
        .then(() => onFocusChange?.(null))
        .catch(() => setTimerState("paused"));
      return;
    }
    const timer = window.setTimeout(
      () => setRemainingSeconds((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [remainingSeconds, timerState, onStatusChange, onFocusChange]);

  useEffect(() => {
    if (status === "done") setTimerState("complete");
    if (status === "canceled") setTimerState("idle");
    if (status === "pending" && timerState === "complete") {
      setRemainingSeconds(totalSeconds);
      setTimerState("idle");
    }
  }, [status, timerState, totalSeconds]);

  useEffect(() => {
    if (!mobileFocusMode || !window.matchMedia("(max-width: 639px)").matches)
      return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileFocusMode]);

  useEffect(() => {
    const leavePreviousBlock = (event: Event) => {
      if ((event as CustomEvent<string>).detail === focusKey) return;
      if (timerState !== "running" && timerState !== "paused") return;
      setRemainingSeconds(totalSeconds);
      setTimerState("idle");
    };
    window.addEventListener("nutrifit:block-focus", leavePreviousBlock);
    return () =>
      window.removeEventListener("nutrifit:block-focus", leavePreviousBlock);
  }, [focusKey, timerState, totalSeconds]);

  const elapsed = totalSeconds - remainingSeconds;
  const progress = totalSeconds
    ? Math.round((elapsed / totalSeconds) * 100)
    : 0;
  const currentInterval =
    warmup.intervals?.[
      Math.min(
        Math.floor(elapsed / 60),
        Math.max(0, (warmup.intervals?.length ?? 1) - 1),
      )
    ];

  function reset() {
    setRemainingSeconds(totalSeconds);
    setTimerState("idle");
  }

  function startTimer() {
    window.dispatchEvent(
      new CustomEvent("nutrifit:block-focus", { detail: focusKey }),
    );
    setTimerState("running");
    onFocusChange?.(focusKey);
  }

  const title = mode === "warmup" ? "Calentamiento del día" : "Cardio del día";
  const actionName = mode === "warmup" ? "calentamiento" : "cardio";
  const intensityText = intensityLabel(warmup.pace);
  const isDone = status === "done";
  const isCanceled = status === "canceled";

  return (
    <article
      className={`min-w-0 overflow-hidden rounded-2xl border shadow-sm transition-colors ${mobileFocusMode ? "max-sm:min-h-[100dvh] max-sm:rounded-none max-sm:border-0 max-sm:ring-0" : ""} ${isDone ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200" : isCanceled ? "border-slate-300 bg-slate-100 opacity-80" : timerState === "running" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200" : "border-amber-300 bg-amber-50/50"}`}
    >
      <header
        className={`flex flex-col items-stretch gap-3 border-b px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${isDone ? "border-emerald-200 bg-emerald-100" : isCanceled ? "border-slate-300 bg-slate-200" : "border-amber-200 bg-amber-100"}`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-slate-950">{title}</h3>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-900 ring-1 ring-amber-200">
              ≈ {warmup.estimatedCalories.min}–{warmup.estimatedCalories.max}{" "}
              kcal
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-black ${isDone ? "bg-emerald-600 text-white" : isCanceled ? "bg-slate-500 text-white" : "bg-amber-500 text-slate-950"}`}
            >
              {isDone ? "Terminado" : isCanceled ? "Cancelado" : "Pendiente"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-700">
            {warmup.minutes} min · ritmo {warmup.pace}
            {mode === "warmup" ? " · misma máquina del cardio final" : ""}
          </p>
        </div>
        <select
          aria-label="Máquina de calentamiento y cardio"
          value={warmup.machine}
          disabled={disabled || timerState === "running"}
          onChange={(event) =>
            void Promise.resolve(onSelect(event.target.value)).catch(
              () => undefined,
            )
          }
          className="w-full min-w-0 rounded-lg border border-amber-300 bg-white px-3 py-2.5 text-sm font-semibold text-amber-950 disabled:opacity-60 sm:w-auto sm:max-w-64"
        >
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </header>
      {mobileFocusMode && (
        <div
          className="flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center bg-gradient-to-b from-[#101722] to-[#070b14] px-5 py-8 text-center sm:hidden"
          aria-live="polite"
        >
          <div className="relative aspect-square w-full max-w-56 overflow-hidden rounded-3xl border border-white/10 bg-white p-4 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
            <Image
              src={selected?.gifUrl ?? ""}
              alt={`${title} en ${machineName}`}
              fill
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>
          <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-amber-700">
            {timerState === "paused"
              ? "Cronómetro pausado"
              : mode === "warmup"
                ? "Calentando"
                : "Cardio en curso"}
          </p>
          <h4 className="mt-2 text-xl font-black text-white">
            {machineName}
          </h4>
          <p className="mt-3 text-6xl font-black tabular-nums text-white">
            {formatTime(remainingSeconds)}
          </p>
          {mode === "cardio" && currentInterval ? (
            <div
              className={`mt-5 w-full max-w-sm rounded-2xl p-4 ${effortTone(currentInterval.color, true)}`}
            >
              <span className="text-4xl" aria-hidden="true">
                {currentInterval.face ?? "🏃"}
              </span>
              <p className="mt-1 text-xs font-black uppercase tracking-wide">
                Minuto {currentInterval.minute} · {currentInterval.label}
              </p>
              <p className="mt-1 text-2xl font-black">
                {currentInterval.target}
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm font-bold text-slate-300">
              Ritmo {warmup.pace}
            </p>
          )}
          <div className="mt-5 h-3 w-full max-w-sm overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
            <div
              className="h-full rounded-full bg-amber-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-7 flex w-full max-w-sm flex-wrap justify-center gap-2">
            {timerState === "running" ? (
              <button
                type="button"
                onClick={() => setTimerState("paused")}
                className="flex-1 rounded-xl bg-slate-900 px-5 py-3 text-sm font-black text-white"
              >
                Pausar
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setTimerState("running")}
                className="flex-1 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950"
              >
                Continuar
              </button>
            )}
            {timerState === "paused" && (
              <button
                type="button"
                onClick={() =>
                  void onStatusChange?.("done")
                    .then(() => onFocusChange?.(null))
                    .catch(() => undefined)
                }
                className="flex-1 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white"
              >
                Terminar
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                void onStatusChange?.("canceled")
                  .then(() => {
                    reset();
                    onFocusChange?.(null);
                  })
                  .catch(() => undefined)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      <div className={mobileFocusMode ? "max-sm:hidden" : ""}>
        <ExerciseDemoCard
          exercise={{
            name: `${mode === "warmup" ? "Calentamiento" : "Cardio"} en ${machineName}`,
            gifUrl: selected?.gifUrl ?? "",
            reps: `${warmup.minutes} minutos a intensidad ${intensityText}`,
          }}
          eager={mode === "warmup"}
        >
          {mode === "cardio" && onCardioSettings && (
            <div className="mt-4 grid min-w-0 gap-3 rounded-xl bg-blue-50 p-3 ring-1 ring-blue-200 sm:grid-cols-2 sm:p-4">
              <label className="text-xs font-bold text-blue-950">
                Modalidad
                <select
                  value={warmup.mode ?? "standard"}
                  disabled={disabled || timerState === "running"}
                  onChange={(event) =>
                    void onCardioSettings({
                      mode: event.target.value as "standard" | "hiit",
                    }).catch(() => undefined)
                  }
                  className="mt-1 w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 disabled:opacity-60"
                >
                  {cardioPresentation.modes.map((option) => (
                    <option key={option.value} value={option.value} disabled={Boolean(option.machine && option.machine !== warmup.machine)}>{option.label}</option>
                  ))}
                </select>
              </label>
              {warmup.mode !== "hiit" && (
                <label className="text-xs font-bold text-blue-950">
                  Intensidad
                  <select
                    value={warmup.intensity ?? "moderate"}
                    disabled={disabled || timerState === "running"}
                    onChange={(event) =>
                      void onCardioSettings({
                        intensity: event.target.value as
                          "low" | "moderate" | "high",
                      }).catch(() => undefined)
                    }
                    className="mt-1 w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 disabled:opacity-60"
                  >
                    {cardioPresentation.intensities.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </label>
              )}
              {warmup.mode === "hiit" && (
                <div className="space-y-3 sm:col-span-2">
                  <div>
                    <p className="text-xs font-bold text-blue-950">
                      Nivel de cardio HIIT
                    </p>
                    <div className="mt-2 grid grid-cols-5 gap-2">
                      {cardioPresentation.hitLevels.map((level) => (
                        <button
                          type="button"
                          key={level.value}
                          disabled={disabled || timerState === "running"}
                          onClick={() =>
                            void onCardioSettings({ hitLevel: level.value }).catch(
                              () => undefined,
                            )
                          }
                          aria-label={`Nivel ${level.value}: ${level.label}`}
                          aria-pressed={warmup.hitLevel === level.value}
                          className={`flex min-h-16 flex-col items-center justify-center rounded-xl px-1 py-2 text-center transition ${warmup.hitLevel === level.value ? "bg-slate-950 text-white shadow-lg ring-2 ring-blue-300" : `${effortTone(level.color)} hover:-translate-y-0.5`}`}
                        >
                          <span className="text-2xl leading-none" aria-hidden="true">{level.face}</span>
                          <span className="mt-1 hidden text-[9px] font-black leading-tight min-[360px]:block">{level.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-blue-950">Duración</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {cardioPresentation.hitDurations.map((duration) => (
                        <button
                          type="button"
                          key={duration}
                          disabled={disabled || timerState === "running"}
                          onClick={() => void onCardioSettings({ hitDuration: duration }).catch(() => undefined)}
                          aria-pressed={(warmup.hitDuration ?? 15) === duration}
                          className={`min-h-12 rounded-xl px-2 py-2 text-sm font-black transition ${warmup.hitDuration === duration || (!warmup.hitDuration && duration === 15) ? "bg-blue-600 text-white shadow-md ring-2 ring-blue-300" : "bg-white text-slate-700 ring-1 ring-blue-200 hover:bg-blue-50"}`}
                        >
                          {duration} min
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <p className="sm:col-span-2 text-xs leading-relaxed text-blue-900">
                {cardioPresentation.descriptions[warmup.mode === "hiit" ? "hiit" : "standard"]}
              </p>
            </div>
          )}
          <div className="mt-4 rounded-xl border border-amber-400/20 bg-[#0b121e] p-4 shadow-inner">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                  {timerState === "complete"
                    ? `${title} terminado`
                    : timerState === "idle"
                      ? "Listo para comenzar"
                      : timerState === "paused"
                        ? "Cronómetro pausado"
                        : mode === "warmup"
                          ? "Calentando"
                          : "Cardio en curso"}
                </p>
                <p className="mt-1 text-3xl font-black tabular-nums text-slate-950">
                  {formatTime(remainingSeconds)}
                </p>
              </div>
              <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap">
                {status === "pending" && timerState === "idle" && (
                  <PremiumButton
                    type="button"
                    onClick={startTimer}
                    icon="play"
                    variant="success"
                  >
                    Iniciar {actionName}
                  </PremiumButton>
                )}
                {timerState === "running" && (
                  <button
                    type="button"
                    onClick={() => setTimerState("paused")}
                    className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white"
                  >
                    Pausar
                  </button>
                )}
                {timerState === "paused" && (
                  <button
                    type="button"
                    onClick={() => setTimerState("running")}
                    className="rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950"
                  >
                    Continuar
                  </button>
                )}
                {status === "pending" &&
                  (timerState === "paused" || timerState === "complete") && (
                    <button
                      type="button"
                      onClick={reset}
                      className="rounded-xl border border-amber-300 bg-white px-4 py-3 text-sm font-bold text-amber-900"
                    >
                      Reiniciar
                    </button>
                  )}
                {status === "pending" && timerState === "paused" && (
                  <button
                    type="button"
                    onClick={() =>
                      void onStatusChange?.("done").catch(() => undefined)
                    }
                    className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white"
                  >
                    Marcar terminado
                  </button>
                )}
                {status === "pending" && (
                  <button
                    type="button"
                    onClick={() =>
                      void onStatusChange?.("canceled").catch(() => undefined)
                    }
                    className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-700"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white ring-1 ring-amber-200">
              <div
                className="h-full rounded-full bg-amber-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            {mode === "cardio" && currentInterval && (
              <div
                className={`mt-4 rounded-xl p-4 ${effortTone(currentInterval.color, true)}`}
              >
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                  <span className="text-4xl" aria-hidden="true">
                    {currentInterval.face ?? "🏃"}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide">
                      Minuto {currentInterval.minute} · {currentInterval.label}
                    </p>
                    <p className="mt-1 break-words text-xl font-black sm:text-2xl">
                      Objetivo: {currentInterval.target}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          {mode === "cardio" && warmup.intervals?.length ? (
            <div className="mt-5">
              <p className="text-sm font-black text-slate-900">
                Guía minuto a minuto
              </p>
              <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 py-1 pb-3 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
                {warmup.intervals.map((interval) => (
                  <div
                    key={interval.minute}
                    className={`min-w-32 snap-start rounded-xl p-3 text-xs ring-1 sm:min-w-0 ${currentInterval?.minute === interval.minute && timerState !== "idle" ? "shadow-md ring-2 ring-slate-900" : ""} ${effortTone(interval.color)}`}
                  >
                    <span className="mr-1 text-base">{interval.face}</span>
                    <strong>Min {interval.minute}</strong>
                    <span className="mt-1 block font-bold">
                      {interval.target}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </ExerciseDemoCard>
      </div>
    </article>
  );
}

function effortTone(color?: CardioInterval["color"], strong = false) {
  const tones = {
    green: strong
      ? "bg-emerald-600 text-white"
      : "bg-emerald-100 text-emerald-950 ring-emerald-200",
    blue: strong
      ? "bg-blue-600 text-white"
      : "bg-blue-100 text-blue-950 ring-blue-200",
    yellow: strong
      ? "bg-yellow-400 text-yellow-950"
      : "bg-yellow-100 text-yellow-950 ring-yellow-200",
    orange: strong
      ? "bg-orange-500 text-white"
      : "bg-orange-100 text-orange-950 ring-orange-200",
    red: strong
      ? "bg-rose-600 text-white"
      : "bg-rose-100 text-rose-950 ring-rose-200",
  };
  return color
    ? tones[color]
    : strong
      ? "bg-slate-950 text-white"
      : "bg-white text-slate-700 ring-slate-200";
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

function intensityLabel(pace: string) {
  const labels: Record<string, string> = {
    suave: "suave",
    moderado: "moderada",
    moderada: "moderada",
    intenso: "intensa",
    intensa: "intensa",
  };
  return labels[pace.toLocaleLowerCase("es")] ?? pace;
}
