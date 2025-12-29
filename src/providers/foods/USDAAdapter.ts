import { BaseAdapter } from '../base/BaseAdapter.js';
import { FoodDataProvider } from './FoodProvider.js';
import { FoodCandidate, NutritionFacts } from '../../domain/types/index.js';

export class USDAAdapter extends BaseAdapter implements FoodDataProvider {
  private apiKey?: string;
  private baseUrl = 'https://api.nal.usda.gov/fdc/v1';

  constructor(apiKey?: string) {
    super();
    this.apiKey = apiKey;
  }

  async search(query: string, opts?: { limit?: number }): Promise<FoodCandidate[]> {
    const cacheKey = `search:${query}:${opts?.limit || 10}`;
    return this.fetchWithCache(cacheKey, async () => {
      if (!this.apiKey) {
        throw new Error('USDA API key not configured. Set USDA_API_KEY in .env');
      }

      // Prioritize Foundation and SR Legacy foods (better nutrition data)
      const url = `${this.baseUrl}/foods/search?query=${encodeURIComponent(query)}&dataType=Foundation,SR%20Legacy&pageSize=${opts?.limit || 10}`;
      const response = await fetch(url, {
        headers: {
          'X-Api-Key': this.apiKey
        }
      });

      if (!response.ok) {
        throw new Error(`USDA API error: ${response.statusText}`);
      }

      const data = await response.json() as any;
      const foods = this.mapFoods(data.foods || []);
      
      // If no Foundation/SR Legacy foods found, try all types
      if (foods.length === 0) {
        const fallbackUrl = `${this.baseUrl}/foods/search?query=${encodeURIComponent(query)}&pageSize=${opts?.limit || 10}`;
        const fallbackResponse = await fetch(fallbackUrl, {
          headers: {
            'X-Api-Key': this.apiKey
          }
        });
        
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json() as any;
          return this.mapFoods(fallbackData.foods || []);
        }
      }
      
      return foods;
    });
  }

  async getNutritionForPortion(
    foodId: string,
    portion: { qty: number; unit: string }
  ): Promise<NutritionFacts> {
    const cacheKey = `nutrition:${foodId}:${portion.qty}:${portion.unit}`;
    return this.fetchWithCache(cacheKey, async () => {
      if (!this.apiKey) {
        throw new Error('USDA API key not configured');
      }

      const url = `${this.baseUrl}/food/${foodId}`;
      const response = await fetch(url, {
        headers: {
          'X-Api-Key': this.apiKey
        }
      });

      if (!response.ok) {
        throw new Error(`USDA API error: ${response.statusText}`);
      }

      const food = await response.json();
      return this.calculateNutrition(food, portion);
    });
  }

  private mapFoods(foods: any[]): FoodCandidate[] {
    return foods.map(f => {
      const dataType = f.dataType || 'Unknown';
      const displayName = f.brandOwner 
        ? `${f.description} (${dataType}${f.brandOwner ? ` - ${f.brandOwner}` : ''})`
        : `${f.description} (${dataType})`;
      
      return {
        id: f.fdcId.toString(),
        name: displayName,
        provider: 'usda',
        servings: f.foodPortions?.map((p: any) => ({
          label: p.portionDescription || `${p.amount}${p.modifier}`,
          quantity: p.gramWeight || p.amount,
          unit: 'g',
          gramsEquivalent: p.gramWeight,
        })) || [{ label: '100g', quantity: 100, unit: 'g', gramsEquivalent: 100 }],
        brandOwner: dataType,
      };
    });
  }

  private calculateNutrition(food: any, portion: { qty: number; unit: string }): NutritionFacts {
    const nutrients = food.foodNutrients || [];
    
    // Handle different USDA data structures (Foundation vs SR Legacy vs Branded)
    const findNutrient = (id: number) => {
      const nutrient = nutrients.find((n: any) => n.nutrient?.id === id || n.nutrientId === id);
      if (!nutrient) return 0;
      // Try different possible field names for amount
      return nutrient.amount || nutrient.value || 0;
    };

    let grams = portion.qty;
    if (portion.unit === 'oz') grams = portion.qty * 28.35;

    const multiplier = grams / 100;

    // Get raw macro values
    let calories = findNutrient(1008);
    let protein = findNutrient(1003);
    let carbs = findNutrient(1005);
    let fat = findNutrient(1004);
    
    // SMART FALLBACK: If we have ANY macros, calculate missing values
    const hasMacroData = protein > 0 || carbs > 0 || fat > 0 || calories > 0;
    
    if (hasMacroData) {
      // If calories is 0 but we have macros, calculate from macros (4-4-9 rule)
      if (calories === 0 && (protein > 0 || carbs > 0 || fat > 0)) {
        calories = protein * 4 + carbs * 4 + fat * 9;
      }
      
      // If any macro is 0 but we have calories and other macros, estimate it
      const knownMacroCalories = protein * 4 + carbs * 4 + fat * 9;
      const missingCalories = calories - knownMacroCalories;
      
      // If there are unaccounted calories and one macro is missing, try to estimate
      if (missingCalories > 10) {
        if (protein === 0 && (carbs > 0 || fat > 0)) {
          // Assume missing calories are protein
          protein = missingCalories / 4;
        } else if (carbs === 0 && (protein > 0 || fat > 0)) {
          // Assume missing calories are carbs
          carbs = missingCalories / 4;
        } else if (fat === 0 && (protein > 0 || carbs > 0)) {
          // Assume missing calories are fat
          fat = missingCalories / 9;
        }
      }
      
      // Recalculate calories from final macro values to ensure consistency
      calories = protein * 4 + carbs * 4 + fat * 9;
    }

    return {
      foodId: food.fdcId.toString(),
      provider: 'usda',
      foodName: food.description,
      portion: { quantity: portion.qty, unit: portion.unit },
      calories: Math.round(calories * multiplier),
      protein: Math.round(protein * multiplier * 10) / 10,
      carbs: Math.round(carbs * multiplier * 10) / 10,
      fat: Math.round(fat * multiplier * 10) / 10,
      fiber: Math.round(findNutrient(1079) * multiplier * 10) / 10,
      sugar: Math.round(findNutrient(2000) * multiplier * 10) / 10,
      sodium: Math.round(findNutrient(1093) * multiplier),
    };
  }
}
