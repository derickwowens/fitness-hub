import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export interface MyFitnessPalFoodEntry {
  food_name: string;
  meal_name: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbohydrates: number;
  fat: number;
  date: string; // YYYY-MM-DD
}

export class MyFitnessPalAdapter extends BaseAdapter {
  private accessToken?: string;
  private baseUrl = 'https://api.myfitnesspal.com/v2';

  constructor(accessToken?: string) {
    super();
    this.accessToken = accessToken;
  }

  async logFood(params: {
    food_name: string;
    nutrition: NutritionFacts;
    date?: string;
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.accessToken) {
      throw new Error('MyFitnessPal access token not configured. Set MFP_ACCESS_TOKEN in config');
    }

    const date = params.date || new Date().toISOString().split('T')[0];
    const mealName = this.mapMealName(params.meal || 'snack');

    const entry: MyFitnessPalFoodEntry = {
      food_name: params.food_name,
      meal_name: mealName,
      quantity: params.nutrition.portion.quantity,
      unit: params.nutrition.portion.unit,
      calories: params.nutrition.calories,
      protein: params.nutrition.protein,
      carbohydrates: params.nutrition.carbs,
      fat: params.nutrition.fat,
      date,
    };

    const response = await fetch(`${this.baseUrl}/diary/foods`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        'mfp-client-id': 'fitness-hub',
      },
      body: JSON.stringify({ item: entry }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MyFitnessPal API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.item?.id?.toString(),
    };
  }

  async logExercise(params: {
    exercise_name: string;
    duration_minutes: number;
    calories_burned?: number;
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.accessToken) {
      throw new Error('MyFitnessPal access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/diary/exercises`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
        'mfp-client-id': 'fitness-hub',
      },
      body: JSON.stringify({
        item: {
          exercise_name: params.exercise_name,
          duration_minutes: params.duration_minutes,
          calories_burned: params.calories_burned || 0,
          date,
        },
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`MyFitnessPal API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.item?.id?.toString(),
    };
  }

  private mapMealName(meal: string): 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' {
    const mapping: Record<string, 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'> = {
      breakfast: 'Breakfast',
      lunch: 'Lunch',
      dinner: 'Dinner',
      snack: 'Snack',
    };
    return mapping[meal.toLowerCase()] || 'Snack';
  }
}
