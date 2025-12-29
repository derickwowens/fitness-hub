import { getDatabase } from '../database.js';
import { FastState } from '../../domain/types/index.js';
import { nanoid } from 'nanoid';

export class FastingRepository {
  startFast(userId: string, label?: string, startedAt?: string, idempotencyKey?: string): FastState {
    const db = getDatabase();
    
    if (idempotencyKey) {
      const existing = db.prepare(
        'SELECT * FROM fasts WHERE idempotency_key = ?'
      ).get(idempotencyKey) as any;
      
      if (existing) {
        return this.mapFast(existing);
      }
    }

    const active = this.getActiveFast(userId);
    if (active) {
      throw new Error('Already have an active fast');
    }

    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO fasts (id, user_id, label, started_at, status, created_at, idempotency_key)
      VALUES (?, ?, ?, ?, 'active', ?, ?)
    `).run(id, userId, label || null, startedAt || now, now, idempotencyKey || null);

    return {
      id,
      userId,
      label,
      startedAt: startedAt || now,
      status: 'active',
      createdAt: now,
    };
  }

  endFast(userId: string, endedAt?: string): FastState {
    const db = getDatabase();
    
    const active = this.getActiveFast(userId);
    if (!active) {
      throw new Error('No active fast to end');
    }

    const endTime = endedAt || new Date().toISOString();
    const durationMs = new Date(endTime).getTime() - new Date(active.startedAt).getTime();
    const durationHours = durationMs / (1000 * 60 * 60);

    db.prepare(`
      UPDATE fasts SET status = 'completed', ended_at = ? WHERE id = ?
    `).run(endTime, active.id);

    return {
      ...active,
      endedAt: endTime,
      durationHours,
      status: 'completed',
    };
  }

  getActiveFast(userId: string): FastState | null {
    const db = getDatabase();
    
    const row = db.prepare(`
      SELECT * FROM fasts WHERE user_id = ? AND status = 'active'
    `).get(userId) as any;

    return row ? this.mapFast(row) : null;
  }

  getRecentFasts(userId: string, limit = 10): FastState[] {
    const db = getDatabase();
    
    const rows = db.prepare(`
      SELECT * FROM fasts
      WHERE user_id = ? AND status = 'completed'
      ORDER BY started_at DESC
      LIMIT ?
    `).all(userId, limit) as any[];

    return rows.map(r => this.mapFast(r));
  }

  private mapFast(row: any): FastState {
    const durationHours = row.ended_at
      ? (new Date(row.ended_at).getTime() - new Date(row.started_at).getTime()) / (1000 * 60 * 60)
      : undefined;

    return {
      id: row.id,
      userId: row.user_id,
      label: row.label,
      startedAt: row.started_at,
      endedAt: row.ended_at,
      durationHours,
      status: row.status,
      createdAt: row.created_at,
    };
  }
}
