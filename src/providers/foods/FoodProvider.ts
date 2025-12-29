import { FoodCandidate, NutritionFacts } from '../../domain/types/index.js';

export interface FoodDataProvider {
  search(query: string, opts?: { limit?: number }): Promise<FoodCandidate[]>;
  
  getNutritionForPortion(
    foodId: string,
    portion: { qty: number; unit: string }
  ): Promise<NutritionFacts>;
}
