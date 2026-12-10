"use client";

import { useEffect, useState } from "react";
import type {
  CardioInterval,
  TrainingPlan,
  WorkoutBlockStatus,
} from "../../modules/wellness/types";
import ExerciseDemoCard from "./ExerciseDemoCard";

type TimedMachineBlock = {
  machine: string;
  minutes: number;
  pace: string;
  estimatedCalories: { min: number; max: number };
  mode?: "standard" | "hiit";
  intensity?: "low" | "moderate" | "high";
  hitLevel?: 0 | 1 | 2 | 3 | 4 | 5;
  hitDuration?: 10 | 15 | 25;
  intervals?: CardioInterval[];
};
type CardioOption = NonNullable<TrainingPlan["cardioOptions"]>[number];
type TimerState = "idle" | "running" | "paused" | "complete";

export default function WarmupCard({
  warmup,
  options,
  disabled = false,
  mode = "warmup",
  status = "pending",
  onSelect,
  onCardioSettings,
  onStatusChange,
}: {
  warmup: TimedMachineBlock;
  options: CardioOption[];
  disabled?: boolean;
  mode?: "warmup" | "cardio";
  status?: WorkoutBlockStatus;
  onSelect: (machine: string) => void | Promise<void>;
  onCardioSettings?: (settings: {
    mode?: "standard" | "hiit";
    intensity?: "low" | "moderate" | "high";
    hitLevel?: 0 | 1 | 2 | 3 | 4 | 5;
    hitDuration?: 10 | 15 | 25;
  }) => Promise<void>;
  onStatusChange?: (status: WorkoutBlockStatus) => Promise<void>;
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
      void onStatusChange?.("done").catch(() => setTimerState("paused"));
      return;
    }
    const timer = window.setTimeout(
      () => setRemainingSeconds((current) => current - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [remainingSeconds, timerState, onStatusChange]);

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
  }

  const title = mode === "warmup" ? "Calentamiento del día" : "Cardio del día";
  const actionName = mode === "warmup" ? "calentamiento" : "cardio";
  const isDone = status === "done";
  const isCanceled = status === "canceled";

  return (
    <article
      className={`overflow-hidden rounded-2xl border shadow-sm transition-colors ${mobileFocusMode ? "max-sm:fixed max-sm:inset-0 max-sm:z-[80] max-sm:h-[100dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-none max-sm:border-0 max-sm:ring-0" : ""} ${isDone ? "border-emerald-400 bg-emerald-50 ring-2 ring-emerald-200" : isCanceled ? "border-slate-300 bg-slate-100 opacity-80" : timerState === "running" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200" : "border-amber-300 bg-amber-50/50"}`}
    >
      <header
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4 ${isDone ? "border-emerald-200 bg-emerald-100" : isCanceled ? "border-slate-300 bg-slate-200" : "border-amber-200 bg-amber-100"}`}
      >
        <div>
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
          className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-950 disabled:opacity-60"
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
          className="flex min-h-[calc(100dvh-7.5rem)] flex-col items-center justify-center bg-gradient-to-b from-amber-50 to-white px-5 py-8 text-center sm:hidden"
          aria-live="polite"
        >
          <div className="relative aspect-square w-full max-w-56 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-amber-200">
            <img
              src={selected?.gifUrl ?? ""}
              alt={`${title} en ${machineName}`}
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
          <h4 className="mt-2 text-xl font-black text-slate-950">
            {machineName}
          </h4>
          <p className="mt-3 text-6xl font-black tabular-nums text-slate-950">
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
            <p className="mt-3 text-sm font-bold text-slate-600">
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
                  void onStatusChange?.("done").catch(() => undefined)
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
                  .then(reset)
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
            reps: `${warmup.minutes} minutos a intensidad ${warmup.pace}`,
          }}
        >
          {mode === "cardio" && onCardioSettings && (
            <div className="mt-4 grid gap-3 rounded-xl bg-blue-50 p-4 ring-1 ring-blue-200 sm:grid-cols-2">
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
                  <option value="standard">Cardio estándar</option>
                  <option
                    value="hiit"
                    disabled={warmup.machine !== "treadmill"}
                  >
                    Smart HIT · caminadora
                  </option>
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
                    <option value="low">Baja</option>
                    <option value="moderate">Moderada</option>
                    <option value="high">Alta</option>
                  </select>
                </label>
              )}
              {warmup.mode === "hiit" && (
                <div className="space-y-3 sm:col-span-2">
                  <div>
                    <p className="text-xs font-bold text-blue-950">
                      Nivel Smart HIT
                    </p>
                    <div className="mt-2 grid grid-cols-6 gap-1">
                      {([0, 1, 2, 3, 4, 5] as const).map((level) => (
                        <button
                          type="button"
                          key={level}
                          disabled={disabled || timerState === "running"}
                          onClick={() =>
                            void onCardioSettings({ hitLevel: level }).catch(
                              () => undefined,
                            )
                          }
                          className={`rounded-lg py-2 text-xs font-black transition ${warmup.hitLevel === level ? "bg-slate-950 text-white ring-2 ring-blue-300" : "bg-white text-slate-700 ring-1 ring-blue-200"}`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block text-xs font-bold text-blue-950">
                    Duración oficial
                    <select
                      value={warmup.hitDuration ?? 15}
                      disabled={disabled || timerState === "running"}
                      onChange={(event) =>
                        void onCardioSettings({
                          hitDuration: Number(event.target.value) as
                            10 | 15 | 25,
                        }).catch(() => undefined)
                      }
                      className="mt-1 w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm font-bold text-slate-900"
                    >
                      <option value={10}>10 minutos</option>
                      <option value={15}>15 minutos</option>
                      <option value={25}>25 minutos</option>
                    </select>
                  </label>
                  <div className="grid grid-cols-5 gap-1">
                    {[
                      {
                        face: "🙂",
                        label: "Fácil",
                        tone: "bg-emerald-100 text-emerald-900",
                      },
                      {
                        face: "😊",
                        label: "Moderado",
                        tone: "bg-blue-100 text-blue-900",
                      },
                      {
                        face: "😐",
                        label: "Medio alto",
                        tone: "bg-yellow-100 text-yellow-900",
                      },
                      {
                        face: "😣",
                        label: "Intenso",
                        tone: "bg-orange-100 text-orange-900",
                      },
                      {
                        face: "🥵",
                        label: "Máximo",
                        tone: "bg-rose-100 text-rose-900",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`rounded-lg p-2 text-center ${item.tone}`}
                      >
                        <span className="block text-xl">{item.face}</span>
                        <span className="text-[10px] font-black">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="sm:col-span-2 text-xs leading-relaxed text-blue-900">
                {warmup.mode === "hiit"
                  ? "Programa Smart HIT oficial de Smart Fit Colombia para caminadora, con niveles 0 a 5 y velocidades por minuto."
                  : "Mantiene un esfuerzo uniforme. Es más fácil de sostener y controlar durante sesiones largas."}
              </p>
            </div>
          )}
          <div className="mt-4 rounded-xl bg-white/70 p-4 ring-1 ring-amber-200">
            <div className="flex flex-wrap items-center justify-between gap-3">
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
              <div className="flex flex-wrap gap-2">
                {status === "pending" && timerState === "idle" && (
                  <button
                    type="button"
                    onClick={startTimer}
                    className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white hover:bg-emerald-700"
                  >
                    ▶ Iniciar {actionName}
                  </button>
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
                <div className="flex items-center gap-3">
                  <span className="text-4xl" aria-hidden="true">
                    {currentInterval.face ?? "🏃"}
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide">
                      Minuto {currentInterval.minute} · {currentInterval.label}
                    </p>
                    <p className="mt-1 text-2xl font-black">
                      Objetivo: {currentInterval.target}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          {mode === "cardio" && warmup.intervals?.length ? (
            <div className="mt-4">
              <p className="text-sm font-black text-slate-900">
                Guía minuto a minuto
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                {warmup.intervals.map((interval) => (
                  <div
                    key={interval.minute}
                    className={`rounded-lg p-2 text-xs ring-1 ${currentInterval?.minute === interval.minute && timerState !== "idle" ? "scale-105 shadow-md ring-2 ring-slate-900" : ""} ${effortTone(interval.color)}`}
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
