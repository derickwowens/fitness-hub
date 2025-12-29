import { getDatabase } from '../database.js';
import { nanoid } from 'nanoid';

export type DomainEvent = {
  id: string;
  eventType: string;
  userId: string;
  entityId: string;
  payload: any;
  createdAt: string;
};

export class EventRepository {
  emit(event: Omit<DomainEvent, 'id' | 'createdAt'>): DomainEvent {
    const db = getDatabase();
    
    const id = nanoid();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO events (id, event_type, user_id, entity_id, payload, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, event.eventType, event.userId, event.entityId, JSON.stringify(event.payload), now);

    return {
      ...event,
      id,
      createdAt: now,
    };
  }

  getEventsForUser(userId: string, limit = 50): DomainEvent[] {
    const db = getDatabase();
    
    const rows = db.prepare(`
      SELECT * FROM events
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT ?
    `).all(userId, limit) as any[];

    return rows.map(r => ({
      id: r.id,
      eventType: r.event_type,
      userId: r.user_id,
      entityId: r.entity_id,
      payload: JSON.parse(r.payload),
      createdAt: r.created_at,
    }));
  }
}
