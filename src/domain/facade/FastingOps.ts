import { FastState, FastStatus } from '../types/index.js';
import { FastingRepository } from '../../persistence/repositories/FastingRepository.js';
import { EventRepository } from '../../persistence/repositories/EventRepository.js';

type Repositories = {
  fasting: FastingRepository;
  event: EventRepository;
};

export class FastingOps {
  constructor(
    private userId: string,
    private repos: Repositories
  ) {}

  async start(label?: string, startedAtISO?: string): Promise<FastState> {
    const fast = this.repos.fasting.startFast(this.userId, label, startedAtISO);

    this.repos.event.emit({
      eventType: 'FastStarted',
      userId: this.userId,
      entityId: fast.id,
      payload: { fast },
    });

    return fast;
  }

  async end(endedAtISO?: string): Promise<FastState> {
    const fast = this.repos.fasting.endFast(this.userId, endedAtISO);

    this.repos.event.emit({
      eventType: 'FastEnded',
      userId: this.userId,
      entityId: fast.id,
      payload: { fast },
    });

    return fast;
  }

  async status(): Promise<FastStatus> {
    const active = this.repos.fasting.getActiveFast(this.userId);
    const recent = this.repos.fasting.getRecentFasts(this.userId, 5);

    if (active) {
      const elapsedMs = Date.now() - new Date(active.startedAt).getTime();
      const elapsedHours = elapsedMs / (1000 * 60 * 60);

      return {
        isActive: true,
        current: {
          id: active.id,
          startedAt: active.startedAt,
          elapsedHours: Math.round(elapsedHours * 10) / 10,
        },
        recentFasts: recent.map(f => ({
          id: f.id,
          startedAt: f.startedAt,
          endedAt: f.endedAt!,
          durationHours: f.durationHours!,
        })),
      };
    }

    return {
      isActive: false,
      recentFasts: recent.map(f => ({
        id: f.id,
        startedAt: f.startedAt,
        endedAt: f.endedAt!,
        durationHours: f.durationHours!,
      })),
    };
  }
}
