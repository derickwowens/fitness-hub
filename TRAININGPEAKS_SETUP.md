# 🏃‍♂️ TrainingPeaks Integration Setup

Log structured workouts to TrainingPeaks with advanced training metrics!

## Why TrainingPeaks?

✅ **Structured Training** - Perfect for athletes following training plans  
✅ **Advanced Metrics** - TSS, intensity factor, normalized power  
✅ **Coach Collaboration** - Share workouts with coaches  
✅ **Performance Analytics** - Track training load and fitness trends  
✅ **Public API** - Full write capabilities

## What You Can Log

- ✅ **Strength Workouts** - Sets, reps, weight
- ✅ **Runs** - Distance, duration, pace
- ✅ **Planned Workouts** - With TSS and intensity zones
- ✅ **Completed Workouts** - With heart rate, feeling, RPE

## Step 1: Create TrainingPeaks Developer Account

### 1a. Sign Up

1. Go to https://www.trainingpeaks.com/
2. Create a TrainingPeaks account (if you don't have one)
3. You'll need at least a **Basic** account (free)

### 1b. Request API Access

1. Email TrainingPeaks API team: api@trainingpeaks.com
2. **Subject:** "API Access Request for Personal Fitness Hub"
3. **Body:**
```
Hello,

I would like to request API access for a personal fitness tracking application.

Application Name: Fitness Hub
Description: Personal fitness data aggregation tool for tracking workouts from USDA FoodData Central and ExerciseDB
Use Case: Log personal workouts and nutrition data
Expected Usage: Personal use only (single user)
Website: http://localhost

Thank you!
```

4. Wait for approval (usually 1-3 business days)

### 1c. Register Your Application

Once approved, you'll get access to the developer portal:

1. Go to https://developer.trainingpeaks.com/
2. Sign in with your TrainingPeaks account
3. Click **"Create Application"**

**Fill out the form:**
- **Application Name:** `Fitness Hub`
- **Description:** `Personal fitness tracking and workout logging`
- **Redirect URI:** `http://localhost:8080/callback`
- **Permissions:** Check **Read & Write**

4. Click **Create**
5. Note your **Client ID** and **Client Secret**

## Step 2: Get Your Access Token

### Authorization URL

Replace `YOUR_CLIENT_ID` with your actual Client ID:

```
https://oauth.trainingpeaks.com/OAuth/Authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:8080/callback&scope=workouts:write
```

**Scopes needed:**
- `workouts:write` - Log workouts
- `workouts:read` - Read workout data (optional)

### Steps:

1. **Open the URL** in your browser
2. **Sign in** to TrainingPeaks
3. **Click "Authorize"**
4. You'll be redirected to `http://localhost:8080/callback?code=XXXXX`
5. **Copy the code** from the URL

### Exchange Code for Token

Create `get_trainingpeaks_token.sh`:

```bash
#!/bin/bash

CLIENT_ID="your_client_id"
CLIENT_SECRET="your_client_secret"
CODE="$1"

if [ -z "$CODE" ]; then
  echo "Usage: ./get_trainingpeaks_token.sh YOUR_CODE"
  exit 1
fi

curl -X POST https://oauth.trainingpeaks.com/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "client_id=$CLIENT_ID" \
  -d "client_secret=$CLIENT_SECRET" \
  -d "code=$CODE" \
  -d "redirect_uri=http://localhost:8080/callback"
```

Run it:
```bash
chmod +x get_trainingpeaks_token.sh
./get_trainingpeaks_token.sh YOUR_CODE_HERE
```

Copy the `access_token` from the response!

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
        "FITBIT_ACCESS_TOKEN": "your_fitbit_token",
        "TRAININGPEAKS_ACCESS_TOKEN": "your_trainingpeaks_token_here"
      }
    }
  }
}
```

### For CLI:

Add to `.env`:
```bash
TRAININGPEAKS_ACCESS_TOKEN=your_trainingpeaks_token_here
```

## Step 4: Test It!

Restart Claude Desktop and try:

### Log Strength Workouts:
> "Log my bench press workout to TrainingPeaks: 3 sets of 10 reps at 135 pounds"

### Log Runs:
> "Log a 5km run in 30 minutes to TrainingPeaks"

## What Gets Logged

### Strength Workouts:
- Title: Exercise name
- Workout Type: "Strength Training"
- Duration: Estimated (2 min per set)
- Description: Set details (reps and weight)

### Runs:
- Title: "Run"
- Workout Type: "Run"
- Distance: In meters
- Duration: In seconds
- Can include: Heart rate, calories, feeling, RPE

## Advanced Features

### Training Stress Score (TSS)

TrainingPeaks can calculate TSS automatically, or you can provide it:

> "Log my threshold run to TrainingPeaks: 10km in 45 minutes with TSS of 85"

### Planned vs. Completed

- **Planned Workouts:** Future workouts with target metrics
- **Completed Workouts:** Actual performance data

## Troubleshooting

### "TrainingPeaks access token not configured"
- Check `TRAININGPEAKS_ACCESS_TOKEN` in your config
- Restart Claude Desktop

### "401 Unauthorized"
- Token expired → Refresh it using refresh_token
- Invalid scope → Re-authorize with correct scopes

### "403 Forbidden"
- API access not approved yet
- Check with TrainingPeaks API team

### "API Access Denied"
- Make sure you requested and got API access approval
- Check your account has the right permissions

## Token Expiration

TrainingPeaks access tokens expire. Save the `refresh_token` to get new access tokens:

```bash
curl -X POST https://oauth.trainingpeaks.com/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "refresh_token=YOUR_REFRESH_TOKEN"
```

## Privacy & Security

- ✅ Token stored locally only
- ✅ Direct API calls to TrainingPeaks
- ✅ No intermediary servers
- ✅ Revoke access anytime in TrainingPeaks settings
- ⚠️ Don't commit tokens to git

## Example Workflow

**Monday - Strength Day:**
> "Log my workout to TrainingPeaks: squats 5 sets of 5 at 225 lbs"
> "Log deadlifts to TrainingPeaks: 3 sets of 5 at 315 lbs"

**Wednesday - Run:**
> "Log my tempo run to TrainingPeaks: 8km in 40 minutes"

**Check Progress:**
Open TrainingPeaks app or website to see:
- Training load trends
- Fitness vs. fatigue curves
- Weekly training volume
- Coach feedback (if using a coach)

## TrainingPeaks vs Other Apps

| Feature | TrainingPeaks | Fitbit | Strava |
|---------|---------------|--------|--------|
| Structured Training Plans | ✅ Excellent | ❌ | ❌ |
| TSS/CTL/ATL Metrics | ✅ | ❌ | ⚠️ Limited |
| Coach Collaboration | ✅ Best | ❌ | ❌ |
| Workout Builder | ✅ Advanced | ❌ | ❌ |
| Social Features | ⚠️ Limited | ⚠️ | ✅ Excellent |
| Mobile App | ✅ | ✅ | ✅ |
| Best For | Serious athletes, coached training | General fitness | Social sharing, segments |

## Need Help?

- **TrainingPeaks API Docs:** https://developer.trainingpeaks.com/
- **Support:** api@trainingpeaks.com
- **Community:** https://help.trainingpeaks.com/

---

**Perfect for athletes following structured training plans!** 💪🏃‍♂️ TrainingPeaks helps you track progress toward your fitness goals with advanced analytics.
