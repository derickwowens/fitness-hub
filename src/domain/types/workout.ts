export type ExerciseCandidate = {
  id: string;
  name: string;
  provider: string;
  muscle?: string;
  equipment?: string;
  instructions?: string[];
  imageUrls?: string[];
};

export type ResolvedExercise = {
  id: string;
  name: string;
  provider: string;
  providerId: string;
  muscle?: string;
  equipment?: string;
};

export type LoggedSet = {
  id: string;
  userId: string;
  workoutId: string;
  exerciseProvider: string;
  exerciseProviderId: string;
  exerciseName: string;
  reps: number;
  weight?: number;
  weightUnit?: 'kg' | 'lb';
  rpe?: number;
  performedAt: string;
  createdAt: string;
};

export type Workout = {
  id: string;
  userId: string;
  date: string;
  sets: LoggedSet[];
  createdAt: string;
};

export type PRResult = {
  exercise: ResolvedExercise;
  kind: 'est_1rm' | 'weight_for_reps';
  value: number;
  unit: 'kg' | 'lb';
  performedAt: string;
  sourceSetId: string;
  targetReps?: number;
};
