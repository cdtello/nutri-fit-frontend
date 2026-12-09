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
  cardioOptions?: Array<{ id: string; name: string; gifUrl: string }>;
  sessions: Array<{
    day: number;
    title: string;
    durationMinutes: number;
    cardioMinutes?: number;
    recovery?: boolean;
    cardio?: { machine: string; minutes: number; pace: 'suave' | 'moderado' };
    block?: { exerciseIds: string[]; rounds: number; restSeconds: number };
    blocks?: Array<{
      index: number;
      type: 'single' | 'superset' | 'triset';
      rounds?: number;
      restSeconds?: number;
      restLabel?: string;
      note?: string;
      exerciseIds?: string[];
      exerciseKeys?: string[];
    }>;
    strengthMinutes?: number;
    intensity: string;
    estimatedCalories: { min: number; max: number };
    exercises: Array<{ key?: string; id: string; name: string; bodyPart: string; target: string; equipment: string; prescription: string; sets?: number; repetitions?: string; restSeconds?: number; technique?: string; instructions: string[]; imageUrl: string; gifUrl: string }>;
  }>;
  notes: string[];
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
