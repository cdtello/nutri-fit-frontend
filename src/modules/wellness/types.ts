export type BasalSex = 'male' | 'female';

export interface NutritionPlan {
  generatedFor: string;
  weightKg: number;
  goal: string;
  activityLevel: string;
  exercisePreference: { type: 'none' | 'cardio' | 'strength' | 'mixed'; intensity: 'light' | 'moderate' | 'intense'; minutes: number; days: number };
  basalCalories: number;
  basalInputs: { weightKg: number; heightCm: number; age: number; sex: BasalSex; sexAdjustment: number };
  maintenanceCalories: number;
  calories: number;
  deficitOptions: Array<{ percentage: number; calories: number; dailyDeficit: number }>;
  macros: { protein: number; carbs: number; fat: number };
  waterLiters: number;
  meals: Array<{ name: string; percentage: number; calories: number; ideas: string[] }>;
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
  cardioHitLevel: 0 | 1 | 2 | 3 | 4 | 5;
  cardioHitDuration: 10 | 15 | 25;
  cardioOptions?: Array<{ id: string; name: string; gifUrl: string }>;
  sessions: Array<{
    day: number;
    title: string;
    durationMinutes: number;
    cardioMinutes?: number;
    recovery?: boolean;
    cardio?: { machine: string; minutes: number; pace: 'suave' | 'moderado'; mode?: 'standard' | 'hiit'; intensity?: 'low' | 'moderate' | 'high'; hitLevel?: 0 | 1 | 2 | 3 | 4 | 5; hitDuration?: 10 | 15 | 25; intervals?: CardioInterval[]; estimatedCalories?: { min: number; max: number } };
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
    }>;
    strengthMinutes?: number;
    intensity: string;
    estimatedCalories: { min: number; max: number };
    strengthEstimatedCalories?: { min: number; max: number };
    exercises: Array<{ key?: string; id: string; name: string; bodyPart: string; target: string; equipment: string; prescription: string; sets?: number; repetitions?: string; restSeconds?: number; technique?: string; instructions: string[]; imageUrl: string; gifUrl: string; loadMode?: 'progressive' | 'constant' | 'bodyweight' | 'fixed'; loadInstruction?: string; supportsWeight?: boolean; maxWeightKg?: number; suggestedWeightsKg?: number[] }>;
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

export interface FoodCatalogItem {
  id: string; name: string; category: string; icon: string; preparation: string;
  entryMode: 'grams' | 'units'; unitLabel: string; unitWeightGrams?: number;
  calories: number; protein: number; carbs: number; fat: number;
  source: string; sourceId?: number; sourceCode?: string;
}

export interface NutritionMeal {
  id: number; name: string; position: number;
  foods: Array<{ foodId: string; amount: number; grams: number; food: FoodCatalogItem; nutrients: MacroTotals }>;
  totals: MacroTotals;
}

export interface MacroTotals { calories: number; protein: number; carbs: number; fat: number }
export interface MealPayload { name?: string; foods?: Array<{ foodId: string; amount: number }> }
