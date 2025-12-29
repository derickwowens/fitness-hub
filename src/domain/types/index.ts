export * from './workout.js';
export * from './food.js';
export * from './run.js';
export * from './fasting.js';

export type ProviderSource = {
  provider: string;
  providerId: string;
  displayName: string;
};

export type IdempotencyResult<T> = {
  data: T;
  wasIdempotent: boolean;
};
