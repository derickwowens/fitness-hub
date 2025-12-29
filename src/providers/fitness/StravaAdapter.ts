import { BaseAdapter } from '../base/BaseAdapter.js';

export interface StravaActivity {
  name: string;
  type: string; // 'Run', 'Ride', 'WeightTraining', 'Workout', etc.
  start_date_local: string; // ISO timestamp
  elapsed_time: number; // seconds
  distance?: number; // meters
  description?: string;
}

export class StravaAdapter extends BaseAdapter {
  private accessToken?: string;
  private baseUrl = 'https://www.strava.com/api/v3';

  constructor(accessToken?: string) {
    super();
    this.accessToken = accessToken;
  }

  async createActivity(activity: StravaActivity): Promise<{ id: number; success: boolean }> {
    if (!this.accessToken) {
      throw new Error('Strava access token not configured. Set STRAVA_ACCESS_TOKEN in config');
    }

    const response = await fetch(`${this.baseUrl}/activities`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(activity),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Strava API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      id: data.id,
      success: true,
    };
  }

  async logStrengthWorkout(params: {
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: 'kg' | 'lb' }>;
    started_at?: string;
  }): Promise<{ id: number; success: boolean }> {
    const now = params.started_at || new Date().toISOString();
    
    // Build description from sets
    const description = params.sets
      .map((set, i) => `Set ${i + 1}: ${set.reps} reps @ ${set.weight}${set.weight_unit}`)
      .join('\n');

    const activity: StravaActivity = {
      name: `${params.exercise_name} - Strength Training`,
      type: 'WeightTraining',
      start_date_local: now,
      elapsed_time: params.sets.length * 120, // 2 min per set estimate
      description: `${params.exercise_name}\n\n${description}`,
    };

    return this.createActivity(activity);
  }

  async logRun(params: {
    distance_km: number;
    duration_minutes: number;
    name?: string;
    started_at?: string;
  }): Promise<{ id: number; success: boolean }> {
    const now = params.started_at || new Date().toISOString();

    const activity: StravaActivity = {
      name: params.name || `Run - ${params.distance_km}km`,
      type: 'Run',
      start_date_local: now,
      elapsed_time: Math.round(params.duration_minutes * 60),
      distance: params.distance_km * 1000, // convert to meters
      description: `${params.distance_km}km in ${params.duration_minutes} minutes`,
    };

    return this.createActivity(activity);
  }
}
