# 🏃 Fitbit Integration Setup

Log workouts, nutrition, body weight, and more directly to Fitbit from Claude Desktop!

## Why Fitbit?

✅ **Comprehensive Tracking** - Workouts + nutrition + body measurements  
✅ **Public API** - Full write capabilities  
✅ **Free Tier** - No subscription required for API access  
✅ **Mobile App** - View your data on the go  
✅ **Similar to MyFitnessPal** - But with an accessible API!

## What You Can Log

- ✅ **Strength Workouts** - Sets, reps, weight
- ✅ **Cardio Activities** - Runs, distance, duration, calories
- ✅ **Food/Nutrition** - Complete macro tracking
- ✅ **Body Weight** - Track weight changes
- ✅ **Water Intake** - (bonus!)

## Step 1: Create a Fitbit Developer Account

### 1a. Register as a Developer

1. Go to https://dev.fitbit.com/
2. Click **"Register"** (top right)
3. Sign in with your Fitbit account (or create one)
4. Accept the API Terms of Service

### 1b. Register an Application

1. Go to https://dev.fitbit.com/apps
2. Click **"Register a new app"**

**Fill out the form:**
- **Application Name:** `Fitness Hub`
- **Description:** `Personal fitness data tracking`
- **Application Website:** `http://localhost`
- **Organization:** Your name
- **Organization Website:** `http://localhost`
- **OAuth 2.0 Application Type:** **Personal**
- **Callback URL:** `http://localhost:8080/callback`
- **Default Access Type:** **Read & Write**

3. Check the agreement box
4. Click **Register**

### 1c. Note Your Credentials

You'll see:
- **OAuth 2.0 Client ID**
- **Client Secret**

**Keep these safe!**

## Step 2: Get Your Access Token

### Option A: Using Authorization Code Flow (Recommended)

1. **Build the Authorization URL:**

Replace `YOUR_CLIENT_ID` with your actual Client ID:

```
https://www.fitbit.com/oauth2/authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=http%3A%2F%2Flocalhost%3A8080%2Fcallback&scope=activity%20nutrition%20weight%20profile&expires_in=31536000
```

**Important scopes:**
- `activity` - Log workouts/runs
- `nutrition` - Log food
- `weight` - Log body weight
- `profile` - Basic profile info

2. **Authorize in Browser:**
   - Paste the URL in your browser
   - Sign in to Fitbit
   - Click **Allow**
   - You'll be redirected to `http://localhost:8080/callback?code=XXXXXX`
   - **Copy the code** from the URL

3. **Exchange Code for Token:**

Create a file `get_fitbit_token.sh`:

```bash
#!/bin/bash

CLIENT_ID="your_client_id_here"
CLIENT_SECRET="your_client_secret_here"
CODE="code_from_step_2"

# Base64 encode credentials
AUTH=$(echo -n "$CLIENT_ID:$CLIENT_SECRET" | base64)

# Exchange code for token
curl -X POST https://api.fitbit.com/oauth2/token \
  -H "Authorization: Basic $AUTH" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=$CLIENT_ID" \
  -d "grant_type=authorization_code" \
  -d "redirect_uri=http://localhost:8080/callback" \
  -d "code=$CODE"
```

Make it executable and run:
```bash
chmod +x get_fitbit_token.sh
./get_fitbit_token.sh
```

4. **Copy the Access Token** from the response JSON

### Option B: Using OAuth Playground

1. Go to https://www.fitbit.com/oauth2/authorize
2. Use the URL from Option A
3. Complete authorization
4. Use the code with the curl command above

## Step 3: Add Token to Configuration

### For Claude Desktop:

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
        "GOOGLE_SHEETS_TOKEN": "your_google_token",
        "FITBIT_ACCESS_TOKEN": "your_fitbit_access_token_here"
      }
    }
  }
}
```

### For CLI:

Add to `.env`:
```bash
FITBIT_ACCESS_TOKEN=your_fitbit_access_token_here
```

## Step 4: Test It!

Restart Claude Desktop and try:

### Log Workouts:
> "Log my bench press workout to Fitbit: 3 sets of 10 reps at 135 pounds"

### Log Runs:
> "Log a 5km run in 30 minutes to Fitbit"

### Log Nutrition:
> "Search for chicken breast, then log 100g to Fitbit for lunch"

### Log Weight:
> "Log my weight to Fitbit: 180 pounds"

## What Gets Logged

### Strength Workouts:
- Activity name: "{Exercise} - Strength Training"
- Duration: Estimated (2 min per set)
- Description: Set details (reps and weight)

### Cardio:
- Activity name: "Run" (or other activity)
- Distance in meters
- Duration in milliseconds
- Calories (if provided)

### Food:
- Food name from USDA database
- Meal type (Breakfast, Lunch, Dinner, Snack)
- Quantity and unit
- Complete nutrition: calories, protein, carbs, fat, fiber, sodium

### Body Weight:
- Weight in kg
- Date
- Automatic tracking in Fitbit app

## Token Expiration

Fitbit access tokens expire after **8 hours** by default (can be set to 1 year with `expires_in` parameter).

**For long-term use:**
- Use the `refresh_token` to get new access tokens
- Implement refresh logic in the adapter
- Or manually refresh when it expires

## Troubleshooting

### "Fitbit access token not configured"
- Check `FITBIT_ACCESS_TOKEN` is in your config
- Restart Claude Desktop

### "401 Unauthorized"
- Token expired → Get new token
- Wrong token → Verify you copied it correctly
- Check scopes → Re-authorize with correct scopes

### "403 Forbidden"
- Application not approved for write access
- Check your app settings at https://dev.fitbit.com/apps
- Make sure "Default Access Type" is "Read & Write"

### "Rate limit exceeded"
- Fitbit has rate limits (150 requests per hour per user)
- Wait before making more requests
- For heavy use, implement request queuing

## Privacy & Security

- ✅ Token stored locally in config only
- ✅ Direct API calls to Fitbit (no intermediary)
- ✅ You control all permissions
- ✅ Can revoke access anytime at https://www.fitbit.com/settings/applications
- ⚠️ Don't commit tokens to git
- ⚠️ Don't share tokens publicly

## Example Workflow

**Morning:**
> "Initialize Google Sheets tracker"

**After Workout:**
> "Log bench press to Fitbit: 5 sets of 5 reps at 225 lbs"
> "Log overhead press to Fitbit: 3 sets of 8 reps at 95 lbs"

**After Run:**
> "Log 10km run in 50 minutes to Fitbit"

**Lunch:**
> "Search for grilled chicken, log 150g to Fitbit for lunch"

**Evening:**
> "Log my weight to Fitbit: 185 pounds"

**Check Progress:**
Open Fitbit app or website to see everything logged! 📱

## Fitbit + Google Sheets Combo

**Best of both worlds:**

Log to **both** simultaneously:
> "Log my workout to Fitbit and Sheets: bench press 3x10 at 135lbs"

**Benefits:**
- ✅ Fitbit app for mobile viewing
- ✅ Google Sheets for detailed analysis
- ✅ Redundancy and backup
- ✅ Flexibility in data visualization

## Advanced: Automatic Token Refresh

For production use, you'll want to implement refresh token logic. The response from Step 2 includes a `refresh_token`. Save it and use this curl command to refresh:

```bash
curl -X POST https://api.fitbit.com/oauth2/token \
  -H "Authorization: Basic $(echo -n 'CLIENT_ID:CLIENT_SECRET' | base64)" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token" \
  -d "refresh_token=YOUR_REFRESH_TOKEN"
```

## Comparison: Fitbit vs Google Sheets vs Strava

| Feature | Fitbit | Google Sheets | Strava |
|---------|--------|---------------|--------|
| Workouts | ✅ | ✅ | ✅ (limited) |
| Nutrition | ✅ | ✅ | ❌ |
| Body Weight | ✅ | ✅ | ❌ |
| Mobile App | ✅ Great | ✅ (mobile sheets) | ✅ Great |
| Data Ownership | Fitbit | You | Strava |
| Visualizations | Good | Excellent | Great |
| Social Features | Limited | None | Excellent |
| Setup Difficulty | Medium | Easy | Medium |
| API Accessibility | ✅ Public | ✅ Public | ⚠️ Write restricted |

## Need Help?

- **Fitbit API Docs:** https://dev.fitbit.com/build/reference/web-api/
- **OAuth Guide:** https://dev.fitbit.com/build/reference/web-api/oauth2/
- **Rate Limits:** https://dev.fitbit.com/build/reference/web-api/basics/#rate-limits

---

**Ready to track!** 💪 Fitbit provides a comprehensive platform for logging all your fitness data with easy mobile access!
