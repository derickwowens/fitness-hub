import { DomainEvent } from '../persistence/repositories/EventRepository.js';

type EventHandler = (event: DomainEvent) => void | Promise<void>;

export class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();

  on(eventType: string, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) || [];
    this.handlers.set(eventType, [...existing, handler]);
  }

  async emit(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventType) || [];
    
    await Promise.all(
      handlers.map(handler => 
        Promise.resolve(handler(event)).catch(err => {
          console.error(`EventBus handler error for ${event.eventType}:`, err);
        })
      )
    );
  }

  off(eventType: string, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) || [];
    this.handlers.set(
      eventType,
      existing.filter(h => h !== handler)
    );
  }
}

export const eventBus = new EventBus();
