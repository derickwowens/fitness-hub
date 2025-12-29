import { WorkoutOps } from './WorkoutOps.js';
import { FoodOps } from './FoodOps.js';
import { RunOps } from './RunOps.js';
import { FastingOps } from './FastingOps.js';
import { InsightOps } from './InsightOps.js';
import { ExerciseDataProvider } from '../../providers/exercises/ExerciseProvider.js';
import { FoodDataProvider } from '../../providers/foods/FoodProvider.js';
import { WorkoutRepository } from '../../persistence/repositories/WorkoutRepository.js';
import { FoodRepository } from '../../persistence/repositories/FoodRepository.js';
import { RunRepository } from '../../persistence/repositories/RunRepository.js';
import { FastingRepository } from '../../persistence/repositories/FastingRepository.js';
import { EventRepository } from '../../persistence/repositories/EventRepository.js';

export interface HealthHubUserContext {
  workouts(): WorkoutOps;
  foods(): FoodOps;
  runs(): RunOps;
  fasting(): FastingOps;
  insights(): InsightOps;
}

export class HealthHubFacade {
  constructor(
    private exerciseProviders: ExerciseDataProvider[],
    private foodProviders: FoodDataProvider[],
    private repos: {
      workout: WorkoutRepository;
      food: FoodRepository;
      run: RunRepository;
      fasting: FastingRepository;
      event: EventRepository;
    }
  ) {}

  forUser(userId: string): HealthHubUserContext {
    return {
      workouts: () => new WorkoutOps(userId, this.exerciseProviders, this.repos),
      foods: () => new FoodOps(userId, this.foodProviders, this.repos),
      runs: () => new RunOps(userId, this.repos),
      fasting: () => new FastingOps(userId, this.repos),
      insights: () => new InsightOps(userId, this.exerciseProviders, this.repos),
    };
  }
}
