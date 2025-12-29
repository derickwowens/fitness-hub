# 🏃 Strava Integration Setup

This guide walks you through setting up Strava integration to log your workouts directly to Strava from Claude Desktop or CLI.

## Step 1: Create a Strava API Application

1. **Go to Strava API Settings:**
   - Visit: https://www.strava.com/settings/api
   - You'll need a Strava account (free works fine)

2. **Create an Application:**
   - Application Name: `Fitness Hub` (or whatever you prefer)
   - Category: `Training`
   - Club: Leave blank
   - Website: `http://localhost`
   - Authorization Callback Domain: `localhost`
   - Click **Create**

3. **Note Your Credentials:**
   - You'll see **Client ID** and **Client Secret**
   - Keep these handy!

## Step 2: Get Your Access Token

**Note:** After creating your app in Step 1, Strava may provide you with an access token directly on the API settings page. Check there first!

If you see an "Access Token" on your API settings page, **copy it and skip to Step 3!**

### If You Need to Generate a Token Manually:

1. **Build the Authorization URL:**
   ```
   https://www.strava.com/oauth/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=http://localhost&approval_prompt=force&scope=activity:write
   ```
   Replace `YOUR_CLIENT_ID` with your actual Client ID

2. **Authorize in Browser:**
   - Paste the URL in your browser
   - Click **Authorize**
   - You'll be redirected to `http://localhost/?code=XXXXXX`
   - **Copy the code** from the URL

3. **Exchange Code for Token:**
   ```bash
   curl -X POST https://www.strava.com/oauth/token \
     -d client_id=YOUR_CLIENT_ID \
     -d client_secret=YOUR_CLIENT_SECRET \
     -d code=THE_CODE_YOU_COPIED \
     -d grant_type=authorization_code
   ```

4. **Save the Access Token:**
   - The response will include `access_token` and `refresh_token`
   - Copy the `access_token` - this is what you need!

## Step 3: Add Token to Configuration

### For Claude Desktop:

**Quick Command to Open:**
```bash
open "/Users/$USER/Library/Application Support/Claude/claude_desktop_config.json"
```

Or manually edit: `~/Library/Application Support/Claude/claude_desktop_config.json`

Add your Strava token to the `env` section:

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
        "STRAVA_ACCESS_TOKEN": "your_actual_strava_access_token"
      }
    }
  }
}
```

**Note:** This file already exists if you set up the MCP server earlier!

### For CLI:

Add to your `.env` file:

```bash
STRAVA_ACCESS_TOKEN=your_strava_access_token_here
```

## Step 4: Test It!

### Via Claude Desktop:

Restart Claude Desktop and ask:

> "Log my bench press workout to Strava: 3 sets of 10 reps at 135 pounds"

> "Log a 5km run in 30 minutes to Strava"

### Via CLI:

```bash
# Note: CLI logging commands not yet implemented
# Use Claude Desktop or add CLI commands as needed
```

## What Gets Logged

### Strength Training:
- Activity type: "WeightTraining"
- Name: "{Exercise Name} - Strength Training"
- Description: Details of all sets (reps and weight)
- Duration: Estimated at 2 minutes per set

### Running:
- Activity type: "Run"
- Name: "Run - {distance}km"
- Distance: Exact distance in meters
- Duration: Exact time in seconds
- Description: Summary

## Token Expiration

Strava access tokens expire after 6 hours. You have two options:

1. **Manual Refresh**: Generate a new token when it expires (quick for testing)
2. **Auto Refresh**: Implement refresh token logic (for production use)

For now, manual refresh is simplest for testing.

## Troubleshooting

### "Strava adapter not configured"
- Make sure `STRAVA_ACCESS_TOKEN` is in your config
- Restart Claude Desktop after adding the token

### "401 Unauthorized"
- Your token expired (6 hour limit)
- Generate a new token following Step 2

### "403 Forbidden"
- Check that you authorized with `activity:write` scope
- Re-authorize with the correct scope

## Privacy & Security

- ✅ Tokens are stored locally in your config (never sent anywhere except Strava)
- ✅ All API calls go directly from your machine to Strava
- ✅ No intermediary servers involved
- ⚠️ Don't commit tokens to git or share them publicly
