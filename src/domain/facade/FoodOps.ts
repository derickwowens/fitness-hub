import { LoggedFood } from '../types/index.js';
import { FoodDataProvider } from '../../providers/foods/FoodProvider.js';
import { FoodRepository } from '../../persistence/repositories/FoodRepository.js';
import { EventRepository } from '../../persistence/repositories/EventRepository.js';

type Repositories = {
  food: FoodRepository;
  event: EventRepository;
};

export class FoodOps {
  private targetDate?: string;
  private targetMeal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';

  constructor(
    private userId: string,
    private foodProviders: FoodDataProvider[],
    private repos: Repositories
  ) {}

  on(dateISO: string): this {
    this.targetDate = dateISO;
    return this;
  }

  meal(meal: 'breakfast' | 'lunch' | 'dinner' | 'snack'): this {
    this.targetMeal = meal;
    return this;
  }

  async addText(portionAndName: string, idempotencyKey?: string): Promise<LoggedFood> {
    if (!this.targetDate) {
      this.targetDate = new Date().toISOString().split('T')[0];
    }
    if (!this.targetMeal) {
      throw new Error('Must specify meal with .meal()');
    }

    const parsed = this.parseFood(portionAndName);
    const { food, nutrition } = await this.resolveFood(parsed.name, parsed.portion);

    const loggedFood = this.repos.food.saveFood(
      {
        userId: this.userId,
        date: this.targetDate,
        meal: this.targetMeal,
        foodProvider: food.provider,
        foodProviderId: food.id,
        foodName: food.name,
        portion: `${parsed.portion.qty} ${parsed.portion.unit}`,
        nutrition,
        loggedAt: new Date().toISOString(),
      },
      idempotencyKey
    );

    this.repos.event.emit({
      eventType: 'FoodLogged',
      userId: this.userId,
      entityId: loggedFood.id,
      payload: { food: loggedFood },
    });

    return loggedFood;
  }

  private parseFood(text: string): {
    name: string;
    portion: { qty: number; unit: string };
  } {
    const match = text.match(/^(\d+(?:\.\d+)?)\s*([a-z]+)\s+(.+)$/i);
    if (match) {
      return {
        portion: { qty: parseFloat(match[1]), unit: match[2] },
        name: match[3],
      };
    }

    return {
      portion: { qty: 1, unit: 'serving' },
      name: text,
    };
  }

  private async resolveFood(
    name: string,
    portion: { qty: number; unit: string }
  ): Promise<{ food: any; nutrition: any }> {
    for (const provider of this.foodProviders) {
      try {
        const results = await provider.search(name, { limit: 1 });
        if (results.length > 0) {
          const food = results[0];
          const nutrition = await provider.getNutritionForPortion(food.id, portion);
          return { food, nutrition };
        }
      } catch (err) {
        console.warn(`Provider ${provider.constructor.name} failed:`, err);
      }
    }

    throw new Error(`Could not resolve food: ${name}`);
  }
}
