-- User logs only, no catalogs

CREATE TABLE IF NOT EXISTS workouts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  workout_id TEXT NOT NULL,
  exercise_provider TEXT NOT NULL,
  exercise_provider_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  exercise_type TEXT NOT NULL DEFAULT 'strength' CHECK(exercise_type IN ('strength', 'cardio')),
  reps INTEGER,
  weight REAL,
  weight_unit TEXT CHECK(weight_unit IN ('kg', 'lb')),
  rpe INTEGER CHECK(rpe >= 1 AND rpe <= 10),
  distance_km REAL,
  distance_unit TEXT CHECK(distance_unit IN ('km', 'mi')),
  duration_minutes REAL,
  performed_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  idempotency_key TEXT UNIQUE,
  FOREIGN KEY (workout_id) REFERENCES workouts(id)
);

CREATE TABLE IF NOT EXISTS fasts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  label TEXT,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  status TEXT NOT NULL CHECK(status IN ('active', 'completed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  idempotency_key TEXT UNIQUE
);

CREATE TABLE IF NOT EXISTS nutrition_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  meal TEXT NOT NULL CHECK(meal IN ('breakfast', 'lunch', 'dinner', 'snack')),
  food_provider TEXT NOT NULL,
  food_provider_id TEXT NOT NULL,
  food_name TEXT NOT NULL,
  portion TEXT NOT NULL,
  calories REAL NOT NULL,
  protein REAL NOT NULL,
  carbs REAL NOT NULL,
  fat REAL NOT NULL,
  logged_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  idempotency_key TEXT UNIQUE
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  user_id TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sets_user_workout ON sets(user_id, workout_id);
CREATE INDEX IF NOT EXISTS idx_sets_exercise ON sets(exercise_provider, exercise_provider_id);
CREATE INDEX IF NOT EXISTS idx_sets_type ON sets(exercise_type);
CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts(user_id, date);
CREATE INDEX IF NOT EXISTS idx_nutrition_user_date ON nutrition_entries(user_id, date);
CREATE INDEX IF NOT EXISTS idx_fasts_user_status ON fasts(user_id, status);
CREATE INDEX IF NOT EXISTS idx_events_user ON events(user_id, created_at);
