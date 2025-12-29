import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export interface ChronometerFoodEntry {
  date: string; // YYYY-MM-DD
  food_name: string;
  serving_size: number;
  serving_unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sodium?: number;
}

export class ChronometerAdapter extends BaseAdapter {
  private apiKey?: string;
  private baseUrl = 'https://cronometer.com/api';

  constructor(apiKey?: string) {
    super();
    this.apiKey = apiKey;
  }

  async logFood(params: {
    food_name: string;
    nutrition: NutritionFacts;
    date?: string;
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.apiKey) {
      throw new Error('Cronometer API key not configured. Set CRONOMETER_API_KEY in config');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    // Cronometer API endpoint (note: actual endpoint may vary)
    // This is a placeholder structure - you'll need to verify with Cronometer docs
    const entry: ChronometerFoodEntry = {
      date,
      food_name: params.food_name,
      serving_size: params.nutrition.portion.quantity,
      serving_unit: params.nutrition.portion.unit,
      calories: params.nutrition.calories,
      protein: params.nutrition.protein,
      carbs: params.nutrition.carbs,
      fat: params.nutrition.fat,
      fiber: params.nutrition.fiber,
      sodium: params.nutrition.sodium,
    };

    const response = await fetch(`${this.baseUrl}/foods/diary`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...entry,
        category: params.meal || 'snack',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Cronometer API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.id?.toString(),
    };
  }

  async logCustomFood(params: {
    food_name: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    serving_size: number;
    serving_unit: string;
    date?: string;
    meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  }): Promise<{ success: boolean; entry_id?: string }> {
    if (!this.apiKey) {
      throw new Error('Cronometer API key not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const entry: ChronometerFoodEntry = {
      date,
      food_name: params.food_name,
      serving_size: params.serving_size,
      serving_unit: params.serving_unit,
      calories: params.calories,
      protein: params.protein,
      carbs: params.carbs,
      fat: params.fat,
    };

    const response = await fetch(`${this.baseUrl}/foods/diary`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...entry,
        category: params.meal || 'snack',
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Cronometer API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      entry_id: data.id?.toString(),
    };
  }
}
