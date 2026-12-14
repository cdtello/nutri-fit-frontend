export type BasalSex = 'male' | 'female';
export type ExerciseType = 'none' | 'cardio' | 'strength' | 'mixed';
export type ExerciseIntensity = 'light' | 'moderate' | 'intense';
export type ExerciseLoadMode = 'progressive' | 'constant' | 'bodyweight' | 'fixed';

export interface NutritionPlanRequest {
  sex?: BasalSex;
  deficit?: number;
  exerciseType?: ExerciseType;
  exerciseIntensity?: ExerciseIntensity;
  exerciseMinutes?: number;
  exerciseDays?: number;
}

export interface NutritionPlan {
  generatedFor: string;
  weightKg: number;
  goal: string;
  activityLevel: string;
  exercisePreference: { type: ExerciseType; intensity: ExerciseIntensity; minutes: number; days: number };
  basalCalories: number;
  basalInputs: { weightKg: number; heightCm: number; age: number; sex: BasalSex; sexAdjustment: number };
  baseDailyCalories: number;
  exerciseExpenditure: { met: number; sessionCalories: number; weeklyCalories: number; averageDailyCalories: number };
  totalDailyCalories: number;
  selectedTarget: { requestedPercentage: number; requestedCalories: number; calories: number; dailyDeficit: number; effectivePercentage: number; minimumApplied: boolean };
  targetMacros: MacroTotals;
  waterLiters: number;
  options: {
    deficits: number[];
    exerciseTypes: Array<{ value: ExerciseType; label: string }>;
    exerciseIntensities: Array<{ value: ExerciseIntensity; label: string }>;
    exerciseMinutes: number[];
    exerciseDays: number[];
    sexes: Array<{ value: BasalSex; label: string }>;
    mealFormats: Array<{ value: MealPlanFormat; label: string }>;
  };
  explanations: { basal: string; baseDaily: string; exercise: string; target: string };
  guidance: string[];
}

export interface TrainingPlan {
  goal: string;
  type: string;
  daysPerWeek: number;
  sessionMinutes: number;
  intensity: string;
  cardioMachine: 'none' | 'treadmill' | 'bike' | 'elliptical' | 'stairs';
  cardioMode: 'standard' | 'hiit';
  cardioIntensity: 'low' | 'moderate' | 'high';
  cardioHitLevel: CardioHitLevel;
  cardioHitDuration: 10 | 15 | 25;
  cardioOptions?: Array<{ id: string; name: string; gifUrl: string }>;
  presentation: {
    defaults: { restSeconds: number };
    blockLabels: Record<'single' | 'superset' | 'triset', string>;
    loadModes: Array<{ value: ExerciseLoadMode; label: string; advantage: string }>;
    cardio: {
      modes: Array<{ value: 'standard' | 'hiit'; label: string; machine?: 'treadmill' }>;
      intensities: Array<{ value: 'low' | 'moderate' | 'high'; label: string }>;
      hitLevels: Array<{ value: CardioHitLevel; color: CardioInterval['color']; face: string; label: string }>;
      hitDurations: Array<10 | 15 | 25>;
      descriptions: { standard: string; hiit: string };
    };
  };
  sessions: Array<{
    day: number;
    title: string;
    durationMinutes: number;
    cardioMinutes?: number;
    recovery?: boolean;
    cardio?: { machine: string; minutes: number; pace: 'suave' | 'moderado'; mode?: 'standard' | 'hiit'; intensity?: 'low' | 'moderate' | 'high'; hitLevel?: CardioHitLevel; hitDuration?: 10 | 15 | 25; intervals?: CardioInterval[]; estimatedCalories?: { min: number; max: number } };
    warmup?: { machine: string; minutes: number; pace: 'suave'; estimatedCalories: { min: number; max: number } };
    block?: { exerciseIds: string[]; rounds: number; restSeconds: number };
    blocks?: Array<{
      index: number;
      type: 'single' | 'superset' | 'triset';
      rounds?: number;
      restSeconds?: number;
      restLabel?: string;
      note?: string;
      loadMode?: 'progressive' | 'constant' | 'bodyweight' | 'fixed';
      loadLabel?: string;
      exerciseIds?: string[];
      exerciseKeys?: string[];
      estimatedCalories?: { min: number; max: number };
      estimatedCaloriesPerRound?: { min: number; max: number };
    }>;
    strengthMinutes?: number;
    intensity: string;
    estimatedCalories: { min: number; max: number };
    strengthEstimatedCalories?: { min: number; max: number };
    exercises: Array<{ key?: string; id: string; name: string; bodyPart: string; bodyPartLabel: string; target: string; equipment: string; equipmentLabel: string; prescription: string; sets?: number; repetitions?: string; restSeconds?: number; technique?: string; instructions: string[]; imageUrl: string; gifUrl: string; loadMode?: 'progressive' | 'constant' | 'bodyweight' | 'fixed'; loadInstruction?: string; supportsWeight?: boolean; maxWeightKg?: number; suggestedWeightsKg?: number[] }>;
  }>;
  notes: string[];
}

export interface CardioInterval {
  minute: number;
  phase: 'warmup' | 'steady' | 'work' | 'recovery' | 'cooldown';
  label: string;
  target: string;
  effort?: 'facil' | 'moderado' | 'moderado-alto' | 'intenso' | 'maximo';
  face?: string;
  color?: 'green' | 'blue' | 'yellow' | 'orange' | 'red';
}

export type CardioHitLevel = 1 | 2 | 3 | 4 | 5;

export type ExerciseItem = TrainingPlan['sessions'][number]['exercises'][number];

export interface ProgressEntry {
  id: number;
  weightKg: number;
  waistCm?: number;
  note?: string;
  recordedAt: string;
}

export interface ProgressRequest {
  weightKg: number;
  waistCm?: number;
  note?: string;
}

export interface StrengthProgressEntry {
  id: number;
  exerciseId: string;
  exerciseName: string;
  maxWeightKg: number;
  recordedAt: string;
}

export type WorkoutBlockStatus = 'pending' | 'done' | 'canceled';

export interface WorkoutSession {
  id: number;
  workoutDate: string;
  planDay: number;
  status: 'in_progress' | 'completed';
  blocks: Array<{ key: string; status: WorkoutBlockStatus; updatedAt?: string }>;
  totalBlocks: number;
  doneBlocks: number;
  canceledBlocks: number;
  progressPercentage: number;
  startedAt: string;
  completedAt?: string;
}

export interface AchievementSummary {
  asOfDate: string;
  generatedAt: string;
  daysTrained: number;
  currentStreak: number;
  bestStreak: number;
  lastEligibleSession: {
    id: number;
    workoutDate: string;
    planDay: number;
    progressPercentage: number;
  } | null;
  policy: {
    minimumCompletionPercentage: number;
    scheduledDaysPerWeek: number;
    allowedRestDays: number;
  };
}

export interface FoodCatalogItem {
  id: string; name: string; category: string; icon: string; preparation: string;
  entryMode: 'grams' | 'units'; unitLabel: string; unitWeightGrams?: number;
  defaultAmount: number; amountStep: number;
  calories: number; protein: number; carbs: number; fat: number;
  source: string; sourceId?: number; sourceCode?: string;
}

export interface NutritionMeal {
  id: number; name: string; position: number;
  foods: Array<{ foodId: string; amount: number; grams: number; food: FoodCatalogItem; nutrients: MacroTotals }>;
  totals: MacroTotals;
}

export interface NutritionMealPlan { meals: NutritionMeal[]; totals: MacroTotals }

export type MealPlanFormat = 'three' | 'six';
export interface MealPlanRequest { format?: MealPlanFormat; sex?: BasalSex; deficit?: number }

export interface MacroTotals { calories: number; protein: number; carbs: number; fat: number }
export interface MealPayload { name?: string; foods?: Array<{ foodId: string; amount: number }> }
