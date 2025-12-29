import { ExerciseDataProvider } from '../../providers/exercises/ExerciseProvider.js';
import { FoodDataProvider } from '../../providers/foods/FoodProvider.js';
import { StravaAdapter } from '../../providers/fitness/StravaAdapter.js';
import { ChronometerAdapter } from '../../providers/fitness/ChronometerAdapter.js';
import { MyFitnessPalAdapter } from '../../providers/fitness/MyFitnessPalAdapter.js';
import { GoogleSheetsAdapter } from '../../providers/fitness/GoogleSheetsAdapter.js';
import { FitbitAdapter } from '../../providers/fitness/FitbitAdapter.js';
import { TrainingPeaksAdapter } from '../../providers/fitness/TrainingPeaksAdapter.js';
import { LoseItAdapter } from '../../providers/fitness/LoseItAdapter.js';
import { NutritionixAdapter } from '../../providers/fitness/NutritionixAdapter.js';
import { ExerciseCandidate, FoodCandidate, NutritionFacts } from '../types/index.js';

export class HealthHubFacade {
  constructor(
    private exerciseProviders: ExerciseDataProvider[],
    private foodProviders: FoodDataProvider[],
    private stravaAdapter?: StravaAdapter,
    private chronometerAdapter?: ChronometerAdapter,
    private myFitnessPalAdapter?: MyFitnessPalAdapter,
    private googleSheetsAdapter?: GoogleSheetsAdapter,
    private fitbitAdapter?: FitbitAdapter,
    private trainingPeaksAdapter?: TrainingPeaksAdapter,
    private loseItAdapter?: LoseItAdapter,
    private nutritionixAdapter?: NutritionixAdapter
  ) {}

  // Exercise queries
  async searchExercises(query: string, opts?: {
    muscle?: string;
    equipment?: string;
    limit?: number;
  }): Promise<ExerciseCandidate[]> {
    for (const provider of this.exerciseProviders) {
      try {
        const results = await provider.search(query, opts);
        if (results.length > 0) {
          return results;
        }
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }
    return [];
  }

  async getExercise(id: string): Promise<ExerciseCandidate | null> {
    for (const provider of this.exerciseProviders) {
      try {
        return await provider.get(id);
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }
    return null;
  }

  // Food queries
  async searchFoods(query: string, opts?: { limit?: number }): Promise<FoodCandidate[]> {
    for (const provider of this.foodProviders) {
      try {
        const results = await provider.search(query, opts);
        if (results.length > 0) {
          return results;
        }
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }
    return [];
  }

  async getNutrition(
    foodId: string,
    portion: { qty: number; unit: string }
  ): Promise<NutritionFacts | null> {
    for (const provider of this.foodProviders) {
      try {
        return await provider.getNutritionForPortion(foodId, portion);
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }
    return null;
  }

  // Calculations (stateless utilities)
  calculateEstimated1RM(weight: number, reps: number, unit: 'kg' | 'lb' = 'lb'): number {
    const weightKg = unit === 'lb' ? weight * 0.453592 : weight;
    const e1rm = weightKg * (1 + reps / 30);
    return Math.round(e1rm * 10) / 10;
  }

  calculatePace(durationMinutes: number, distanceKm: number): string {
    const paceMin = durationMinutes / distanceKm;
    const min = Math.floor(paceMin);
    const sec = Math.round((paceMin - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} /km`;
  }

  calculateCalories(meals: Array<{ qty: number; unit: string; nutrition: NutritionFacts }>): {
    total: number;
    protein: number;
    carbs: number;
    fat: number;
  } {
    return meals.reduce(
      (acc, meal) => ({
        total: acc.total + meal.nutrition.calories,
        protein: acc.protein + meal.nutrition.protein,
        carbs: acc.carbs + meal.nutrition.carbs,
        fat: acc.fat + meal.nutrition.fat,
      }),
      { total: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }

  calculateFastingDuration(startTime: Date, endTime?: Date): {
    hours: number;
    status: 'active' | 'completed';
  } {
    const end = endTime || new Date();
    const durationMs = end.getTime() - startTime.getTime();
    const hours = durationMs / (1000 * 60 * 60);

    return {
      hours: Math.round(hours * 10) / 10,
      status: endTime ? 'completed' : 'active',
    };
  }

  // Fitness App Logging (Strava)
  async logWorkoutToStrava(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: 'kg' | 'lb' }>;
    started_at?: string;
  }): Promise<{ id: number; success: boolean }> {
    if (!this.stravaAdapter) {
      throw new Error('Strava adapter not configured');
    }
    return this.stravaAdapter.logStrengthWorkout(params);
  }

  async logRunToStrava(params: {
    distance_km: number;
    duration_minutes: number;
    name?: string;
    started_at?: string;
  }): Promise<{ id: number; success: boolean }> {
    if (!this.stravaAdapter) {
      throw new Error('Strava adapter not configured');
    }
    return this.stravaAdapter.logRun(params);
  }

  // Fitness App Logging (Cronometer)
  async logFoodToCronometer(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    date?: string;
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.chronometerAdapter) {
      throw new Error('Cronometer adapter not configured');
    }

    // Get nutrition facts first
    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    return this.chronometerAdapter.logFood({
      food_name: nutrition.foodName,
      nutrition,
      date: params.date,
      meal: params.meal,
    });
  }

  // Fitness App Logging (MyFitnessPal)
  async logFoodToMyFitnessPal(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    date?: string;
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.myFitnessPalAdapter) {
      throw new Error('MyFitnessPal adapter not configured');
    }

    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    return this.myFitnessPalAdapter.logFood({
      food_name: nutrition.foodName,
      nutrition,
      date: params.date,
      meal: params.meal,
    });
  }

  async logExerciseToMyFitnessPal(params: {
    exercise_name: string;
    duration_minutes: number;
    calories_burned?: number;
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.myFitnessPalAdapter) {
      throw new Error('MyFitnessPal adapter not configured');
    }

    return this.myFitnessPalAdapter.logExercise(params);
  }

  // Google Sheets Logging
  async logWorkoutToSheets(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: 'kg' | 'lb' }>;
    date?: string;
  }): Promise<{ success: boolean }> {
    if (!this.googleSheetsAdapter) {
      throw new Error('Google Sheets adapter not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];
    return this.googleSheetsAdapter.logWorkout({
      date,
      exercise_name: params.exercise_name,
      sets: params.sets,
    });
  }

  async logRunToSheets(params: {
    distance_km: number;
    duration_minutes: number;
    date?: string;
  }): Promise<{ success: boolean }> {
    if (!this.googleSheetsAdapter) {
      throw new Error('Google Sheets adapter not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];
    const pace = this.calculatePace(params.duration_minutes, params.distance_km);

    return this.googleSheetsAdapter.logRun({
      date,
      distance_km: params.distance_km,
      duration_minutes: params.duration_minutes,
      pace,
    });
  }

  async logFoodToSheets(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    date?: string;
    meal?: string;
  }): Promise<{ success: boolean }> {
    if (!this.googleSheetsAdapter) {
      throw new Error('Google Sheets adapter not configured');
    }

    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    const date = params.date || new Date().toISOString().split('T')[0];
    const meal = params.meal || 'snack';

    return this.googleSheetsAdapter.logFood({
      date,
      meal,
      food_name: nutrition.foodName,
      nutrition,
    });
  }

  async initializeGoogleSheets(): Promise<{ success: boolean; spreadsheet_url: string }> {
    if (!this.googleSheetsAdapter) {
      throw new Error('Google Sheets adapter not configured');
    }

    return this.googleSheetsAdapter.initializeSheets();
  }

  // Fitbit Logging
  async logWorkoutToFitbit(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: 'kg' | 'lb' }>;
    date?: string;
  }): Promise<{ success: boolean; activity_log_id?: string }> {
    if (!this.fitbitAdapter) {
      throw new Error('Fitbit adapter not configured');
    }

    return this.fitbitAdapter.logStrengthWorkout(params);
  }

  async logRunToFitbit(params: {
    distance_km: number;
    duration_minutes: number;
    calories?: number;
    date?: string;
  }): Promise<{ success: boolean; activity_log_id?: string }> {
    if (!this.fitbitAdapter) {
      throw new Error('Fitbit adapter not configured');
    }

    return this.fitbitAdapter.logActivity({
      activity_name: 'Run',
      duration_minutes: params.duration_minutes,
      distance_km: params.distance_km,
      calories: params.calories,
      date: params.date,
    });
  }

  async logFoodToFitbit(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    date?: string;
  }): Promise<{ success: boolean; food_log_id?: string }> {
    if (!this.fitbitAdapter) {
      throw new Error('Fitbit adapter not configured');
    }

    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    const mealTypeMap: Record<string, 'Breakfast' | 'Lunch' | 'Dinner' | 'Anytime'> = {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Anytime',
    };

    const mealType = mealTypeMap[params.meal || 'snack'];

    return this.fitbitAdapter.logFood({
      food_name: nutrition.foodName,
      nutrition,
      meal_type: mealType,
      date: params.date,
    });
  }

  async logWeightToFitbit(params: {
    weight: number;
    unit: 'kg' | 'lb';
    date?: string;
  }): Promise<{ success: boolean; weight_log_id?: string }> {
    if (!this.fitbitAdapter) {
      throw new Error('Fitbit adapter not configured');
    }

    const weightKg = params.unit === 'lb' ? params.weight * 0.453592 : params.weight;

    return this.fitbitAdapter.logWeight({
      weight_kg: weightKg,
      date: params.date,
    });
  }

  // TrainingPeaks Logging
  async logWorkoutToTrainingPeaks(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: 'kg' | 'lb' }>;
    date?: string;
  }): Promise<{ success: boolean; workout_id?: string }> {
    if (!this.trainingPeaksAdapter) {
      throw new Error('TrainingPeaks adapter not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    return this.trainingPeaksAdapter.logStrengthWorkout({
      title: params.exercise_name,
      workout_date: date,
      exercises: [{
        name: params.exercise_name,
        sets: params.sets.length,
        reps: params.sets[0].reps,
        weight: params.sets[0].weight,
        weight_unit: params.sets[0].weight_unit,
      }],
    });
  }

  async logRunToTrainingPeaks(params: {
    distance_km: number;
    duration_minutes: number;
    date?: string;
  }): Promise<{ success: boolean; workout_id?: string }> {
    if (!this.trainingPeaksAdapter) {
      throw new Error('TrainingPeaks adapter not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    return this.trainingPeaksAdapter.logCompletedWorkout({
      workout_type: 'run',
      title: 'Run',
      workout_date: date,
      duration_seconds: params.duration_minutes * 60,
      distance_meters: params.distance_km * 1000,
    });
  }

  // Lose It! Logging
  async logFoodToLoseIt(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.loseItAdapter) {
      throw new Error('Lose It! adapter not configured');
    }

    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    return this.loseItAdapter.logFood({
      food_name: nutrition.foodName,
      nutrition,
      meal_type: params.meal || 'snack',
      date: params.date,
    });
  }

  async logWeightToLoseIt(params: {
    weight: number;
    unit: 'kg' | 'lb';
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.loseItAdapter) {
      throw new Error('Lose It! adapter not configured');
    }

    const weightKg = params.unit === 'lb' ? params.weight * 0.453592 : params.weight;

    return this.loseItAdapter.logWeight({
      weight_kg: weightKg,
      date: params.date,
    });
  }

  async logExerciseToLoseIt(params: {
    exercise_name: string;
    duration_minutes: number;
    calories?: number;
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.loseItAdapter) {
      throw new Error('Lose It! adapter not configured');
    }

    return this.loseItAdapter.logExercise({
      exercise_name: params.exercise_name,
      duration_minutes: params.duration_minutes,
      calories_burned: params.calories,
      date: params.date,
    });
  }

  // Nutritionix Logging
  async logFoodToNutritionix(params: {
    food_id: string;
    portion: { qty: number; unit: string };
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    date?: string;
  }): Promise<{ success: boolean; log_id?: string }> {
    if (!this.nutritionixAdapter) {
      throw new Error('Nutritionix adapter not configured');
    }

    const nutrition = await this.getNutrition(params.food_id, params.portion);
    if (!nutrition) {
      throw new Error(`Could not get nutrition facts for food ${params.food_id}`);
    }

    return this.nutritionixAdapter.logFood({
      food_name: nutrition.foodName,
      nutrition,
      meal_type: params.meal || 'snack',
      date: params.date,
    });
  }

  async logExerciseToNutritionix(params: {
    exercise_name: string;
    duration_minutes: number;
    date?: string;
  }): Promise<{ success: boolean; log_id?: string }> {
    if (!this.nutritionixAdapter) {
      throw new Error('Nutritionix adapter not configured');
    }

    return this.nutritionixAdapter.logExercise({
      exercise_name: params.exercise_name,
      duration_minutes: params.duration_minutes,
      date: params.date,
    });
  }
}
