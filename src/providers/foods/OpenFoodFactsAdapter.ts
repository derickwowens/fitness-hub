import { BaseAdapter } from '../base/BaseAdapter.js';
import { FoodDataProvider } from './FoodProvider.js';
import { FoodCandidate, NutritionFacts } from '../../domain/types/index.js';

export class OpenFoodFactsAdapter extends BaseAdapter implements FoodDataProvider {
  private baseUrl = 'https://world.openfoodfacts.org/api/v2';

  async search(query: string, opts?: { limit?: number }): Promise<FoodCandidate[]> {
    const cacheKey = `search:${query}:${opts?.limit || 10}`;
    return this.fetchWithCache(cacheKey, async () => {
      const url = `${this.baseUrl}/search?search_terms=${encodeURIComponent(query)}&page_size=${opts?.limit || 10}&json=true`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`OpenFoodFacts API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapFoods(data.products || []);
    });
  }

  async getNutritionForPortion(
    foodId: string,
    portion: { qty: number; unit: string }
  ): Promise<NutritionFacts> {
    const cacheKey = `nutrition:${foodId}:${portion.qty}:${portion.unit}`;
    return this.fetchWithCache(cacheKey, async () => {
      const url = `${this.baseUrl}/product/${foodId}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`OpenFoodFacts API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.calculateNutrition(data.product, portion);
    });
  }

  private mapFoods(products: any[]): FoodCandidate[] {
    return products.map(p => ({
      id: p.code || p._id,
      name: p.product_name || p.product_name_en,
      provider: 'openfoodfacts',
      servings: p.serving_size ? [{
        label: p.serving_size,
        quantity: parseFloat(p.serving_size) || 100,
        unit: 'g',
        gramsEquivalent: parseFloat(p.serving_size) || 100,
      }] : [{ label: '100g', quantity: 100, unit: 'g', gramsEquivalent: 100 }],
      brandOwner: p.brands,
    }));
  }

  private calculateNutrition(product: any, portion: { qty: number; unit: string }): NutritionFacts {
    const nutriments = product.nutriments || {};

    let grams = portion.qty;
    if (portion.unit === 'oz') grams = portion.qty * 28.35;

    const multiplier = grams / 100;

    return {
      foodId: product.code || product._id,
      provider: 'openfoodfacts',
      foodName: product.product_name || product.product_name_en,
      portion: { quantity: portion.qty, unit: portion.unit },
      calories: Math.round((nutriments['energy-kcal_100g'] || 0) * multiplier),
      protein: Math.round((nutriments.proteins_100g || 0) * multiplier * 10) / 10,
      carbs: Math.round((nutriments.carbohydrates_100g || 0) * multiplier * 10) / 10,
      fat: Math.round((nutriments.fat_100g || 0) * multiplier * 10) / 10,
      fiber: Math.round((nutriments.fiber_100g || 0) * multiplier * 10) / 10,
      sugar: Math.round((nutriments.sugars_100g || 0) * multiplier * 10) / 10,
      sodium: Math.round((nutriments.sodium_100g || 0) * multiplier * 1000),
    };
  }
}
