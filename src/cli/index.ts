#!/usr/bin/env node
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

const facade = new HealthHubFacade(exerciseProviders, foodProviders, repos);

const userId = process.env.USER_ID || 'default-user';

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case 'add-set':
        await addSet(args.slice(1));
        break;
      case 'add-food':
        await addFood(args.slice(1));
        break;
      case 'add-run':
        await addRun(args.slice(1));
        break;
      case 'start-fast':
        await startFast(args.slice(1));
        break;
      case 'end-fast':
        await endFast();
        break;
      case 'calories':
        await getCalories(args.slice(1));
        break;
      case 'pr':
        await getPR(args.slice(1));
        break;
      case 'fast-status':
        await getFastStatus();
        break;
      case 'help':
      default:
        showHelp();
    }
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

async function addSet(args: string[]) {
  if (args.length < 2) {
    console.log('Usage: healthhub add-set <exercise> <reps> [weight] [unit]');
    console.log('Example: healthhub add-set "bench press" 10 135 lb');
    return;
  }

  const exercise = args[0];
  const reps = parseInt(args[1]);
  const weight = args[2] ? parseFloat(args[2]) : undefined;
  const unit = (args[3] as 'kg' | 'lb') || 'lb';

  const builder = facade
    .forUser(userId)
    .workouts()
    .inCurrentWorkout()
    .withExercise(exercise)
    .reps(reps);

  if (weight) {
    builder.weight(weight, unit);
  }

  const result = await builder.save();
  
  console.log(`✓ Logged ${reps} reps of ${result.exercise.name}`);
  if (weight) {
    console.log(`  Weight: ${weight}${unit}`);
  }
}

async function addFood(args: string[]) {
  if (args.length < 2) {
    console.log('Usage: healthhub add-food <meal> <food-description>');
    console.log('Example: healthhub add-food breakfast "100g chicken breast"');
    return;
  }

  const meal = args[0] as 'breakfast' | 'lunch' | 'dinner' | 'snack';
  const foodText = args.slice(1).join(' ');
  const today = new Date().toISOString().split('T')[0];

  const result = await facade
    .forUser(userId)
    .foods()
    .on(today)
    .meal(meal)
    .addText(foodText);

  console.log(`✓ Logged ${result.foodName} to ${meal}`);
  console.log(`  ${result.nutrition.calories} cal | P: ${result.nutrition.protein}g | C: ${result.nutrition.carbs}g | F: ${result.nutrition.fat}g`);
}

async function addRun(args: string[]) {
  if (args.length < 2) {
    console.log('Usage: healthhub add-run <distance> <duration-minutes> [unit]');
    console.log('Example: healthhub add-run 5 30 km');
    return;
  }

  const distance = parseFloat(args[0]);
  const duration = parseFloat(args[1]);
  const unit = (args[2] as 'km' | 'mi') || 'km';

  const result = await facade
    .forUser(userId)
    .runs()
    .distance(distance, unit)
    .duration(duration)
    .save();

  console.log(`✓ Logged ${distance}${unit} run in ${duration} minutes`);
  console.log(`  Pace: ${result.pace}`);
}

async function startFast(args: string[]) {
  const label = args.join(' ') || undefined;

  const result = await facade
    .forUser(userId)
    .fasting()
    .start(label);

  console.log(`✓ Fast started at ${new Date(result.startedAt).toLocaleTimeString()}`);
  if (label) {
    console.log(`  Label: ${label}`);
  }
}

async function endFast() {
  const result = await facade
    .forUser(userId)
    .fasting()
    .end();

  console.log(`✓ Fast ended`);
  console.log(`  Duration: ${result.durationHours?.toFixed(1)} hours`);
}

async function getCalories(args: string[]) {
  const date = args[0] || new Date().toISOString().split('T')[0];

  const result = await facade
    .forUser(userId)
    .insights()
    .caloriesOn(date);

  console.log(`📊 Nutrition for ${date}`);
  console.log(`  Total: ${result.kcal} calories`);
  console.log(`  Protein: ${result.macros.protein}g`);
  console.log(`  Carbs: ${result.macros.carbs}g`);
  console.log(`  Fat: ${result.macros.fat}g`);
  console.log(`\n  ${result.entries.length} meal(s) logged`);
}

async function getPR(args: string[]) {
  if (args.length < 1) {
    console.log('Usage: healthhub pr <exercise>');
    console.log('Example: healthhub pr "bench press"');
    return;
  }

  const exercise = args.join(' ');

  const result = await facade
    .forUser(userId)
    .insights()
    .lastPR(exercise, { kind: 'est_1rm' });

  if (!result) {
    console.log(`No PR found for ${exercise}`);
    return;
  }

  console.log(`🏆 PR for ${result.exercise.name}`);
  console.log(`  Estimated 1RM: ${result.value}${result.unit}`);
  console.log(`  Date: ${new Date(result.performedAt).toLocaleDateString()}`);
}

async function getFastStatus() {
  const result = await facade
    .forUser(userId)
    .insights()
    .fastStatus();

  if (result.isActive) {
    console.log('⏱️  Active fast');
    console.log(`  Elapsed: ${result.current?.elapsedHours.toFixed(1)} hours`);
    console.log(`  Started: ${new Date(result.current?.startedAt || '').toLocaleString()}`);
  } else {
    console.log('No active fast');
  }

  if (result.recentFasts.length > 0) {
    console.log(`\n📜 Recent fasts:`);
    result.recentFasts.slice(0, 5).forEach((f: any) => {
      console.log(`  ${f.durationHours.toFixed(1)}h - ${new Date(f.startedAt).toLocaleDateString()}`);
    });
  }
}

function showHelp() {
  console.log(`
🏋️  Stateless Fitness Hub CLI

WORKOUT COMMANDS:
  add-set <exercise> <reps> [weight] [unit]
      Log a workout set
      Example: healthhub add-set "bench press" 10 135 lb

NUTRITION COMMANDS:
  add-food <meal> <food-description>
      Log food intake (meal: breakfast/lunch/dinner/snack)
      Example: healthhub add-food breakfast "100g chicken breast"

  calories [date]
      Show calorie/macro totals for date (defaults to today)
      Example: healthhub calories 2025-01-01

CARDIO COMMANDS:
  add-run <distance> <duration-minutes> [unit]
      Log a run (unit: km or mi, defaults to km)
      Example: healthhub add-run 5 30 km

FASTING COMMANDS:
  start-fast [label]
      Start a fasting session
      Example: healthhub start-fast "16:8 fast"

  end-fast
      End the current fasting session

  fast-status
      Check current fasting status

INSIGHTS COMMANDS:
  pr <exercise>
      Get personal record (estimated 1RM)
      Example: healthhub pr "deadlift"

GENERAL:
  help
      Show this help message
`);
}

main();
