export type ExerciseType = 'none' | 'cardio' | 'strength' | 'mixed';
export type ExerciseIntensity = 'light' | 'moderate' | 'intense';

const exerciseMet: Record<Exclude<ExerciseType, 'none'>, Record<ExerciseIntensity, number>> = {
  cardio: { light: 4, moderate: 5, intense: 9 },
  strength: { light: 3, moderate: 3.5, intense: 6 },
  mixed: { light: 3.5, moderate: 5, intense: 7.5 },
};

export function calculateExercise(weightKg: number, type: ExerciseType, intensity: ExerciseIntensity, minutes: number, days: number) {
  const met = type === 'none' ? 0 : exerciseMet[type][intensity];
  const netSessionCalories = Math.max(0, met - 1) * weightKg * minutes / 60;
  const netWeeklyCalories = netSessionCalories * days;
  return {
    met,
    sessionCalories: Math.round(netSessionCalories),
    weeklyCalories: Math.round(netWeeklyCalories),
    averageDailyCalories: Math.round(netWeeklyCalories / 7),
  };
}

export function calculateCalorieTarget(maintenance: number, requestedDeficit: number) {
  const requestedCalories = Math.round(maintenance * (1 - requestedDeficit / 100));
  const calories = Math.max(1200, requestedCalories);
  const dailyDeficit = maintenance - calories;
  return {
    calories,
    dailyDeficit,
    effectivePercentage: dailyDeficit / maintenance * 100,
    minimumApplied: calories > requestedCalories,
  };
}

export function calculateMacroTargets(calories: number, protein: number, fat: number) {
  const ratio = Math.min(1, calories / (protein * 4 + fat * 9));
  const adjustedProtein = Math.floor(protein * ratio);
  const adjustedFat = Math.floor(fat * ratio);
  return {
    protein: adjustedProtein,
    fat: adjustedFat,
    carbs: Math.floor((calories - adjustedProtein * 4 - adjustedFat * 9) / 4),
  };
}
