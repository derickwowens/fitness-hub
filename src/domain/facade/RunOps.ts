import { LoggedRun } from '../types/index.js';
import { RunRepository } from '../../persistence/repositories/RunRepository.js';
import { EventRepository } from '../../persistence/repositories/EventRepository.js';

type Repositories = {
  run: RunRepository;
  event: EventRepository;
};

export class RunOps {
  private data: {
    startedAt?: string;
    durationMinutes?: number;
    distanceKm?: number;
    distanceUnit?: 'km' | 'mi';
    notes?: string;
  } = {};

  constructor(
    private userId: string,
    private repos: Repositories
  ) {}

  start(iso?: string): this {
    this.data.startedAt = iso || new Date().toISOString();
    return this;
  }

  duration(min: number): this {
    if (min <= 0) throw new Error('Duration must be positive');
    this.data.durationMinutes = min;
    return this;
  }

  distance(value: number, unit: 'km' | 'mi' = 'km'): this {
    if (value <= 0) throw new Error('Distance must be positive');
    this.data.distanceUnit = unit;
    this.data.distanceKm = unit === 'mi' ? value * 1.60934 : value;
    return this;
  }

  notes(text: string): this {
    this.data.notes = text;
    return this;
  }

  async save(idempotencyKey?: string): Promise<LoggedRun> {
    if (!this.data.durationMinutes || !this.data.distanceKm) {
      throw new Error('Must specify duration and distance');
    }

    const run = this.repos.run.saveRun(
      {
        userId: this.userId,
        startedAt: this.data.startedAt || new Date().toISOString(),
        durationMinutes: this.data.durationMinutes,
        distanceKm: this.data.distanceKm,
        distanceUnit: this.data.distanceUnit || 'km',
        notes: this.data.notes,
      },
      idempotencyKey
    );

    this.repos.event.emit({
      eventType: 'RunLogged',
      userId: this.userId,
      entityId: run.id,
      payload: { run },
    });

    return run;
  }
}
