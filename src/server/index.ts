import { config } from 'dotenv';
import { initDatabase } from '../persistence/database.js';
import { HealthHubFacade } from '../domain/facade/index.js';
import { ExerciseDBAdapter } from '../providers/exercises/ExerciseDBAdapter.js';
import { WgerAdapter } from '../providers/exercises/WgerAdapter.js';
import { USDAAdapter } from '../providers/foods/USDAAdapter.js';
import { OpenFoodFactsAdapter } from '../providers/foods/OpenFoodFactsAdapter.js';
import { WorkoutRepository } from '../persistence/repositories/WorkoutRepository.js';
import { FoodRepository } from '../persistence/repositories/FoodRepository.js';
import { RunRepository } from '../persistence/repositories/RunRepository.js';
import { FastingRepository } from '../persistence/repositories/FastingRepository.js';
import { EventRepository } from '../persistence/repositories/EventRepository.js';
import { tools, executeTool } from '../mcp/tools/index.js';

config();

const dbPath = process.env.DATABASE_PATH || './data/healthhub.db';
initDatabase(dbPath);

const exerciseProviders = [
  new ExerciseDBAdapter(process.env.EXERCISEDB_API_KEY),
  new WgerAdapter(),
];

const foodProviders = [
  new USDAAdapter(process.env.USDA_API_KEY),
  new OpenFoodFactsAdapter(),
];

const repos = {
  workout: new WorkoutRepository(),
  food: new FoodRepository(),
  run: new RunRepository(),
  fasting: new FastingRepository(),
  event: new EventRepository(),
};

export const facade = new HealthHubFacade(exerciseProviders, foodProviders, repos);

async function demo() {
  const userId = 'demo-user';

  console.log('🏋️  Stateless Fitness Hub Demo\n');

  try {
    console.log('Adding workout set...');
    const setResult = await facade
      .forUser(userId)
      .workouts()
      .inCurrentWorkout()
      .withExercise('bench press')
      .reps(10)
      .weight(135, 'lb')
      .rpe(7)
      .save();
    console.log('✓ Set logged:', setResult.exercise.name);

    console.log('\nAdding food...');
    const foodResult = await facade
      .forUser(userId)
      .foods()
      .on(new Date().toISOString().split('T')[0])
      .meal('breakfast')
      .addText('100g chicken breast');
    console.log('✓ Food logged:', foodResult.foodName);
    console.log('  Calories:', foodResult.nutrition.calories);
    console.log('  Protein:', foodResult.nutrition.protein + 'g');

    console.log('\nGetting calories today...');
    const calories = await facade
      .forUser(userId)
      .insights()
      .caloriesOn(new Date().toISOString().split('T')[0]);
    console.log('✓ Total calories:', calories.kcal);
    console.log('  Macros:', calories.macros);

    console.log('\n✨ Demo completed successfully!');
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  demo().catch(console.error);
}
