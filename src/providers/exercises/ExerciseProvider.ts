import { ExerciseCandidate } from '../../domain/types/index.js';

export interface ExerciseDataProvider {
  search(query: string, opts?: {
    muscle?: string;
    equipment?: string;
    limit?: number;
  }): Promise<ExerciseCandidate[]>;

  get(id: string): Promise<ExerciseCandidate>;
}

export type ExerciseMeta = ExerciseCandidate;
