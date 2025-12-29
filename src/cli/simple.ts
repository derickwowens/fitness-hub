#!/usr/bin/env node
import { config } from 'dotenv';
import { HealthHubFacade } from '../domain/facade/SimpleFacade.js';
import { ExerciseDBAdapter } from '../providers/exercises/ExerciseDBAdapter.js';
import { WgerAdapter } from '../providers/exercises/WgerAdapter.js';
import { USDAAdapter } from '../providers/foods/USDAAdapter.js';
import { OpenFoodFactsAdapter } from '../providers/foods/OpenFoodFactsAdapter.js';
import { StravaAdapter } from '../providers/fitness/StravaAdapter.js';
import { ChronometerAdapter } from '../providers/fitness/ChronometerAdapter.js';
import { MyFitnessPalAdapter } from '../providers/fitness/MyFitnessPalAdapter.js';
import { GoogleSheetsAdapter } from '../providers/fitness/GoogleSheetsAdapter.js';
import { FitbitAdapter } from '../providers/fitness/FitbitAdapter.js';
import { TrainingPeaksAdapter } from '../providers/fitness/TrainingPeaksAdapter.js';
import { LoseItAdapter } from '../providers/fitness/LoseItAdapter.js';
import { NutritionixAdapter } from '../providers/fitness/NutritionixAdapter.js';

config();

const exerciseProviders = [
  new ExerciseDBAdapter(process.env.EXERCISEDB_API_KEY),
  new WgerAdapter(),
];

const foodProviders = [
  new USDAAdapter(process.env.USDA_API_KEY),
  new OpenFoodFactsAdapter(),
];

const stravaAdapter = process.env.STRAVA_ACCESS_TOKEN 
  ? new StravaAdapter(process.env.STRAVA_ACCESS_TOKEN)
  : undefined;

const chronometerAdapter = process.env.CRONOMETER_API_KEY
  ? new ChronometerAdapter(process.env.CRONOMETER_API_KEY)
  : undefined;

const myFitnessPalAdapter = process.env.MFP_ACCESS_TOKEN
  ? new MyFitnessPalAdapter(process.env.MFP_ACCESS_TOKEN)
  : undefined;

const googleSheetsAdapter = process.env.GOOGLE_SHEETS_TOKEN
  ? new GoogleSheetsAdapter(process.env.GOOGLE_SHEETS_TOKEN, process.env.GOOGLE_SHEETS_ID)
  : undefined;

const fitbitAdapter = process.env.FITBIT_ACCESS_TOKEN
  ? new FitbitAdapter(process.env.FITBIT_ACCESS_TOKEN)
  : undefined;

const trainingPeaksAdapter = process.env.TRAININGPEAKS_ACCESS_TOKEN
  ? new TrainingPeaksAdapter(process.env.TRAININGPEAKS_ACCESS_TOKEN)
  : undefined;

const loseItAdapter = process.env.LOSEIT_ACCESS_TOKEN
  ? new LoseItAdapter(process.env.LOSEIT_ACCESS_TOKEN)
  : undefined;

const nutritionixAdapter = (process.env.NUTRITIONIX_APP_ID && process.env.NUTRITIONIX_API_KEY)
  ? new NutritionixAdapter(process.env.NUTRITIONIX_APP_ID, process.env.NUTRITIONIX_API_KEY)
  : undefined;

const facade = new HealthHubFacade(
  exerciseProviders,
  foodProviders,
  stravaAdapter,
  chronometerAdapter,
  myFitnessPalAdapter,
  googleSheetsAdapter,
  fitbitAdapter,
  trainingPeaksAdapter,
  loseItAdapter,
  nutritionixAdapter
);

async function main() {
  const args = process.argv.slice(2);
  const command = args[0];

  try {
    switch (command) {
      case 'search-exercise':
        await searchExercise(args.slice(1));
        break;
      case 'search-food':
        await searchFood(args.slice(1));
        break;
      case 'nutrition':
        await getNutrition(args.slice(1));
        break;
      case 'calc-1rm':
        await calculate1RM(args.slice(1));
        break;
      case 'calc-pace':
        await calculatePace(args.slice(1));
        break;
      case 'calc-fast':
        await calculateFast(args.slice(1));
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

async function searchExercise(args: string[]) {
  if (args.length < 1) {
    console.log('Usage: healthhub search-exercise <query> [muscle] [equipment]');
    console.log('Example: healthhub search-exercise "bench press"');
    console.log('Example: healthhub search-exercise "curl" biceps dumbbell');
    return;
  }

  const query = args[0];
  const muscle = args[1];
  const equipment = args[2];

  console.log(`🔍 Searching for: ${query}...`);
  const results = await facade.searchExercises(query, { muscle, equipment, limit: 5 });

  if (results.length === 0) {
    console.log('No exercises found');
    return;
  }

  console.log(`\nFound ${results.length} exercise(s):\n`);
  results.forEach((ex, i) => {
    console.log(`${i + 1}. ${ex.name}`);
    console.log(`   Provider: ${ex.provider}`);
    if (ex.muscle) console.log(`   Muscle: ${ex.muscle}`);
    if (ex.equipment) console.log(`   Equipment: ${ex.equipment}`);
    if (ex.instructions && ex.instructions.length > 0) {
      console.log(`   Instructions: ${ex.instructions[0]}`);
    }
    console.log();
  });
}

async function searchFood(args: string[]) {
  if (args.length < 1) {
    console.log('Usage: healthhub search-food <query>');
    console.log('Example: healthhub search-food "chicken breast"');
    return;
  }

  const query = args.join(' ');

  console.log(`🔍 Searching for: ${query}...`);
  const results = await facade.searchFoods(query, { limit: 5 });

  if (results.length === 0) {
    console.log('No foods found');
    return;
  }

  console.log(`\nFound ${results.length} food(s):\n`);
  console.log(`💡 Tip: Foundation and SR Legacy foods have the best nutrition data\n`);
  results.forEach((food, i) => {
    console.log(`${i + 1}. ${food.name}`);
    console.log(`   Provider: ${food.provider}`);
    console.log(`   ID: ${food.id}`);
    if (food.servings && food.servings.length > 0) {
      console.log(`   Servings: ${food.servings.map(s => s.label).join(', ')}`);
    }
    console.log();
  });
}

async function getNutrition(args: string[]) {
  if (args.length < 3) {
    console.log('Usage: healthhub nutrition <food-id> <quantity> <unit>');
    console.log('Example: healthhub nutrition usda_chicken_breast 100 g');
    console.log('Tip: Get food ID from search-food command');
    return;
  }

  const foodId = args[0];
  const qty = parseFloat(args[1]);
  const unit = args[2];

  console.log(`📊 Getting nutrition for ${qty}${unit} of ${foodId}...`);
  const nutrition = await facade.getNutrition(foodId, { qty, unit });

  if (!nutrition) {
    console.log('Could not fetch nutrition data');
    return;
  }

  console.log(`\n${nutrition.foodName}`);
  console.log(`Portion: ${nutrition.portion.quantity}${nutrition.portion.unit}`);
  console.log(`\nNutrition Facts:`);
  console.log(`  Calories: ${nutrition.calories} kcal`);
  console.log(`  Protein: ${nutrition.protein}g`);
  console.log(`  Carbs: ${nutrition.carbs}g`);
  console.log(`  Fat: ${nutrition.fat}g`);
  if (nutrition.fiber) console.log(`  Fiber: ${nutrition.fiber}g`);
  if (nutrition.sugar) console.log(`  Sugar: ${nutrition.sugar}g`);
  if (nutrition.sodium) console.log(`  Sodium: ${nutrition.sodium}mg`);
}

async function calculate1RM(args: string[]) {
  if (args.length < 2) {
    console.log('Usage: healthhub calc-1rm <weight> <reps> [unit]');
    console.log('Example: healthhub calc-1rm 135 10 lb');
    return;
  }

  const weight = parseFloat(args[0]);
  const reps = parseInt(args[1]);
  const unit = (args[2] as 'kg' | 'lb') || 'lb';

  const e1rm = facade.calculateEstimated1RM(weight, reps, unit);

  console.log(`\n🏋️  Estimated 1RM Calculator`);
  console.log(`Weight: ${weight}${unit}`);
  console.log(`Reps: ${reps}`);
  console.log(`\nEstimated 1RM: ${e1rm}kg (${Math.round(e1rm * 2.20462)}lb)`);
}

async function calculatePace(args: string[]) {
  if (args.length < 2) {
    console.log('Usage: healthhub calc-pace <distance-km> <duration-minutes>');
    console.log('Example: healthhub calc-pace 5 30');
    return;
  }

  const distance = parseFloat(args[0]);
  const duration = parseFloat(args[1]);

  const pace = facade.calculatePace(duration, distance);

  console.log(`\n🏃 Pace Calculator`);
  console.log(`Distance: ${distance}km`);
  console.log(`Duration: ${duration} minutes`);
  console.log(`\nPace: ${pace}`);
}

async function calculateFast(args: string[]) {
  if (args.length < 1) {
    console.log('Usage: healthhub calc-fast <hours-ago> [ended-hours-ago]');
    console.log('Example: healthhub calc-fast 16        # Started 16 hours ago, still active');
    console.log('Example: healthhub calc-fast 18 2      # Started 18 hours ago, ended 2 hours ago');
    return;
  }

  const hoursAgo = parseFloat(args[0]);
  const endedHoursAgo = args[1] ? parseFloat(args[1]) : undefined;

  const startTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  const endTime = endedHoursAgo ? new Date(Date.now() - endedHoursAgo * 60 * 60 * 1000) : undefined;

  const result = facade.calculateFastingDuration(startTime, endTime);

  console.log(`\n⏱️  Fasting Duration Calculator`);
  console.log(`Started: ${hoursAgo}h ago (${startTime.toLocaleString()})`);
  if (endTime) {
    console.log(`Ended: ${endedHoursAgo}h ago (${endTime.toLocaleString()})`);
  }
  console.log(`\nDuration: ${result.hours} hours`);
  console.log(`Status: ${result.status}`);
}

function showHelp() {
  console.log(`
🏋️  Fitness Hub CLI (Stateless Mode)

SEARCH COMMANDS:
  search-exercise <query> [muscle] [equipment]
      Search for exercises from ExerciseDB and wger
      Example: healthhub search-exercise "bench press"
      Example: healthhub search-exercise "curl" biceps dumbbell

  search-food <query>
      Search for foods from USDA and OpenFoodFacts
      Example: healthhub search-food "chicken breast"

  nutrition <food-id> <quantity> <unit>
      Get nutrition facts for a specific food and portion
      Example: healthhub nutrition usda_chicken_breast 100 g
      Tip: Get food ID from search-food results

CALCULATOR COMMANDS:
  calc-1rm <weight> <reps> [unit]
      Calculate estimated 1 rep max
      Example: healthhub calc-1rm 135 10 lb

  calc-pace <distance-km> <duration-minutes>
      Calculate running pace
      Example: healthhub calc-pace 5 30

  calc-fast <hours-ago> [ended-hours-ago]
      Calculate fasting duration
      Example: healthhub calc-fast 16
      Example: healthhub calc-fast 18 2

GENERAL:
  help
      Show this help message

NOTE: This app is stateless - it only queries external providers.
      No data is stored locally.
`);
}

main();
