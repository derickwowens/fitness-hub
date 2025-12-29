import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export class FitbitAdapter extends BaseAdapter {
  private accessToken?: string;
  private baseUrl = 'https://api.fitbit.com/1';

  constructor(accessToken?: string) {
    super();
    this.accessToken = accessToken;
  }

  async logActivity(params: {
    activity_name: string;
    duration_minutes: number;
    calories?: number;
    distance_km?: number;
    date?: string;
    start_time?: string;
  }): Promise<{ success: boolean; activity_log_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Fitbit access token not configured. Set FITBIT_ACCESS_TOKEN in config');
    }

    const date = params.date || new Date().toISOString().split('T')[0];
    const startTime = params.start_time || '12:00';

    // Convert duration to milliseconds
    const durationMs = params.duration_minutes * 60 * 1000;

    const response = await fetch(`${this.baseUrl}/user/-/activities.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        activityName: params.activity_name,
        manualCalories: (params.calories || 0).toString(),
        startTime: startTime,
        durationMillis: durationMs.toString(),
        date: date,
        distance: params.distance_km ? (params.distance_km * 1000).toString() : '0',
        distanceUnit: 'Meter',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      activity_log_id: data.activityLog?.logId?.toString(),
    };
  }

  async logStrengthWorkout(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: string }>;
    date?: string;
  }): Promise<{ success: boolean; activity_log_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Fitbit access token not configured');
    }

    // Estimate duration: 2 minutes per set
    const durationMinutes = params.sets.length * 2;

    // Build description with set details
    const description = params.sets
      .map((set, i) => `Set ${i + 1}: ${set.reps} reps @ ${set.weight}${set.weight_unit}`)
      .join(', ');

    // Log as "Weight Training" activity
    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/user/-/activities.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        activityName: `${params.exercise_name} - Strength Training`,
        manualCalories: '0',
        startTime: '12:00',
        durationMillis: (durationMinutes * 60 * 1000).toString(),
        date: date,
        distance: '0',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      activity_log_id: data.activityLog?.logId?.toString(),
    };
  }

  async logFood(params: {
    food_name: string;
    nutrition: NutritionFacts;
    meal_type: 'Breakfast' | 'Morning Snack' | 'Lunch' | 'Afternoon Snack' | 'Dinner' | 'Anytime';
    date?: string;
  }): Promise<{ success: boolean; food_log_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Fitbit access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    // Create custom food entry
    const response = await fetch(`${this.baseUrl}/user/-/foods/log.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        foodName: params.food_name,
        mealTypeId: this.getMealTypeId(params.meal_type).toString(),
        unitId: '304', // Gram
        amount: params.nutrition.portion.quantity.toString(),
        date: date,
        calories: Math.round(params.nutrition.calories).toString(),
        protein: Math.round(params.nutrition.protein).toString(),
        carbs: Math.round(params.nutrition.carbs).toString(),
        fat: Math.round(params.nutrition.fat).toString(),
        sodium: params.nutrition.sodium ? Math.round(params.nutrition.sodium).toString() : '0',
        fiber: params.nutrition.fiber ? Math.round(params.nutrition.fiber).toString() : '0',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      food_log_id: data.foodLog?.logId?.toString(),
    };
  }

  async logWeight(params: {
    weight_kg: number;
    date?: string;
  }): Promise<{ success: boolean; weight_log_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Fitbit access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/user/-/body/log/weight.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        weight: params.weight_kg.toString(),
        date: date,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      weight_log_id: data.weightLog?.logId?.toString(),
    };
  }

  async logWater(params: {
    amount_ml: number;
    date?: string;
  }): Promise<{ success: boolean; water_log_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Fitbit access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/user/-/foods/log/water.json`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        amount: params.amount_ml.toString(),
        date: date,
        unit: 'ml',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Fitbit API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      water_log_id: data.waterLog?.logId?.toString(),
    };
  }

  private getMealTypeId(mealType: string): number {
    const mealMap: Record<string, number> = {
      'Breakfast': 1,
      'Morning Snack': 2,
      'Lunch': 3,
      'Afternoon Snack': 4,
      'Dinner': 5,
      'Anytime': 7,
    };
    return mealMap[mealType] || 7;
  }
}
