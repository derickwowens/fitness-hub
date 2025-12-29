# 🍎 Lose It! Integration Setup

Log nutrition, exercise, and weight to Lose It! - the MyFitnessPal alternative with an accessible API!

## Why Lose It!?

✅ **MyFitnessPal Alternative** - Similar features, but API actually works!  
✅ **Comprehensive Tracking** - Nutrition + exercise + weight  
✅ **Public API** - Full write capabilities  
✅ **Clean Interface** - Easy to use mobile app  
✅ **Free Tier** - Basic features free forever

## What You Can Log

- ✅ **Food & Nutrition** - Complete macro tracking
- ✅ **Exercise** - Cardio and strength activities
- ✅ **Body Weight** - Track weight trends
- ✅ **Water** - Hydration tracking (via app)

## Step 1: Create Lose It! Developer Account

### 1a. Sign Up for Lose It!

1. Download the Lose It! app (iOS/Android)
2. Create an account
3. Set up your profile and goals

### 1b. Request API Access

1. Go to https://www.loseit.com/developers/
2. Click **"Request API Access"**
3. Fill out the application:

**Application Details:**
- **Name:** Fitness Hub
- **Description:** Personal fitness data aggregation tool for tracking workouts and nutrition from USDA FoodData Central
- **Use Case:** Personal fitness tracking
- **Expected Users:** 1 (personal use)
- **Website:** http://localhost

4. Submit and wait for approval (usually 1-2 weeks)

### 1c. Register Your Application

Once approved:

1. Go to https://developer.loseit.com/apps
2. Click **"Create New App"**

**Fill out the form:**
- **Application Name:** `Fitness Hub`
- **Description:** `Personal fitness and nutrition tracking`
- **Redirect URI:** `http://localhost:8080/callback`
- **Permissions:** Select:
  - ✅ Read/Write Food Entries
  - ✅ Read/Write Exercise Entries
  - ✅ Read/Write Weight Entries

3. Click **Create**
4. Note your **Client ID** and **Client Secret**

## Step 2: Get Your Access Token

### Authorization URL

Replace `YOUR_CLIENT_ID`:

```
https://api.loseit.com/oauth/authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:8080/callback&scope=food_entries:write+exercise_entries:write+weight_entries:write
```

**Required Scopes:**
- `food_entries:write` - Log food
- `exercise_entries:write` - Log exercise
- `weight_entries:write` - Log weight

### Steps:

1. **Open the URL** in your browser
2. **Sign in** to Lose It!
3. **Click "Allow"**
4. You'll be redirected to `http://localhost:8080/callback?code=XXXXX`
5. **Copy the code**

### Exchange Code for Token

Create `get_loseit_token.sh`:

```bash
#!/bin/bash

CLIENT_ID="your_client_id"
CLIENT_SECRET="your_client_secret"
CODE="$1"

if [ -z "$CODE" ]; then
  echo "Usage: ./get_loseit_token.sh YOUR_CODE"
  exit 1
fi

# Base64 encode credentials
AUTH=$(echo -n "$CLIENT_ID:$CLIENT_SECRET" | base64)

curl -X POST https://api.loseit.com/oauth/token \
  -H "Authorization: Basic $AUTH" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "code=$CODE" \
  -d "redirect_uri=http://localhost:8080/callback"
```

Run it:
```bash
chmod +x get_loseit_token.sh
./get_loseit_token.sh YOUR_CODE_HERE
```

Copy the `access_token`!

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
        "LOSEIT_ACCESS_TOKEN": "your_loseit_token_here"
      }
    }
  }
}
```

### For CLI:

Add to `.env`:
```bash
LOSEIT_ACCESS_TOKEN=your_loseit_token_here
```

## Step 4: Test It!

Restart Claude Desktop and try:

### Log Food:
> "Search for chicken breast, log 100g to Lose It! for lunch"

### Log Exercise:
> "Log a 30 minute run to Lose It!"

### Log Weight:
> "Log my weight to Lose It!: 180 pounds"

## What Gets Logged

### Food Entries:
- Food name
- Meal type (Breakfast, Lunch, Dinner, Snack)
- Serving size and unit
- Complete macros: calories, protein, carbs, fat, fiber, sodium, sugar
- Date

### Exercise Entries:
- Exercise name
- Duration (minutes)
- Calories burned
- Date

### Weight Entries:
- Weight (kg)
- Date

## Example Usage

**Breakfast:**
> "Log to Lose It!: 2 eggs scrambled, 2 slices whole wheat toast, 1 banana"

**Post-Workout:**
> "Log my workout to Lose It!: 45 minute strength training, 300 calories"

**Evening:**
> "Log my weight: 178.5 lbs"

## Lose It! vs MyFitnessPal

| Feature | Lose It! | MyFitnessPal |
|---------|----------|--------------|
| **API Access** | ✅ Public API | ❌ Restricted (partners only) |
| **Food Database** | ✅ Large | ✅ Largest |
| **Barcode Scanner** | ✅ | ✅ |
| **Macro Tracking** | ✅ | ✅ |
| **Free Tier** | ✅ Generous | ✅ |
| **Premium Features** | $39.99/year | $49.99/year |
| **Mobile App** | ✅ Excellent | ✅ Excellent |
| **Integration** | ✅ **Can use!** | ❌ Can't use |

**Winner for developers:** Lose It! 🏆

## Troubleshooting

### "Lose It! access token not configured"
- Check `LOSEIT_ACCESS_TOKEN` in config
- Restart Claude Desktop

### "401 Unauthorized"
- Token expired → Refresh using refresh_token
- Wrong token → Re-authorize

### "403 Forbidden"
- Check API access was approved
- Verify scopes include write permissions

### "API Access Pending"
- Lose It! API access can take 1-2 weeks
- Check your email for approval
- Contact developer support if delayed

### Food not found
- Lose It! database might not have the food
- USDA data is passed through with nutrition facts
- Food will be created as custom entry

## Token Expiration

Lose It! access tokens expire. Use the refresh_token to get new ones:

```bash
curl -X POST https://api.loseit.com/oauth/token \
  -H "Authorization: Basic $(echo -n 'CLIENT_ID:CLIENT_SECRET' | base64)" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=refresh_token" \
  -d "refresh_token=YOUR_REFRESH_TOKEN"
```

## Privacy & Security

- ✅ Token stored locally only
- ✅ Direct API calls to Lose It!
- ✅ No intermediary servers
- ✅ Revoke access anytime in Lose It! settings
- ⚠️ Don't commit tokens to git
- ⚠️ Don't share tokens publicly

## Multi-App Strategy

**Best combination for comprehensive tracking:**

1. **Lose It!** - Nutrition tracking (MyFitnessPal alternative)
2. **Fitbit** - General fitness + body metrics
3. **TrainingPeaks** - Structured athletic training
4. **Google Sheets** - Data analysis and backup

**Workflow:**
> "Log lunch to Lose It! and Fitbit: chicken breast 150g, brown rice 100g"

> "Log my workout to TrainingPeaks and Sheets: bench press 5x5 at 225 lbs"

## Tips for Success

**Daily Routine:**
- **Morning:** Log weight to Lose It!
- **Meals:** Log food immediately after eating
- **Post-Workout:** Log exercise with calories burned
- **Evening:** Review daily totals in Lose It! app

**Accuracy:**
- Use USDA database for accurate nutrition
- Log portion sizes carefully
- Track everything (even small snacks!)

## Need Help?

- **Lose It! API Docs:** https://developer.loseit.com/docs
- **Developer Support:** developers@loseit.com
- **User Support:** https://help.loseit.com/

---

**The MyFitnessPal alternative that actually works!** 🍎 Lose It! gives you full API access for comprehensive nutrition tracking without restrictions.
