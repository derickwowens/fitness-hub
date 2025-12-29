import { BaseAdapter } from '../base/BaseAdapter.js';
import { ExerciseDataProvider } from './ExerciseProvider.js';
import { ExerciseCandidate } from '../../domain/types/index.js';

export class WgerAdapter extends BaseAdapter implements ExerciseDataProvider {
  private baseUrl = 'https://wger.de/api/v2';

  async search(
    query: string,
    opts?: { muscle?: string; equipment?: string; limit?: number }
  ): Promise<ExerciseCandidate[]> {
    const cacheKey = `search:${query}:${JSON.stringify(opts)}`;
    return this.fetchWithCache(cacheKey, async () => {
      const url = `${this.baseUrl}/exercise/search/?term=${encodeURIComponent(query)}&language=2`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Wger API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapResults(data.suggestions || [], opts?.limit || 5);
    });
  }

  async get(id: string): Promise<ExerciseCandidate> {
    const cacheKey = `exercise:${id}`;
    return this.fetchWithCache(cacheKey, async () => {
      const url = `${this.baseUrl}/exerciseinfo/${id}/`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Wger API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapExercise(data);
    });
  }

  private mapResults(data: any[], limit: number): ExerciseCandidate[] {
    return data.slice(0, limit).map(ex => this.mapExercise(ex.data));
  }

  private mapExercise(ex: any): ExerciseCandidate {
    return {
      id: ex.id?.toString() || ex.base_id?.toString(),
      name: ex.name,
      provider: 'wger',
      muscle: ex.category?.name,
      equipment: ex.equipment?.[0]?.name,
      instructions: ex.description ? [ex.description] : [],
    };
  }
}
