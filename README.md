# 🏋️ Fitness Hub

**A stateless fitness data aggregator powered by real-time provider APIs.**

Fitness Hub is a query-only tool that searches exercise and nutrition data from authoritative sources like USDA FoodData Central and ExerciseDB. No local database, no tracking - just instant access to fitness data.

## ✨ Features

### 🔍 Query & Search
- **Exercise Search** - Find exercises from ExerciseDB and wger
- **Food Search** - Find foods from USDA FoodData Central and OpenFoodFacts
- **Nutrition Facts** - Get real nutrition data for any food and portion size

### 🧮 Calculations
- **Estimated 1RM** - Calculate one-rep max from weight and reps
- **Running Pace** - Calculate pace from distance and duration
- **Fasting Duration** - Track fasting time

### 📲 Push to Fitness Apps
- **Google Sheets** ⭐ - Easy OAuth, full data control, beautiful visualizations (RECOMMENDED)
- **Fitbit** ⭐ - Workouts + nutrition + weight tracking (Public API, free tier!)
- **Nutritionix** ⭐ - Nutrition tracking, best MyFitnessPal alternative (Easy API key setup!)
- **TrainingPeaks** ⭐ - Structured training with TSS, perfect for athletes (Public API!)
- **Strava** - Log strength workouts and runs (OAuth required, write access limited)
- **Cronometer** - Log nutrition with complete macro data (Gold subscription required)

### ⚡ Architecture
- **Truly Stateless** - No database, no logs, just live queries
- **Provider Chain** - Automatic fallback if primary provider fails
- **MCP Server** - Connect to Claude Desktop for AI-powered fitness queries
- **Pass-Through** - Query USDA/ExerciseDB → Push to your apps

## 🚀 Quick Start

### Installation

```bash
cd healthhub
npm install
```

### Setup

1. Copy the environment template:
```bash
cp .env.example .env
```

2. Add your API keys to `.env`:
```env
# Get free key at: https://fdc.nal.usda.gov/api-key-signup.html
USDA_API_KEY=your_usda_key_here

# Get free key at: https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb
EXERCISEDB_API_KEY=your_exercisedb_key_here
```

3. (Optional) Set your user ID:
```env
USER_ID=your-name
```

## 📖 Usage

### Exercise Search

**Find exercises:**
```bash
npm run cli -- search-exercise "bench press"
# 🔍 Searching for: bench press...
# 
# Found 3 exercise(s):
# 
# 1. barbell bench press
#    Provider: exercisedb
#    Muscle: chest
#    Equipment: barbell
```

**Filter by muscle/equipment:**
```bash
npm run cli -- search-exercise "curl" biceps dumbbell
```

### Food Search

**Find foods:**
```bash
npm run cli -- search-food "chicken breast"
# 🔍 Searching for: chicken breast...
# 
# Found 5 food(s):
# 
# 1. CHICKEN BREAST
#    Provider: usda
#    ID: 171477
#    Servings: 100g, 1 breast (174g)
```

### Nutrition Facts

**Get nutrition for specific portion:**
```bash
npm run cli -- nutrition 171477 100 g
# 📊 Getting nutrition for 100g of 171477...
# 
# CHICKEN BREAST
# Portion: 100g
# 
# Nutrition Facts:
#   Calories: 165 kcal
#   Protein: 31g
#   Carbs: 0g
#   Fat: 3.6g
```

### Fitness Calculators

**Calculate estimated 1RM:**
```bash
npm run cli -- calc-1rm 135 10 lb
# 🏋️  Estimated 1RM Calculator
# Weight: 135lb
# Reps: 10
# 
# Estimated 1RM: 61.2kg (135lb)
```

**Calculate running pace:**
```bash
npm run cli -- calc-pace 5 30
# 🏃 Pace Calculator
# Distance: 5km
# Duration: 30 minutes
# 
# Pace: 6:00 /km
```

**Calculate fasting duration:**
```bash
npm run cli -- calc-fast 16
# ⏱️  Fasting Duration Calculator
# Started: 16h ago
# 
# Duration: 16.0 hours
# Status: active
```

### Help

```bash
npm run cli -- help
```

## 🤖 MCP Server (Claude Desktop Integration)

Connect this fitness hub to Claude Desktop as an MCP server!

**Quick Setup:**

1. Configure Claude Desktop (see [MCP_SETUP.md](./MCP_SETUP.md) for details):

```json
{
  "mcpServers": {
    "fitness-hub": {
      "command": "node",
      "args": ["--loader", "tsx", "/path/to/healthhub/src/mcp/server.ts"],
      "env": {
        "USDA_API_KEY": "your_key",
        "EXERCISEDB_API_KEY": "your_key"
      }
    }
  }
}
```

2. Restart Claude Desktop

3. Ask Claude to search exercises, foods, or calculate fitness metrics!

**Available MCP Tools:**

*Query Tools:*
- `search_exercises` - Find exercises by name/muscle/equipment
- `search_foods` - Find foods from USDA database
- `get_nutrition` - Get nutrition facts for any food

*Calculator Tools:*
- `calculate_1rm` - Estimate 1 rep max
- `calculate_pace` - Calculate running pace
- `calculate_fasting_duration` - Calculate fast duration

*Logging Tools (Optional):*
- `log_workout_to_sheets` - Log workouts to Google Sheets ⭐
- `log_run_to_sheets` - Log cardio to Google Sheets ⭐
- `log_food_to_sheets` - Log nutrition to Google Sheets ⭐
- `initialize_google_sheets` - Create a new fitness tracker spreadsheet
- `log_workout_to_fitbit` - Log strength training to Fitbit ⭐
- `log_run_to_fitbit` - Log cardio to Fitbit ⭐
- `log_food_to_fitbit` - Log nutrition to Fitbit ⭐
- `log_weight_to_fitbit` - Log body weight to Fitbit ⭐
- `log_food_to_nutritionix` - Log nutrition to Nutritionix ⭐
- `log_exercise_to_nutritionix` - Log exercise to Nutritionix ⭐
- `log_workout_to_trainingpeaks` - Log workouts to TrainingPeaks ⭐
- `log_run_to_trainingpeaks` - Log runs to TrainingPeaks ⭐
- `log_food_to_loseit` - Log nutrition to Lose It!
- `log_weight_to_loseit` - Log weight to Lose It!
- `log_exercise_to_loseit` - Log exercise to Lose It!
- `log_workout_to_strava` - Log strength training to Strava
- `log_run_to_strava` - Log cardio to Strava
- `log_food_to_cronometer` - Log nutrition to Cronometer

See [MCP_SETUP.md](./MCP_SETUP.md) for complete setup instructions.

### 📲 Fitness App Integration (Optional)

Want to push your data to fitness apps? See setup guides:

**Recommended:**
- 🌟 [**Google Sheets Setup**](./GOOGLE_SHEETS_SETUP.md) - Easy OAuth, full control, beautiful visualizations (5 min setup!)
- 🌟 [**Fitbit Setup**](./FITBIT_SETUP.md) - Comprehensive tracking with mobile app (workouts + nutrition + weight!)
- 🌟 [**Nutritionix Setup**](./NUTRITIONIX_SETUP.md) - Best MyFitnessPal alternative with public API (easiest setup!)
- 🌟 [**TrainingPeaks Setup**](./TRAININGPEAKS_SETUP.md) - Structured training for athletes (TSS, training plans!)

**Other Options:**
- [Strava Setup](./STRAVA_SETUP.md) - Workouts and runs (OAuth required, write limited)
- [Cronometer Setup](./CRONOMETER_SETUP.md) - Nutrition (requires Gold subscription)

## 💡 Tips for Better Results

### Food Search

Use specific, common names:
- ✅ "chicken breast" → Precise USDA match
- ✅ "almonds" → Standard food  
- ✅ "banana" → Generic fruits/vegetables

### Exercise Search

Use standard exercise names:
- "bench press", "squat", "deadlift"
- "pull up", "push up", "plank"
- "bicep curl", "shoulder press"

## 📊 Data Sources

- **Nutrition**: USDA FoodData Central (authoritative US food database)
- **Exercises**: ExerciseDB + wger (open source fallback)
- **Storage**: None - completely stateless, query-only

## 🔒 Privacy

Zero tracking. This app doesn't store ANY data - not even locally. It's a pure query tool that fetches data from public APIs in real-time.

## 🤝 Contributing

See `copilot-instructions.md` for architecture guidelines.

## 📄 License

MIT
