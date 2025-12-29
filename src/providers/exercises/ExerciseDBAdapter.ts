import { BaseAdapter } from '../base/BaseAdapter.js';
import { ExerciseDataProvider } from './ExerciseProvider.js';
import { ExerciseCandidate } from '../../domain/types/index.js';

export class ExerciseDBAdapter extends BaseAdapter implements ExerciseDataProvider {
  private apiKey?: string;
  private baseUrl = 'https://exercisedb.p.rapidapi.com';

  constructor(apiKey?: string) {
    super();
    this.apiKey = apiKey;
  }

  async search(
    query: string,
    opts?: { muscle?: string; equipment?: string; limit?: number }
  ): Promise<ExerciseCandidate[]> {
    const cacheKey = `search:${query}:${JSON.stringify(opts)}`;
    return this.fetchWithCache(cacheKey, async () => {
      if (!this.apiKey) {
        throw new Error('ExerciseDB API key not configured. Set EXERCISEDB_API_KEY in .env');
      }

      // Real API call
      const url = `${this.baseUrl}/exercises/name/${encodeURIComponent(query)}`;
      const response = await fetch(url, {
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
        }
      });

      if (!response.ok) {
        throw new Error(`ExerciseDB API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapResults(data, opts?.limit || 5);
    });
  }

  async get(id: string): Promise<ExerciseCandidate> {
    const cacheKey = `exercise:${id}`;
    return this.fetchWithCache(cacheKey, async () => {
      if (!this.apiKey) {
        throw new Error('ExerciseDB API key not configured');
      }

      const url = `${this.baseUrl}/exercises/exercise/${id}`;
      const response = await fetch(url, {
        headers: {
          'X-RapidAPI-Key': this.apiKey,
          'X-RapidAPI-Host': 'exercisedb.p.rapidapi.com'
        }
      });

      if (!response.ok) {
        throw new Error(`ExerciseDB API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.mapExercise(data);
    });
  }

  private mapResults(data: any[], limit: number): ExerciseCandidate[] {
    return data.slice(0, limit).map(ex => this.mapExercise(ex));
  }

  private mapExercise(ex: any): ExerciseCandidate {
    return {
      id: ex.id,
      name: ex.name,
      provider: 'exercisedb',
      muscle: ex.target || ex.bodyPart,
      equipment: ex.equipment,
      instructions: ex.instructions || [],
      imageUrls: ex.gifUrl ? [ex.gifUrl] : [],
    };
  }
}
