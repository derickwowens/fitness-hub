# 🔌 MCP Server Setup for Claude Desktop

This guide shows you how to connect the Fitness Hub MCP server to Claude Desktop.

## Prerequisites

- Claude Desktop installed
- Node.js installed
- API keys configured in `.env`

## Configuration

### 1. Locate Claude Desktop Config

Open your Claude Desktop configuration file:

```bash
# macOS/Linux
~/Library/Application Support/Claude/claude_desktop_config.json

# Windows
%APPDATA%\Claude\claude_desktop_config.json
```

### 2. Add Fitness Hub Server

Edit the config file and add the Fitness Hub MCP server:

```json
{
  "mcpServers": {
    "fitness-hub": {
      "command": "node",
      "args": [
        "--loader",
        "tsx",
        "/Users/derickwowens/Desktop/dev/healthhub/src/mcp/server.ts"
      ],
      "env": {
        "USDA_API_KEY": "your_usda_key_here",
        "EXERCISEDB_API_KEY": "your_exercisedb_key_here"
      }
    }
  }
}
```

**Important:** Replace the path with your actual project path!

### 3. Restart Claude Desktop

Close and reopen Claude Desktop to load the new MCP server.

## Available Tools

Once connected, Claude will have access to 6 fitness tools:

### 🔍 Search Tools

**1. search_exercises**
```json
{
  "query": "bench press",
  "muscle": "chest",
  "equipment": "barbell",
  "limit": 5
}
```

**2. search_foods**
```json
{
  "query": "chicken breast",
  "limit": 5
}
```

**3. get_nutrition**
```json
{
  "food_id": "2646170",
  "quantity": 100,
  "unit": "g"
}
```

### 🧮 Calculator Tools

**4. calculate_1rm**
```json
{
  "weight": 225,
  "reps": 5,
  "unit": "lb"
}
```

**5. calculate_pace**
```json
{
  "distance_km": 5,
  "duration_minutes": 30
}
```

**6. calculate_fasting_duration**
```json
{
  "started_at": "2025-12-28T10:00:00Z",
  "ended_at": "2025-12-28T18:00:00Z"
}
```

## Testing the Connection

### Via Claude Desktop

Once configured, you can ask Claude:

> "Search for exercises related to chest workouts"

> "What's the nutrition info for 100g of chicken breast?"

> "Calculate my estimated 1RM if I lifted 225 lbs for 5 reps"

### Via Command Line (Testing)

Test the server manually:

```bash
npm run mcp
```

The server will start and wait for stdio input. You can test by sending MCP protocol messages, but it's easier to test via Claude Desktop.

## Troubleshooting

### Server Not Appearing in Claude

1. **Check the path** - Make sure the absolute path to `server.ts` is correct
2. **Check Node version** - Requires Node.js 18+
3. **Check logs** - Look at Claude Desktop logs:
   - macOS: `~/Library/Logs/Claude/`
   - Windows: `%APPDATA%\Claude\logs\`

### Tools Not Working

1. **Check API keys** - Make sure `USDA_API_KEY` and `EXERCISEDB_API_KEY` are set in the config
2. **Test CLI** - Try `npm run cli -- search-food "banana"` to verify providers work
3. **Check server logs** - The MCP server logs to stderr

### Common Errors

**"Cannot find module '@modelcontextprotocol/sdk'"**
- Run `npm install` in the project directory

**"USDA API error: 403"**
- Your API key is invalid or missing
- Get a new key at https://fdc.nal.usda.gov/api-key-signup.html

**"ExerciseDB API error: 429"**
- Rate limit exceeded
- Wait a bit and try again

## How It Works

```
Claude Desktop
    ↓ (stdio transport)
MCP Server (src/mcp/server.ts)
    ↓ (calls)
executeTool() function
    ↓ (uses)
SimpleFacade
    ↓ (queries)
Provider APIs (USDA, ExerciseDB, etc.)
```

The server is **completely stateless** - each request queries external APIs in real-time with no local storage.

## Security Notes

- API keys are passed via `env` in the config - they never leave your machine
- The server only runs locally (no network exposure)
- All data fetched from public APIs
- No user data is stored or logged
