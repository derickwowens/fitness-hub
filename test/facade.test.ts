import { describe, it, expect, beforeAll } from 'vitest';
import { initDatabase } from '../src/persistence/database.js';
import { HealthHubFacade } from '../src/domain/facade/index.js';
import { ExerciseDBAdapter } from '../src/providers/exercises/ExerciseDBAdapter.js';
import { WgerAdapter } from '../src/providers/exercises/WgerAdapter.js';
import { USDAAdapter } from '../src/providers/foods/USDAAdapter.js';
import { OpenFoodFactsAdapter } from '../src/providers/foods/OpenFoodFactsAdapter.js';
import { WorkoutRepository } from '../src/persistence/repositories/WorkoutRepository.js';
import { FoodRepository } from '../src/persistence/repositories/FoodRepository.js';
import { RunRepository } from '../src/persistence/repositories/RunRepository.js';
import { FastingRepository } from '../src/persistence/repositories/FastingRepository.js';
import { EventRepository } from '../src/persistence/repositories/EventRepository.js';

describe('Fluent Facade Integration', () => {
  let facade: HealthHubFacade;
  const userId = 'test-user';

  beforeAll(() => {
    initDatabase(':memory:');

    const exerciseProviders = [
      new ExerciseDBAdapter(),
      new WgerAdapter(),
    ];

    const foodProviders = [
      new USDAAdapter(),
      new OpenFoodFactsAdapter(),
    ];

    const repos = {
      workout: new WorkoutRepository(),
      food: new FoodRepository(),
      run: new RunRepository(),
      fasting: new FastingRepository(),
      event: new EventRepository(),
    };

    facade = new HealthHubFacade(exerciseProviders, foodProviders, repos);
  });

  it('should log a workout set through fluent API', async () => {
    const result = await facade
      .forUser(userId)
      .workouts()
      .inCurrentWorkout()
      .withExercise('bench press')
      .reps(10)
      .weight(135, 'lb')
      .rpe(7)
      .save();

    expect(result.setId).toBeTruthy();
    expect(result.exercise.name).toBeTruthy();
  });

  it('should log food through fluent API', async () => {
    const result = await facade
      .forUser(userId)
      .foods()
      .on('2025-01-01')
      .meal('breakfast')
      .addText('2 eggs');

    expect(result.id).toBeTruthy();
    expect(result.foodName).toBeTruthy();
  });

  it('should log a run through fluent API', async () => {
    const result = await facade
      .forUser(userId)
      .runs()
      .duration(30)
      .distance(5, 'km')
      .save();

    expect(result.id).toBeTruthy();
    expect(result.pace).toBeTruthy();
  });

  it('should handle fasting session lifecycle', async () => {
    const started = await facade
      .forUser(userId)
      .fasting()
      .start('16:8 fast');

    expect(started.status).toBe('active');

    const status = await facade
      .forUser(userId)
      .insights()
      .fastStatus();

    expect(status.isActive).toBe(true);

    const ended = await facade
      .forUser(userId)
      .fasting()
      .end();

    expect(ended.status).toBe('completed');
    expect(ended.durationHours).toBeGreaterThan(0);
  });

  it('should calculate calories for a date', async () => {
    const result = await facade
      .forUser(userId)
      .insights()
      .caloriesOn('2025-01-01');

    expect(result.kcal).toBeGreaterThanOrEqual(0);
    expect(result.macros).toHaveProperty('protein');
    expect(result.entries).toBeInstanceOf(Array);
  });

  it('should enforce idempotency', async () => {
    const key = 'unique-key-123';

    const first = await facade
      .forUser(userId)
      .workouts()
      .inCurrentWorkout()
      .withExercise('squat')
      .reps(5)
      .weight(225, 'lb')
      .save(key);

    const second = await facade
      .forUser(userId)
      .workouts()
      .inCurrentWorkout()
      .withExercise('squat')
      .reps(5)
      .weight(225, 'lb')
      .save(key);

    expect(first.setId).toBe(second.setId);
  });
});
