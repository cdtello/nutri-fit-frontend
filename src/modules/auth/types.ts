import type { User } from '../users/types';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProfileRequest {
  name?: string;
  phone?: string;
  location?: string;
  fitnessGoal?: string;
  activityLevel?: string;
  exerciseType?: 'none' | 'cardio' | 'strength' | 'mixed';
  exerciseIntensity?: 'light' | 'moderate' | 'intense';
  exerciseMinutes?: number;
  exerciseDays?: number;
  cardioMachine?: 'none' | 'treadmill' | 'bike' | 'elliptical';
  age?: number;
  heightCm?: number;
  weightKg?: number;
}

export type AuthUser = User;
