import { getDatabase } from '../database.js';
import { LoggedSet, Workout } from '../../domain/types/index.js';
import { nanoid } from 'nanoid';

export class WorkoutRepository {
  saveSet(set: Omit<LoggedSet, 'id' | 'createdAt'>, idempotencyKey?: string): LoggedSet {
    const db = getDatabase();
    
    if (idempotencyKey) {
      const existing = db.prepare(
        'SELECT * FROM sets WHERE idempotency_key = ?'
      ).get(idempotencyKey) as any;
      
      if (existing) {
        return this.mapSet(existing);
      }
    }

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO sets (
        id, user_id, workout_id, exercise_provider, exercise_provider_id,
        exercise_name, reps, weight, weight_unit, rpe, performed_at, created_at,
        idempotency_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      set.userId,
      set.workoutId,
      set.exerciseProvider,
      set.exerciseProviderId,
      set.exerciseName,
      set.reps,
      set.weight || null,
      set.weightUnit || null,
      set.rpe || null,
      set.performedAt,
      now,
      idempotencyKey || null
    );

    return {
      ...set,
      id,
      createdAt: now,
    };
  }

  ensureWorkout(userId: string, date: string): string {
    const db = getDatabase();
    
    const existing = db.prepare(
      'SELECT id FROM workouts WHERE user_id = ? AND date = ?'
    ).get(userId, date) as any;

    if (existing) return existing.id;

    const id = nanoid();
    db.prepare(`
      INSERT INTO workouts (id, user_id, date) VALUES (?, ?, ?)
    `).run(id, userId, date);

    return id;
  }

  getWorkout(userId: string, date: string): Workout | null {
    const db = getDatabase();
    
    const workout = db.prepare(
      'SELECT * FROM workouts WHERE user_id = ? AND date = ?'
    ).get(userId, date) as any;

    if (!workout) return null;

    const sets = db.prepare(
      'SELECT * FROM sets WHERE workout_id = ? ORDER BY performed_at'
    ).all(workout.id) as any[];

    return {
      id: workout.id,
      userId: workout.user_id,
      date: workout.date,
      sets: sets.map(s => this.mapSet(s)),
      createdAt: workout.created_at,
    };
  }

  getSetsForExercise(
    userId: string,
    exerciseProvider: string,
    exerciseProviderId: string,
    opts?: { windowISO?: string }
  ): LoggedSet[] {
    const db = getDatabase();
    
    let query = `
      SELECT * FROM sets
      WHERE user_id = ? AND exercise_provider = ? AND exercise_provider_id = ?
    `;
    const params: any[] = [userId, exerciseProvider, exerciseProviderId];

    if (opts?.windowISO) {
      query += ' AND performed_at >= ?';
      params.push(opts.windowISO);
    }

    query += ' ORDER BY performed_at DESC';

    const rows = db.prepare(query).all(...params) as any[];
    return rows.map(r => this.mapSet(r));
  }

  private mapSet(row: any): LoggedSet {
    return {
      id: row.id,
      userId: row.user_id,
      workoutId: row.workout_id,
      exerciseProvider: row.exercise_provider,
      exerciseProviderId: row.exercise_provider_id,
      exerciseName: row.exercise_name,
      reps: row.reps,
      weight: row.weight,
      weightUnit: row.weight_unit,
      rpe: row.rpe,
      performedAt: row.performed_at,
      createdAt: row.created_at,
    };
  }
}
