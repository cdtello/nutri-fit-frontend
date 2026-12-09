import { request } from '../../lib/api-client';
import type { BasalSex, ExerciseItem, FoodCatalogItem, MealPayload, NutritionMeal, NutritionPlan, ProgressEntry, ProgressRequest, TrainingPlan } from './types';

export const getNutritionPlan = (sex: BasalSex = 'male') => request<NutritionPlan>(`/api/wellness/nutrition?sex=${sex}`);
export const getTrainingPlan = () => request<TrainingPlan>('/api/wellness/training');
export const getExerciseCatalog = () => request<ExerciseItem[]>('/api/wellness/exercises');
export const saveTrainingPlan = (exerciseIds: string[][], cardioMachine: string) => request<TrainingPlan>('/api/wellness/training', { method: 'PUT', body: JSON.stringify({ exerciseIds, cardioMachine }) });
export const getProgress = () => request<ProgressEntry[]>('/api/wellness/progress');
export const addProgress = (payload: ProgressRequest) =>
  request<ProgressEntry>('/api/wellness/progress', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
export const getFoodCatalog = () => request<FoodCatalogItem[]>('/api/wellness/foods');
export const getMeals = () => request<NutritionMeal[]>('/api/wellness/meals');
export const addMeal = (payload: MealPayload) => request<NutritionMeal>('/api/wellness/meals', { method: 'POST', body: JSON.stringify(payload) });
export const updateMeal = (id: number, payload: MealPayload) => request<NutritionMeal>(`/api/wellness/meals/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
export const deleteMeal = (id: number) => request<{ success: boolean }>(`/api/wellness/meals/${id}`, { method: 'DELETE' });
