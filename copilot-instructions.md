# Stateless Fitness Hub - Development Guidelines

## Core Architecture Principles

### 1. Stateless Application Design
- **Never persist reference data** (food catalogs, exercise databases, measures, conversions)
- **Only persist user activity logs**: sets, runs, fasting sessions, nutrition entries with provider provenance
- **Always fetch live** from external providers (USDA, OpenFoodFacts, ExerciseDB, wger)
- Act as a **data aggregator** that orchestrates third-party sources based on user commands
- Push user data to third-party source databases when applicable (HealthKit, Strava, Fitbit)

### 2. Fluent Facade Pattern
- **Single deterministic API** - all domain operations flow through the Facade
- **Composable, chainable methods** that are explicit and type-safe
- **Side-effect free** facade methods except for repository calls and event emission
- **Explicit results or typed errors** - no implicit state changes
- LLM and MCP tools **never call adapters directly** - only through Facade

**Example:**
```typescript
facade.forUser(userId)
  .workouts()
  .inCurrentWorkout()
  .withExercise("bench press")
  .reps(10)
  .weight(135, "lb")
  .save(idempotencyKey);
```

### 3. Code Quality Standards
- **No mocking** - keep implementations minimal and deterministic
- **Classes under 200 lines** - decompose into smaller, focused modules
- **Minimal dependencies** - avoid libraries that require frequent updates
- **Modular architecture** - clear separation of concerns

### 4. Provider Architecture
- All external systems behind **adapter interfaces**
- Adapters implement **BaseAdapter** for caching (short TTL only)
- Providers are **stateless** - cache only raw API responses temporarily
- Never persist catalogs, densities, or measure mappings
- If mapping missing (e.g., "cup" → grams), **prompt user** or use provider-defined servings

### 5. Data Persistence Rules
- **No local catalogs** - don't replicate third-party databases
- **Idempotency** - every write accepts `idempotency_key`

### 6. MCP Tool Integration
- Tools map **1:1 to Facade methods**
- JSON schemas enforce strict contracts
- Tools never access repositories or providers directly
- All business logic in Facade, tools are thin wrappers

### 7. Validation & Units
- Validate numeric ranges and units at Facade boundary
- Convert to canonical units internally (kg, g, km, minutes)
- Display in user's preferred units
- Never store redundant computed values

## Directory Structure
```
src/
├── domain/
│   ├── facade/          # Fluent API entry points (<200 lines each)
│   └── types/           # Domain type definitions
├── providers/
│   ├── base/            # BaseAdapter with caching
│   ├── exercises/       # ExerciseDB, wger adapters
│   └── foods/           # USDA, OpenFoodFacts adapters
├── persistence/
│   └── repositories/    # User log repositories only
├── mcp/
│   └── tools/           # MCP tool definitions bound to facade
└── sync/
    └── EventBus.ts      # Event emission system
```

## Implementation Rules
1. **Facade methods** must be deterministic and testable
2. **Adapters** handle external API complexity, expose clean interfaces
3. **Repositories** handle only user activity logs with idempotency
4. **No business logic** in routes, controllers, or tools
5. **Provider chain** pattern for fallback (try USDA, then OpenFoodFacts, etc.)
6. **Explicit error handling** - return typed errors, never throw in facade chains
7. **Type safety** - leverage TypeScript strictly, no `any` types

## Testing Strategy
- **Golden tests** for complete user flows (NL → tool → facade → result)
- **Unit tests** for unit conversions and calculations
- **Integration tests** against real provider APIs (with rate limiting)
- No mocks - test with minimal fixtures or real API calls

## Dependencies (Keep Minimal)
- `better-sqlite3` - local persistence
- `zod` - schema validation
- `nanoid` - ID generation
- `dotenv` - configuration
- Express (if HTTP API needed)
- **Avoid**: ORMs, heavy frameworks, UI libraries (use vanilla where possible)

## Anti-Patterns to Avoid
- ❌ Persisting food/exercise catalogs locally
- ❌ Computing nutrition without provider data
- ❌ Business logic in routes or tools
- ❌ Direct provider calls from outside Facade
- ❌ Mocking in tests (prefer real minimal implementations)
- ❌ Classes over 200 lines (decompose immediately)
- ❌ Implicit conversions or assumptions
- ❌ Hard-coded measure equivalents (always from provider)

## Code Review Checklist
- [ ] Does this add to a local catalog? (Should not)
- [ ] Is this class under 200 lines?
- [ ] Does it go through the Facade?
- [ ] Are provider responses cached with short TTL only?
- [ ] Is idempotency handled?
- [ ] Are events emitted?
- [ ] Are units validated and converted?
- [ ] Is error handling explicit?