# 🍎 Cronometer Integration Setup

This guide explains how to set up Cronometer integration to log nutrition data directly from Claude Desktop or CLI.

## Important Note About Cronometer API

**⚠️ As of December 2024, Cronometer's API access is limited:**

- The Cronometer API is primarily available for **Gold subscribers** ($50/year)
- API access may require contacting Cronometer support
- There is no self-service API key generation

## Alternative: MyFitnessPal

If you're unable to access Cronometer's API, consider:
- **MyFitnessPal** - Has a more accessible API (though also has limitations)
- **Manual CSV export** - We can add export functionality
- **Local logging** - Add a simple JSON/CSV export feature

## If You Have Cronometer API Access

### Step 1: Get Your API Key

1. **Subscribe to Cronometer Gold:**
   - Visit: https://cronometer.com/pro/
   - Subscribe to Gold ($50/year)

2. **Contact Support for API Access:**
   - Email: support@cronometer.com
   - Request API access
   - Mention you want to integrate with your personal fitness tracking app

3. **Receive Your API Key:**
   - Cronometer will provide you with an API key
   - Save this securely

### Step 2: Add to Configuration

#### For Claude Desktop:

Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "fitness-hub": {
      "command": "/Users/YOUR_USERNAME/Desktop/dev/healthhub/node_modules/.bin/tsx",
      "args": [
        "/Users/YOUR_USERNAME/Desktop/dev/healthhub/src/mcp/server.ts"
      ],
      "env": {
        "USDA_API_KEY": "your_usda_key",
        "EXERCISEDB_API_KEY": "your_exercisedb_key",
        "STRAVA_ACCESS_TOKEN": "your_strava_token",
        "CRONOMETER_API_KEY": "your_cronometer_api_key_here"
      }
    }
  }
}
```

#### For CLI:

Add to your `.env` file:

```bash
CRONOMETER_API_KEY=your_cronometer_api_key_here
```

### Step 3: Test It

Restart Claude Desktop and ask:

> "Search for chicken breast, then log 100g to Cronometer for lunch"

## What Gets Logged

When you log food to Cronometer, it includes:
- **Food name** (from USDA database)
- **Serving size** (quantity and unit)
- **Complete nutrition facts:**
  - Calories
  - Protein
  - Carbs
  - Fat
  - Fiber (if available)
  - Sodium (if available)
- **Meal category** (breakfast, lunch, dinner, snack)
- **Date** (defaults to today)

## Workflow Example

1. **Search for food:**
   ```
   "Search for banana"
   ```
   *Returns: Bananas, overripe, raw (Foundation) - ID: 1105073*

2. **Log to Cronometer:**
   ```
   "Log 100g of food ID 1105073 to Cronometer for breakfast"
   ```
   *Automatically fetches nutrition and creates Cronometer entry*

## API Limitations

**Note:** The Cronometer API implementation in this project is based on general API patterns. The actual Cronometer API may:
- Have different endpoints
- Require different authentication
- Have rate limits
- Require verification with official docs

## Recommended Alternatives

Since Cronometer API access is limited, consider these alternatives:

### 1. **Strava Nutrition** (if available)
Some fitness apps like Strava have nutrition tracking features.

### 2. **Export to CSV**
We can add a feature to export nutrition data as CSV that you can import into any app:
```
"Export my meals for today as CSV"
```

### 3. **Manual Logging**
Use the query features to get nutrition facts, then manually enter into your preferred app.

### 4. **Google Sheets Integration**
We could add Google Sheets as a target - much easier to set up than Cronometer!

## Troubleshooting

### "Cronometer adapter not configured"
- API key not found in environment
- Add `CRONOMETER_API_KEY` to your config

### "403 Forbidden"
- API key invalid
- API access not enabled for your account

### "Rate limit exceeded"
- Cronometer may have rate limits
- Wait before making more requests

## Want a Different App?

If Cronometer doesn't work for you, I can add support for:
- **Google Sheets** (easiest - just needs OAuth)
- **Notion** (API key based, very simple)
- **Airtable** (API key based, good for structured data)
- **Custom webhook** (send to any endpoint you want)

Just ask!

## Privacy & Security

- ✅ API key stored locally only
- ✅ All requests go directly from your machine to Cronometer
- ✅ No intermediary servers
- ⚠️ Don't commit API keys to git
