import { getDatabase } from '../database.js';
import { LoggedRun } from '../../domain/types/index.js';
import { nanoid } from 'nanoid';

export class RunRepository {
  saveRun(run: Omit<LoggedRun, 'id' | 'createdAt' | 'pace'>, idempotencyKey?: string): LoggedRun {
    const db = getDatabase();
    
    if (idempotencyKey) {
      const existing = db.prepare(
        'SELECT * FROM runs WHERE idempotency_key = ?'
      ).get(idempotencyKey) as any;
      
      if (existing) {
        return this.mapRun(existing);
      }
    }

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO runs (
        id, user_id, started_at, duration_minutes, distance_km,
        distance_unit, notes, created_at, idempotency_key
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      run.userId,
      run.startedAt,
      run.durationMinutes,
      run.distanceKm,
      run.distanceUnit,
      run.notes || null,
      now,
      idempotencyKey || null
    );

    return {
      ...run,
      id,
      createdAt: now,
      pace: this.calculatePace(run.durationMinutes, run.distanceKm),
    };
  }

  getRecentRuns(userId: string, limit = 10): LoggedRun[] {
    const db = getDatabase();
    
    const rows = db.prepare(`
      SELECT * FROM runs
      WHERE user_id = ?
      ORDER BY started_at DESC
      LIMIT ?
    `).all(userId, limit) as any[];

    return rows.map(r => this.mapRun(r));
  }

  private mapRun(row: any): LoggedRun {
    return {
      id: row.id,
      userId: row.user_id,
      startedAt: row.started_at,
      durationMinutes: row.duration_minutes,
      distanceKm: row.distance_km,
      distanceUnit: row.distance_unit,
      notes: row.notes,
      createdAt: row.created_at,
      pace: this.calculatePace(row.duration_minutes, row.distance_km),
    };
  }

  private calculatePace(durationMin: number, distanceKm: number): string {
    const paceMin = durationMin / distanceKm;
    const min = Math.floor(paceMin);
    const sec = Math.round((paceMin - min) * 60);
    return `${min}:${sec.toString().padStart(2, '0')} /km`;
  }
}
