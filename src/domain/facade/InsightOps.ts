import { PRResult, MacroTotals, LoggedFood, FastStatus } from '../types/index.js';
import { ExerciseDataProvider } from '../../providers/exercises/ExerciseProvider.js';
import { WorkoutRepository } from '../../persistence/repositories/WorkoutRepository.js';
import { FoodRepository } from '../../persistence/repositories/FoodRepository.js';
import { FastingRepository } from '../../persistence/repositories/FastingRepository.js';

type Repositories = {
  workout: WorkoutRepository;
  food: FoodRepository;
  fasting: FastingRepository;
};

export class InsightOps {
  constructor(
    private userId: string,
    private exerciseProviders: ExerciseDataProvider[],
    private repos: Repositories
  ) {}

  async lastPR(
    exerciseQuery: string,
    policy?: {
      variant?: 'strict' | 'family';
      kind?: 'est_1rm' | 'weight_for_reps';
      targetReps?: number;
      windowISO?: string;
    }
  ): Promise<PRResult | null> {
    const exercise = await this.resolveExercise(exerciseQuery);
    const sets = this.repos.workout.getSetsForExercise(
      this.userId,
      exercise.provider,
      exercise.providerId,
      { windowISO: policy?.windowISO }
    );

    if (sets.length === 0) return null;

    const kind = policy?.kind || 'est_1rm';
    let bestSet = sets[0];
    let bestValue = 0;

    for (const set of sets) {
      if (!set.weight) continue;

      const weightKg = set.weightUnit === 'lb' ? set.weight * 0.453592 : set.weight;
      let value = 0;

      if (kind === 'est_1rm') {
        value = weightKg * (1 + set.reps / 30);
      } else if (kind === 'weight_for_reps' && policy?.targetReps) {
        if (set.reps === policy.targetReps) {
          value = weightKg;
        }
      }

      if (value > bestValue) {
        bestValue = value;
        bestSet = set;
      }
    }

    if (bestValue === 0) return null;

    return {
      exercise,
      kind,
      value: Math.round(bestValue * 10) / 10,
      unit: 'kg',
      performedAt: bestSet.performedAt,
      sourceSetId: bestSet.id,
      targetReps: policy?.targetReps,
    };
  }

  async caloriesOn(dateISO: string): Promise<{
    kcal: number;
    macros: MacroTotals;
    entries: LoggedFood[];
  }> {
    const entries = this.repos.food.getFoodsForDate(this.userId, dateISO);

    const totals = entries.reduce(
      (acc, entry) => ({
        kcal: acc.kcal + entry.nutrition.calories,
        protein: acc.protein + entry.nutrition.protein,
        carbs: acc.carbs + entry.nutrition.carbs,
        fat: acc.fat + entry.nutrition.fat,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 }
    );

    return {
      kcal: Math.round(totals.kcal),
      macros: {
        protein: Math.round(totals.protein * 10) / 10,
        carbs: Math.round(totals.carbs * 10) / 10,
        fat: Math.round(totals.fat * 10) / 10,
      },
      entries,
    };
  }

  async fastStatus(): Promise<FastStatus> {
    const active = this.repos.fasting.getActiveFast(this.userId);
    const recent = this.repos.fasting.getRecentFasts(this.userId, 5);

    if (active) {
      const elapsedMs = Date.now() - new Date(active.startedAt).getTime();
      const elapsedHours = elapsedMs / (1000 * 60 * 60);

      return {
        isActive: true,
        current: {
          id: active.id,
          startedAt: active.startedAt,
          elapsedHours: Math.round(elapsedHours * 10) / 10,
        },
        recentFasts: recent.map(f => ({
          id: f.id,
          startedAt: f.startedAt,
          endedAt: f.endedAt!,
          durationHours: f.durationHours!,
        })),
      };
    }

    return {
      isActive: false,
      recentFasts: recent.map(f => ({
        id: f.id,
        startedAt: f.startedAt,
        endedAt: f.endedAt!,
        durationHours: f.durationHours!,
      })),
    };
  }

  private async resolveExercise(query: string) {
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
        console.warn(`Provider failed:`, err);
      }
    }
    throw new Error(`Could not resolve exercise: ${query}`);
  }
}
