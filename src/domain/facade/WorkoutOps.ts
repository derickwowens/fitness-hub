import { LoggedSet, ResolvedExercise } from '../types/index.js';
import { ExerciseDataProvider } from '../../providers/exercises/ExerciseProvider.js';
import { WorkoutRepository } from '../../persistence/repositories/WorkoutRepository.js';
import { EventRepository } from '../../persistence/repositories/EventRepository.js';

type Repositories = {
  workout: WorkoutRepository;
  event: EventRepository;
};

export class WorkoutOps {
  private currentWorkoutId?: string;

  constructor(
    private userId: string,
    private exerciseProviders: ExerciseDataProvider[],
    private repos: Repositories
  ) {}

  inCurrentWorkout(): this {
    const today = new Date().toISOString().split('T')[0];
    this.currentWorkoutId = this.repos.workout.ensureWorkout(this.userId, today);
    return this;
  }

  withExercise(query: string): WorkoutSetBuilder {
    if (!this.currentWorkoutId) {
      throw new Error('Must call inCurrentWorkout() first');
    }
    return new WorkoutSetBuilder(
      this.userId,
      this.currentWorkoutId,
      query,
      this.exerciseProviders,
      this.repos
    );
  }
}

export class WorkoutSetBuilder {
  private data: {
    reps?: number;
    weight?: number;
    weightUnit?: 'kg' | 'lb';
    rpe?: number;
    performedAt?: string;
  } = {};

  constructor(
    private userId: string,
    private workoutId: string,
    private exerciseQuery: string,
    private exerciseProviders: ExerciseDataProvider[],
    private repos: Repositories
  ) {}

  reps(n: number): this {
    if (n < 1) throw new Error('Reps must be at least 1');
    this.data.reps = n;
    return this;
  }

  weight(value: number, unit: 'lb' | 'kg' = 'lb'): this {
    if (value <= 0) throw new Error('Weight must be positive');
    this.data.weight = value;
    this.data.weightUnit = unit;
    return this;
  }

  rpe(value: number): this {
    if (value < 1 || value > 10) throw new Error('RPE must be 1-10');
    this.data.rpe = value;
    return this;
  }

  at(iso?: string): this {
    this.data.performedAt = iso || new Date().toISOString();
    return this;
  }

  async save(idempotencyKey?: string): Promise<{
    setId: string;
    workoutId: string;
    exercise: ResolvedExercise;
  }> {
    if (!this.data.reps) throw new Error('Must specify reps');

    const exercise = await this.resolveExercise(this.exerciseQuery);

    const set = this.repos.workout.saveSet(
      {
        userId: this.userId,
        workoutId: this.workoutId,
        exerciseProvider: exercise.provider,
        exerciseProviderId: exercise.providerId,
        exerciseName: exercise.name,
        reps: this.data.reps,
        weight: this.data.weight,
        weightUnit: this.data.weightUnit,
        rpe: this.data.rpe,
        performedAt: this.data.performedAt || new Date().toISOString(),
      },
      idempotencyKey
    );

    this.repos.event.emit({
      eventType: 'SetAdded',
      userId: this.userId,
      entityId: set.id,
      payload: { set, exercise },
    });

    return {
      setId: set.id,
      workoutId: this.workoutId,
      exercise,
    };
  }

  private async resolveExercise(query: string): Promise<ResolvedExercise> {
    for (const provider of this.exerciseProviders) {
      try {
        const results = await provider.search(query, { limit: 1 });
        if (results.length > 0) {
          const ex = results[0];
          return {
            id: ex.id,
            name: ex.name,
            provider: ex.provider,
            providerId: ex.id,
            muscle: ex.muscle,
            equipment: ex.equipment,
          };
        }
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }

    throw new Error(`Could not resolve exercise: ${query}`);
  }
}
