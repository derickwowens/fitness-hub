import { getDatabase } from '../database.js';
import { LoggedFood } from '../../domain/types/index.js';
import { nanoid } from 'nanoid';

export class FoodRepository {
  saveFood(food: Omit<LoggedFood, 'id' | 'createdAt'>, idempotencyKey?: string): LoggedFood {
    const db = getDatabase();
    
    if (idempotencyKey) {
      const existing = db.prepare(
        'SELECT * FROM nutrition_entries WHERE idempotency_key = ?'
      ).get(idempotencyKey) as any;
      
      if (existing) {
        return this.mapFood(existing);
      }
    }

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO nutrition_entries (
        id, user_id, date, meal, food_provider, food_provider_id,
        food_name, portion, calories, protein, carbs, fat, logged_at,
        created_at, idempotency_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      food.userId,
      food.date,
      food.meal,
      food.foodProvider,
      food.foodProviderId,
      food.foodName,
      food.portion,
      food.nutrition.calories,
      food.nutrition.protein,
      food.nutrition.carbs,
      food.nutrition.fat,
      food.loggedAt,
      now,
      idempotencyKey || null
    );

    return {
      ...food,
      id,
      createdAt: now,
    };
  }

  getFoodsForDate(userId: string, date: string): LoggedFood[] {
    const db = getDatabase();
    
    const rows = db.prepare(`
      SELECT * FROM nutrition_entries
      WHERE user_id = ? AND date = ?
      ORDER BY logged_at
    `).all(userId, date) as any[];

    return rows.map(r => this.mapFood(r));
  }

  private mapFood(row: any): LoggedFood {
    return {
      id: row.id,
      userId: row.user_id,
      date: row.date,
      meal: row.meal,
      foodProvider: row.food_provider,
      foodProviderId: row.food_provider_id,
      foodName: row.food_name,
      portion: row.portion,
      nutrition: {
        foodId: row.food_provider_id,
        provider: row.food_provider,
        foodName: row.food_name,
        portion: { quantity: 0, unit: '' },
        calories: row.calories,
        protein: row.protein,
        carbs: row.carbs,
        fat: row.fat,
      },
      loggedAt: row.logged_at,
      createdAt: row.created_at,
    };
  }
}
