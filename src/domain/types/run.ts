export type LoggedRun = {
  id: string;
  userId: string;
  startedAt: string;
  durationMinutes: number;
  distanceKm: number;
  distanceUnit: 'km' | 'mi';
  pace?: string;
  notes?: string;
  createdAt: string;
};
