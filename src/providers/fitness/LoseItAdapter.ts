import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export class LoseItAdapter extends BaseAdapter {
  private accessToken?: string;
  private baseUrl = 'https://api.loseit.com/v1';

  constructor(accessToken?: string) {
    super();
    this.accessToken = accessToken;
  }

  async logFood(params: {
    food_name: string;
    nutrition: NutritionFacts;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Lose It! access token not configured. Set LOSEIT_ACCESS_TOKEN in config');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const foodData = {
      name: params.food_name,
      meal: params.meal_type,
      date: date,
      serving_size: params.nutrition.portion.quantity,
      serving_unit: params.nutrition.portion.unit,
      calories: Math.round(params.nutrition.calories),
      protein: Math.round(params.nutrition.protein),
      carbs: Math.round(params.nutrition.carbs),
      fat: Math.round(params.nutrition.fat),
      fiber: params.nutrition.fiber ? Math.round(params.nutrition.fiber) : 0,
      sodium: params.nutrition.sodium ? Math.round(params.nutrition.sodium) : 0,
      sugar: params.nutrition.sugar ? Math.round(params.nutrition.sugar) : 0,
    };

    const response = await fetch(`${this.baseUrl}/food_entries`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(foodData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Lose It! API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.id?.toString(),
    };
  }

  async logWeight(params: {
    weight_kg: number;
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Lose It! access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/weight_entries`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        weight: params.weight_kg,
        date: date,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Lose It! API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.id?.toString(),
    };
  }

  async logExercise(params: {
    exercise_name: string;
    duration_minutes: number;
    calories_burned?: number;
    date?: string;
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.accessToken) {
      throw new Error('Lose It! access token not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const response = await fetch(`${this.baseUrl}/exercise_entries`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: params.exercise_name,
        duration: params.duration_minutes,
        calories: params.calories_burned || 0,
        date: date,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Lose It! API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.id?.toString(),
    };
  }
}
