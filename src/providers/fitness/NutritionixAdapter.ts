import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export class NutritionixAdapter extends BaseAdapter {
  private appId?: string;
  private apiKey?: string;
  private baseUrl = 'https://trackapi.nutritionix.com/v2';

  constructor(appId?: string, apiKey?: string) {
    super();
    this.appId = appId;
    this.apiKey = apiKey;
  }

  async logFood(params: {
    food_name: string;
    nutrition: NutritionFacts;
    meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    date?: string;
  }): Promise<{ success: boolean; log_id?: string }> {
    if (!this.appId || !this.apiKey) {
      throw new Error('Nutritionix credentials not configured. Set NUTRITIONIX_APP_ID and NUTRITIONIX_API_KEY');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const foodData = {
      query: params.food_name,
      num_servings: params.nutrition.portion.quantity,
      meal_type: this.mapMealType(params.meal_type),
      consumed_at: `${date}T12:00:00Z`,
      // Include nutrition data
      nf_calories: Math.round(params.nutrition.calories),
      nf_total_fat: Math.round(params.nutrition.fat),
      nf_saturated_fat: 0,
      nf_cholesterol: 0,
      nf_sodium: params.nutrition.sodium ? Math.round(params.nutrition.sodium) : 0,
      nf_total_carbohydrate: Math.round(params.nutrition.carbs),
      nf_dietary_fiber: params.nutrition.fiber ? Math.round(params.nutrition.fiber) : 0,
      nf_sugars: params.nutrition.sugar ? Math.round(params.nutrition.sugar) : 0,
      nf_protein: Math.round(params.nutrition.protein),
    };

    const response = await fetch(`${this.baseUrl}/natural/nutrients`, {
      method: 'POST',
      headers: {
        'x-app-id': this.appId,
        'x-app-key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(foodData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Nutritionix API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      log_id: data.foods?.[0]?.nix_item_id,
    };
  }

  async logExercise(params: {
    exercise_name: string;
    duration_minutes: number;
    date?: string;
  }): Promise<{ success: boolean; log_id?: string }> {
    if (!this.appId || !this.apiKey) {
      throw new Error('Nutritionix credentials not configured');
    }

    const date = params.date || new Date().toISOString().split('T')[0];

    const exerciseData = {
      query: `${params.duration_minutes} minutes ${params.exercise_name}`,
      date: date,
    };

    const response = await fetch(`${this.baseUrl}/natural/exercise`, {
      method: 'POST',
      headers: {
        'x-app-id': this.appId,
        'x-app-key': this.apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(exerciseData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Nutritionix API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      log_id: data.exercises?.[0]?.tag_id?.toString(),
    };
  }

  async searchFood(query: string): Promise<Array<{
    food_name: string;
    brand_name?: string;
    serving_qty: number;
    serving_unit: string;
    calories: number;
    photo_url?: string;
  }>> {
    if (!this.appId || !this.apiKey) {
      throw new Error('Nutritionix credentials not configured');
    }

    const response = await fetch(`${this.baseUrl}/search/instant?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        'x-app-id': this.appId,
        'x-app-key': this.apiKey,
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Nutritionix API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    
    // Combine common foods and branded foods
    const commonFoods = (data.common || []).map((food: any) => ({
      food_name: food.food_name,
      serving_qty: food.serving_qty || 1,
      serving_unit: food.serving_unit || 'serving',
      calories: 0, // Need to fetch detailed nutrition
      photo_url: food.photo?.thumb,
    }));

    const brandedFoods = (data.branded || []).slice(0, 10).map((food: any) => ({
      food_name: food.food_name,
      brand_name: food.brand_name,
      serving_qty: food.serving_qty,
      serving_unit: food.serving_unit,
      calories: food.nf_calories,
      photo_url: food.photo?.thumb,
    }));

    return [...commonFoods.slice(0, 5), ...brandedFoods];
  }

  private mapMealType(meal: string): number {
    const mealMap: Record<string, number> = {
      breakfast: 1,
      lunch: 2,
      dinner: 3,
      snack: 4,
    };
    return mealMap[meal] || 4;
  }
}
