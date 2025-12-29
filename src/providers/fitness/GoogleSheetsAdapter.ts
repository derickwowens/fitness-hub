import { BaseAdapter } from '../base/BaseAdapter.js';
import { NutritionFacts } from '../../domain/types/index.js';

export class GoogleSheetsAdapter extends BaseAdapter {
  private accessToken?: string;
  private spreadsheetId?: string;
  private baseUrl = 'https://sheets.googleapis.com/v4/spreadsheets';

  constructor(accessToken?: string, spreadsheetId?: string) {
    super();
    this.accessToken = accessToken;
    this.spreadsheetId = spreadsheetId;
  }

  async logWorkout(params: {
    date: string;
    exercise_name: string;
    sets: Array<{ reps: number; weight: number; weight_unit: string }>;
  }): Promise<{ success: boolean }> {
    if (!this.accessToken || !this.spreadsheetId) {
      throw new Error('Google Sheets not configured. Set GOOGLE_SHEETS_TOKEN and GOOGLE_SHEETS_ID');
    }

    // Format: [Date, Exercise, Sets, Reps, Weight, Unit]
    const rows = params.sets.map((set, i) => [
      params.date,
      params.exercise_name,
      i + 1,
      set.reps,
      set.weight,
      set.weight_unit,
    ]);

    await this.appendRows('Workouts', rows);
    return { success: true };
  }

  async logRun(params: {
    date: string;
    distance_km: number;
    duration_minutes: number;
    pace: string;
  }): Promise<{ success: boolean }> {
    if (!this.accessToken || !this.spreadsheetId) {
      throw new Error('Google Sheets not configured');
    }

    // Format: [Date, Activity Type, Distance (km), Duration (min), Pace]
    const row = [
      params.date,
      'Run',
      params.distance_km,
      params.duration_minutes,
      params.pace,
    ];

    await this.appendRows('Cardio', [row]);
    return { success: true };
  }

  async logFood(params: {
    date: string;
    meal: string;
    food_name: string;
    nutrition: NutritionFacts;
  }): Promise<{ success: boolean }> {
    if (!this.accessToken || !this.spreadsheetId) {
      throw new Error('Google Sheets not configured');
    }

    // Format: [Date, Meal, Food, Quantity, Unit, Calories, Protein, Carbs, Fat, Fiber, Sodium]
    const row = [
      params.date,
      params.meal,
      params.food_name,
      params.nutrition.portion.quantity,
      params.nutrition.portion.unit,
      params.nutrition.calories,
      params.nutrition.protein,
      params.nutrition.carbs,
      params.nutrition.fat,
      params.nutrition.fiber || 0,
      params.nutrition.sodium || 0,
    ];

    await this.appendRows('Nutrition', [row]);
    return { success: true };
  }

  private async appendRows(sheetName: string, rows: any[][]): Promise<void> {
    const url = `${this.baseUrl}/${this.spreadsheetId}/values/${sheetName}!A:Z:append?valueInputOption=RAW`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: rows,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google Sheets API error: ${response.status} - ${error}`);
    }
  }

  async initializeSheets(): Promise<{ success: boolean; spreadsheet_url: string }> {
    if (!this.accessToken) {
      throw new Error('Google Sheets access token not configured');
    }

    // Create a new spreadsheet with pre-formatted sheets
    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: 'Fitness Hub Data',
        },
        sheets: [
          {
            properties: { title: 'Workouts' },
            data: [{
              rowData: [{
                values: [
                  { userEnteredValue: { stringValue: 'Date' } },
                  { userEnteredValue: { stringValue: 'Exercise' } },
                  { userEnteredValue: { stringValue: 'Set #' } },
                  { userEnteredValue: { stringValue: 'Reps' } },
                  { userEnteredValue: { stringValue: 'Weight' } },
                  { userEnteredValue: { stringValue: 'Unit' } },
                ],
              }],
            }],
          },
          {
            properties: { title: 'Cardio' },
            data: [{
              rowData: [{
                values: [
                  { userEnteredValue: { stringValue: 'Date' } },
                  { userEnteredValue: { stringValue: 'Type' } },
                  { userEnteredValue: { stringValue: 'Distance (km)' } },
                  { userEnteredValue: { stringValue: 'Duration (min)' } },
                  { userEnteredValue: { stringValue: 'Pace' } },
                ],
              }],
            }],
          },
          {
            properties: { title: 'Nutrition' },
            data: [{
              rowData: [{
                values: [
                  { userEnteredValue: { stringValue: 'Date' } },
                  { userEnteredValue: { stringValue: 'Meal' } },
                  { userEnteredValue: { stringValue: 'Food' } },
                  { userEnteredValue: { stringValue: 'Quantity' } },
                  { userEnteredValue: { stringValue: 'Unit' } },
                  { userEnteredValue: { stringValue: 'Calories' } },
                  { userEnteredValue: { stringValue: 'Protein (g)' } },
                  { userEnteredValue: { stringValue: 'Carbs (g)' } },
                  { userEnteredValue: { stringValue: 'Fat (g)' } },
                  { userEnteredValue: { stringValue: 'Fiber (g)' } },
                  { userEnteredValue: { stringValue: 'Sodium (mg)' } },
                ],
              }],
            }],
          },
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Google Sheets API error: ${response.status} - ${error}`);
    }

    const data = await response.json() as any;
    this.spreadsheetId = data.spreadsheetId;

    return {
      success: true,
      spreadsheet_url: data.spreadsheetUrl,
    };
  }
}
