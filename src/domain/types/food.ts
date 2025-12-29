export type FoodCandidate = {
  id: string;
  name: string;
  provider: string;
  servings?: FoodServing[];
  brandOwner?: string;
};

export type FoodServing = {
  label: string;
  quantity: number;
  unit: string;
  gramsEquivalent?: number;
};

export type NutritionFacts = {
  foodId: string;
  provider: string;
  foodName: string;
  portion: {
    quantity: number;
    unit: string;
  };
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
};

export type LoggedFood = {
  id: string;
  userId: string;
  date: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foodProvider: string;
  foodProviderId: string;
  foodName: string;
  portion: string;
  nutrition: NutritionFacts;
  loggedAt: string;
  createdAt: string;
};

export type MacroTotals = {
  protein: number;
  carbs: number;
  fat: number;
};
