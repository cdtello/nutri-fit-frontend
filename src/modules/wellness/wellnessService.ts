import { request } from '../../lib/api-client';
import type { AchievementSummary, CardioHitLevel, ExerciseItem, FoodCatalogItem, MealPayload, MealPlanRequest, NutritionMeal, NutritionMealPlan, NutritionPlan, NutritionPlanRequest, ProgressEntry, ProgressRequest, StrengthProgressEntry, TrainingPlan, WorkoutBlockStatus, WorkoutSession } from './types';

export const getNutritionPlan = (params: NutritionPlanRequest = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) query.set(key, String(value));
  });
  const suffix = query.size ? `?${query.toString()}` : '';
  return request<NutritionPlan>(`/api/wellness/nutrition${suffix}`);
};
export const getTrainingPlan = () => request<TrainingPlan>('/api/wellness/training');
export const getExerciseCatalog = () => request<ExerciseItem[]>('/api/wellness/exercises');
export const saveTrainingPlan = (exerciseIds: string[][], cardioMachine: string) => request<TrainingPlan>('/api/wellness/training', { method: 'PUT', body: JSON.stringify({ exerciseIds, cardioMachine }) });
export const updateTrainingExercise = (exerciseKey: string, payload: { replacementExerciseId?: string; loadMode?: 'progressive' | 'constant' | 'bodyweight' | 'fixed' }) => request<TrainingPlan>(`/api/wellness/training/exercises/${encodeURIComponent(exerciseKey)}`, { method: 'PUT', body: JSON.stringify(payload) });
export const updateCardioPreferences = (payload: { machine?: 'treadmill' | 'bike' | 'elliptical' | 'stairs'; mode?: 'standard' | 'hiit'; intensity?: 'low' | 'moderate' | 'high'; hitLevel?: CardioHitLevel; hitDuration?: 10 | 15 | 25 }) => request<TrainingPlan>('/api/wellness/training/cardio', { method: 'PUT', body: JSON.stringify(payload) });
export const getProgress = () => request<ProgressEntry[]>('/api/wellness/progress');
export const addProgress = (payload: ProgressRequest) =>
  request<ProgressEntry>('/api/wellness/progress', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const saveExerciseMax = (exerciseId: string, maxWeightKg: number) =>
  request(`/api/wellness/exercise-maxes/${encodeURIComponent(exerciseId)}`, {
    method: 'PUT',
    body: JSON.stringify({ maxWeightKg }),
  });
export const getStrengthProgress = () => request<StrengthProgressEntry[]>('/api/wellness/strength-progress');
export const getAchievementSummary = () => request<AchievementSummary>('/api/wellness/achievements/summary');
export const startWorkoutSession = (day: number, date: string, blockKeys: string[]) => request<WorkoutSession>('/api/wellness/workout-sessions', { method: 'POST', body: JSON.stringify({ day, date, blockKeys }) });
export const updateWorkoutBlock = (sessionId: number, blockKey: string, status: WorkoutBlockStatus) => request<WorkoutSession>(`/api/wellness/workout-sessions/${sessionId}/blocks/${encodeURIComponent(blockKey)}`, { method: 'PUT', body: JSON.stringify({ status }) });
export const finishWorkoutSession = (sessionId: number) => request<WorkoutSession>(`/api/wellness/workout-sessions/${sessionId}/finish`, { method: 'POST' });
export const resetWorkoutSession = (sessionId: number) => request<WorkoutSession>(`/api/wellness/workout-sessions/${sessionId}/reset`, { method: 'POST' });
export const getFoodCatalog = () => request<FoodCatalogItem[]>('/api/wellness/foods');
export const getMeals = () => request<NutritionMealPlan>('/api/wellness/meals');
export const addMeal = (payload: MealPayload) => request<NutritionMeal>('/api/wellness/meals', { method: 'POST', body: JSON.stringify(payload) });
export const updateMeal = (id: number, payload: MealPayload) => request<NutritionMeal>(`/api/wellness/meals/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteMeal = (id: number) => request<{ success: boolean }>(`/api/wellness/meals/${id}`, { method: 'DELETE' });
export const generateMealPlan = (payload: MealPlanRequest) => request<NutritionMealPlan>('/api/wellness/meals/generate', { method: 'POST', body: JSON.stringify(payload) });
export const rebalanceMealPlan = (payload: MealPlanRequest) => request<NutritionMealPlan>('/api/wellness/meals/rebalance', { method: 'POST', body: JSON.stringify(payload) });
