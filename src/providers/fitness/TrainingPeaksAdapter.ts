import { BaseAdapter } from '../base/BaseAdapter.js';

export class TrainingPeaksAdapter extends BaseAdapter {
  private accessToken?: string;
  private baseUrl = 'https://api.trainingpeaks.com/v1';

  constructor(accessToken?: string) {
    super();
    this.accessToken = accessToken;
  }

  async logWorkout(params: {
    workout_type: string;
    title: string;
    description?: string;
    workout_date: string;
    duration_seconds: number;
    distance_meters?: number;
    tss?: number;
    intensity_factor?: number;
    normalized_power?: number;
  }): Promise<{ success: boolean; workout_id?: string }> {
    if (!this.accessToken) {
      throw new Error('TrainingPeaks access token not configured. Set TRAININGPEAKS_ACCESS_TOKEN in config');
    }

    const workoutData: any = {
      WorkoutDay: params.workout_date,
      Title: params.title,
      TotalTimePlanned: params.duration_seconds,
      WorkoutType: this.mapWorkoutType(params.workout_type),
    };

    if (params.description) workoutData.Description = params.description;
    if (params.distance_meters) workoutData.DistancePlanned = params.distance_meters;
    if (params.tss) workoutData.TSSPlanned = params.tss;
    if (params.intensity_factor) workoutData.IFPlanned = params.intensity_factor;
    if (params.normalized_power) workoutData.NPPlanned = params.normalized_power;

    const response = await fetch(`${this.baseUrl}/workouts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(workoutData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`TrainingPeaks API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      workout_id: data.Id?.toString(),
    };
  }

  async logCompletedWorkout(params: {
    workout_type: string;
    title: string;
    workout_date: string;
    duration_seconds: number;
    distance_meters?: number;
    avg_heart_rate?: number;
    max_heart_rate?: number;
    calories?: number;
    feeling?: number; // 1-5 scale
    perceived_exertion?: number; // 1-10 scale
  }): Promise<{ success: boolean; workout_id?: string }> {
    if (!this.accessToken) {
      throw new Error('TrainingPeaks access token not configured');
    }

    const workoutData: any = {
      WorkoutDay: params.workout_date,
      Title: params.title,
      TotalTime: params.duration_seconds,
      WorkoutType: this.mapWorkoutType(params.workout_type),
    };

    if (params.distance_meters) workoutData.Distance = params.distance_meters;
    if (params.avg_heart_rate) workoutData.AverageHeartRate = params.avg_heart_rate;
    if (params.max_heart_rate) workoutData.MaxHeartRate = params.max_heart_rate;
    if (params.calories) workoutData.Calories = params.calories;
    if (params.feeling) workoutData.Feeling = params.feeling;
    if (params.perceived_exertion) workoutData.PerceivedExertion = params.perceived_exertion;

    const response = await fetch(`${this.baseUrl}/workouts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(workoutData),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`TrainingPeaks API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    return {
      success: true,
      workout_id: data.Id?.toString(),
    };
  }

  async logStrengthWorkout(params: {
    title: string;
    workout_date: string;
    exercises: Array<{
      name: string;
      sets: number;
      reps: number;
      weight?: number;
      weight_unit?: string;
    }>;
  }): Promise<{ success: boolean; workout_id?: string }> {
    if (!this.accessToken) {
      throw new Error('TrainingPeaks access token not configured');
    }

    // Calculate estimated duration (2 min per set)
    const totalSets = params.exercises.reduce((sum, ex) => sum + ex.sets, 0);
    const durationSeconds = totalSets * 120;

    // Build description with exercise details
    const description = params.exercises
      .map(ex => {
        const weight = ex.weight ? ` @ ${ex.weight}${ex.weight_unit || 'lb'}` : '';
        return `${ex.name}: ${ex.sets} sets x ${ex.reps} reps${weight}`;
      })
      .join('\n');

    return this.logCompletedWorkout({
      workout_type: 'strength',
      title: params.title,
      workout_date: params.workout_date,
      duration_seconds: durationSeconds,
    });
  }

  private mapWorkoutType(type: string): number {
    const typeMap: Record<string, number> = {
      'run': 1,
      'bike': 2,
      'swim': 3,
      'strength': 4,
      'other': 5,
      'day_off': 0,
    };
    return typeMap[type.toLowerCase()] || 5;
  }
}
