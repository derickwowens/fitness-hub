import { HealthHubFacade } from '../../domain/facade/SimpleFacade.js';

export type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required: string[];
  };
};

export const tools: ToolDefinition[] = [
  {
    name: 'search_exercises',
    description: 'Search for exercises from ExerciseDB and wger',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Exercise name to search' },
        muscle: { type: 'string', description: 'Filter by muscle group' },
        equipment: { type: 'string', description: 'Filter by equipment' },
        limit: { type: 'number', minimum: 1, maximum: 20 },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_foods',
    description: 'Search for foods from USDA and OpenFoodFacts',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Food name to search' },
        limit: { type: 'number', minimum: 1, maximum: 20 },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_nutrition',
    description: 'Get nutrition facts for a specific food and portion',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'calculate_1rm',
    description: 'Calculate estimated 1 rep max from weight and reps',
    inputSchema: {
      type: 'object',
      properties: {
        weight: { type: 'number', minimum: 0 },
        reps: { type: 'number', minimum: 1 },
        unit: { type: 'string', enum: ['kg', 'lb'] },
      },
      required: ['weight', 'reps'],
    },
  },
  {
    name: 'calculate_pace',
    description: 'Calculate running pace from distance and duration',
    inputSchema: {
      type: 'object',
      properties: {
        distance_km: { type: 'number', minimum: 0 },
        duration_minutes: { type: 'number', minimum: 0 },
      },
      required: ['distance_km', 'duration_minutes'],
    },
  },
  {
    name: 'calculate_fasting_duration',
    description: 'Calculate fasting duration from start and optional end time',
    inputSchema: {
      type: 'object',
      properties: {
        started_at: { type: 'string', description: 'ISO timestamp' },
        ended_at: { type: 'string', description: 'ISO timestamp (optional, defaults to now)' },
      },
      required: ['started_at'],
    },
  },
  {
    name: 'log_workout_to_strava',
    description: 'Log a strength training workout to Strava',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string', description: 'Name of the exercise (e.g., "Bench Press")' },
        sets: {
          type: 'array',
          description: 'Array of sets with reps and weight',
          items: {
            type: 'object',
            properties: {
              reps: { type: 'number', minimum: 1 },
              weight: { type: 'number', minimum: 0 },
              weight_unit: { type: 'string', enum: ['kg', 'lb'] },
            },
            required: ['reps', 'weight', 'weight_unit'],
          },
        },
        started_at: { type: 'string', description: 'ISO timestamp (optional, defaults to now)' },
      },
      required: ['exercise_name', 'sets'],
    },
  },
  {
    name: 'log_run_to_strava',
    description: 'Log a run to Strava',
    inputSchema: {
      type: 'object',
      properties: {
        distance_km: { type: 'number', minimum: 0 },
        duration_minutes: { type: 'number', minimum: 0 },
        name: { type: 'string', description: 'Activity name (optional)' },
        started_at: { type: 'string', description: 'ISO timestamp (optional, defaults to now)' },
      },
      required: ['distance_km', 'duration_minutes'],
    },
  },
  {
    name: 'log_food_to_cronometer',
    description: 'Log food to Cronometer nutrition tracker',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional, defaults to today)' },
        meal: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'], description: 'Meal type (optional)' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'log_food_to_myfitnesspal',
    description: 'Log food to MyFitnessPal',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
        meal: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'log_workout_to_sheets',
    description: 'Log a workout to Google Sheets',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string' },
        sets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              reps: { type: 'number' },
              weight: { type: 'number' },
              weight_unit: { type: 'string', enum: ['kg', 'lb'] },
            },
            required: ['reps', 'weight', 'weight_unit'],
          },
        },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['exercise_name', 'sets'],
    },
  },
  {
    name: 'log_run_to_sheets',
    description: 'Log a run to Google Sheets',
    inputSchema: {
      type: 'object',
      properties: {
        distance_km: { type: 'number', minimum: 0 },
        duration_minutes: { type: 'number', minimum: 0 },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['distance_km', 'duration_minutes'],
    },
  },
  {
    name: 'log_food_to_sheets',
    description: 'Log food to Google Sheets',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
        meal: { type: 'string' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'initialize_google_sheets',
    description: 'Create a new Google Sheets fitness tracker with pre-formatted tabs',
    inputSchema: {
      type: 'object',
      properties: {},
      required: [],
    },
  },
  {
    name: 'log_workout_to_fitbit',
    description: 'Log a strength training workout to Fitbit',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string', description: 'Exercise name (e.g., "Bench Press")' },
        sets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              reps: { type: 'number', minimum: 1 },
              weight: { type: 'number', minimum: 0 },
              weight_unit: { type: 'string', enum: ['kg', 'lb'] },
            },
            required: ['reps', 'weight', 'weight_unit'],
          },
        },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['exercise_name', 'sets'],
    },
  },
  {
    name: 'log_run_to_fitbit',
    description: 'Log a run to Fitbit',
    inputSchema: {
      type: 'object',
      properties: {
        distance_km: { type: 'number', minimum: 0 },
        duration_minutes: { type: 'number', minimum: 0 },
        calories: { type: 'number', minimum: 0, description: 'Calories burned (optional)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['distance_km', 'duration_minutes'],
    },
  },
  {
    name: 'log_food_to_fitbit',
    description: 'Log food to Fitbit',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
        meal: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'], description: 'Meal type (optional)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'log_weight_to_fitbit',
    description: 'Log body weight to Fitbit',
    inputSchema: {
      type: 'object',
      properties: {
        weight: { type: 'number', minimum: 0 },
        unit: { type: 'string', enum: ['kg', 'lb'] },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['weight', 'unit'],
    },
  },
  {
    name: 'log_workout_to_trainingpeaks',
    description: 'Log a strength training workout to TrainingPeaks',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string', description: 'Exercise name (e.g., "Bench Press")' },
        sets: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              reps: { type: 'number', minimum: 1 },
              weight: { type: 'number', minimum: 0 },
              weight_unit: { type: 'string', enum: ['kg', 'lb'] },
            },
            required: ['reps', 'weight', 'weight_unit'],
          },
        },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['exercise_name', 'sets'],
    },
  },
  {
    name: 'log_run_to_trainingpeaks',
    description: 'Log a run to TrainingPeaks',
    inputSchema: {
      type: 'object',
      properties: {
        distance_km: { type: 'number', minimum: 0 },
        duration_minutes: { type: 'number', minimum: 0 },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['distance_km', 'duration_minutes'],
    },
  },
  {
    name: 'log_food_to_loseit',
    description: 'Log food to Lose It!',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
        meal: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'], description: 'Meal type (optional)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'log_weight_to_loseit',
    description: 'Log body weight to Lose It!',
    inputSchema: {
      type: 'object',
      properties: {
        weight: { type: 'number', minimum: 0 },
        unit: { type: 'string', enum: ['kg', 'lb'] },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['weight', 'unit'],
    },
  },
  {
    name: 'log_exercise_to_loseit',
    description: 'Log exercise to Lose It!',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string', description: 'Exercise name' },
        duration_minutes: { type: 'number', minimum: 0 },
        calories: { type: 'number', minimum: 0, description: 'Calories burned (optional)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['exercise_name', 'duration_minutes'],
    },
  },
  {
    name: 'log_food_to_nutritionix',
    description: 'Log food to Nutritionix',
    inputSchema: {
      type: 'object',
      properties: {
        food_id: { type: 'string', description: 'Food ID from search results' },
        quantity: { type: 'number', minimum: 0 },
        unit: { type: 'string', description: 'Unit (g, oz, cup, etc.)' },
        meal: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'], description: 'Meal type (optional)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['food_id', 'quantity', 'unit'],
    },
  },
  {
    name: 'log_exercise_to_nutritionix',
    description: 'Log exercise to Nutritionix',
    inputSchema: {
      type: 'object',
      properties: {
        exercise_name: { type: 'string', description: 'Exercise name' },
        duration_minutes: { type: 'number', minimum: 0 },
        date: { type: 'string', description: 'Date in YYYY-MM-DD format (optional)' },
      },
      required: ['exercise_name', 'duration_minutes'],
    },
  },
];

export async function executeTool(
  facade: HealthHubFacade,
  toolName: string,
  args: any
): Promise<any> {
  switch (toolName) {
    case 'search_exercises':
      return await facade.searchExercises(args.query, {
        muscle: args.muscle,
        equipment: args.equipment,
        limit: args.limit || 5,
      });

    case 'search_foods':
      return await facade.searchFoods(args.query, {
        limit: args.limit || 5,
      });

    case 'get_nutrition':
      return await facade.getNutrition(args.food_id, {
        qty: args.quantity,
        unit: args.unit,
      });

    case 'calculate_1rm':
      return {
        weight: args.weight,
        reps: args.reps,
        unit: args.unit || 'lb',
        estimated_1rm_kg: facade.calculateEstimated1RM(args.weight, args.reps, args.unit),
      };

    case 'calculate_pace':
      return {
        distance_km: args.distance_km,
        duration_minutes: args.duration_minutes,
        pace: facade.calculatePace(args.duration_minutes, args.distance_km),
      };

    case 'calculate_fasting_duration':
      const startTime = new Date(args.started_at);
      const endTime = args.ended_at ? new Date(args.ended_at) : undefined;
      return facade.calculateFastingDuration(startTime, endTime);

    case 'log_workout_to_strava':
      return await facade.logWorkoutToStrava({
        exercise_name: args.exercise_name,
        sets: args.sets,
        started_at: args.started_at,
      });

    case 'log_run_to_strava':
      return await facade.logRunToStrava({
        distance_km: args.distance_km,
        duration_minutes: args.duration_minutes,
        name: args.name,
        started_at: args.started_at,
      });

    case 'log_food_to_cronometer':
      return await facade.logFoodToCronometer({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        date: args.date,
        meal: args.meal,
      });

    case 'log_food_to_myfitnesspal':
      return await facade.logFoodToMyFitnessPal({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        date: args.date,
        meal: args.meal,
      });

    case 'log_workout_to_sheets':
      return await facade.logWorkoutToSheets({
        exercise_name: args.exercise_name,
        sets: args.sets,
        date: args.date,
      });

    case 'log_run_to_sheets':
      return await facade.logRunToSheets({
        distance_km: args.distance_km,
        duration_minutes: args.duration_minutes,
        date: args.date,
      });

    case 'log_food_to_sheets':
      return await facade.logFoodToSheets({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        date: args.date,
        meal: args.meal,
      });

    case 'initialize_google_sheets':
      return await facade.initializeGoogleSheets();

    case 'log_workout_to_fitbit':
      return await facade.logWorkoutToFitbit({
        exercise_name: args.exercise_name,
        sets: args.sets,
        date: args.date,
      });

    case 'log_run_to_fitbit':
      return await facade.logRunToFitbit({
        distance_km: args.distance_km,
        duration_minutes: args.duration_minutes,
        calories: args.calories,
        date: args.date,
      });

    case 'log_food_to_fitbit':
      return await facade.logFoodToFitbit({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        meal: args.meal,
        date: args.date,
      });

    case 'log_weight_to_fitbit':
      return await facade.logWeightToFitbit({
        weight: args.weight,
        unit: args.unit,
        date: args.date,
      });

    case 'log_workout_to_trainingpeaks':
      return await facade.logWorkoutToTrainingPeaks({
        exercise_name: args.exercise_name,
        sets: args.sets,
        date: args.date,
      });

    case 'log_run_to_trainingpeaks':
      return await facade.logRunToTrainingPeaks({
        distance_km: args.distance_km,
        duration_minutes: args.duration_minutes,
        date: args.date,
      });

    case 'log_food_to_loseit':
      return await facade.logFoodToLoseIt({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        meal: args.meal,
        date: args.date,
      });

    case 'log_weight_to_loseit':
      return await facade.logWeightToLoseIt({
        weight: args.weight,
        unit: args.unit,
        date: args.date,
      });

    case 'log_exercise_to_loseit':
      return await facade.logExerciseToLoseIt({
        exercise_name: args.exercise_name,
        duration_minutes: args.duration_minutes,
        calories: args.calories,
        date: args.date,
      });

    case 'log_food_to_nutritionix':
      return await facade.logFoodToNutritionix({
        food_id: args.food_id,
        portion: { qty: args.quantity, unit: args.unit },
        meal: args.meal,
        date: args.date,
      });

    case 'log_exercise_to_nutritionix':
      return await facade.logExerciseToNutritionix({
        exercise_name: args.exercise_name,
        duration_minutes: args.duration_minutes,
        date: args.date,
      });

    default:
      throw new Error(`Unknown tool: ${toolName}`);
  }
}
