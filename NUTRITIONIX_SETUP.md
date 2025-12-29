# 🍏 Nutritionix Integration Setup

Log nutrition and exercise to Nutritionix - the **best MyFitnessPal alternative with a real public API!**

## Why Nutritionix?

✅ **Public API** - Actually accessible (unlike MyFitnessPal!)  
✅ **Massive Food Database** - 800,000+ foods  
✅ **Easy Setup** - Simple API key (no OAuth needed!)  
✅ **Free Tier** - 5,000 requests/day  
✅ **Nutrition Tracking** - Complete macro logging  
✅ **Barcode Scanner** - Via their mobile app  

## What You Can Log

- ✅ **Food & Nutrition** - Complete macro tracking
- ✅ **Exercise** - Activities with duration and calories
- ✅ **Natural Language** - "2 eggs and toast" gets parsed automatically

## Step 1: Sign Up for Nutritionix Developer Account

### 1a. Create Account

1. Go to https://www.nutritionix.com/business/api
2. Click **"Get Your API Key"**
3. Fill out the form:
   - **Name:** Your name
   - **Email:** Your email
   - **Company:** `Individual Developer` or `Personal Project`
   - **Use Case:** `Personal nutrition tracking application`

4. Click **Submit**

### 1b. Get Your API Credentials

After signing up:

1. Check your email for the **confirmation link**
2. Click the link to verify your email
3. You'll be redirected to your **Developer Dashboard**
4. You'll see:
   - **Application ID** (x-app-id)
   - **API Key** (x-app-key)

**Save these!** You'll need both.

---

## Step 2: Verify Your Free Tier

**Free tier includes:**
- ✅ **5,000 API requests per day** (plenty for personal use!)
- ✅ **Access to full food database**
- ✅ **Natural language parsing**
- ✅ **Nutrition data**

**No credit card required!** 🎉

---

## Step 3: Add Credentials to Configuration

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
        "NUTRITIONIX_APP_ID": "your_nutritionix_app_id",
        "NUTRITIONIX_API_KEY": "your_nutritionix_api_key"
      }
    }
  }
}
```

### For CLI:

Add to `.env`:
```bash
NUTRITIONIX_APP_ID=your_app_id_here
NUTRITIONIX_API_KEY=your_api_key_here
```

---

## Step 4: Test It!

Restart Claude Desktop and try:

### Log Food:
> "Search for chicken breast, log 150g to Nutritionix for lunch"

> "Log to Nutritionix: oatmeal 50g, banana 1 medium, protein powder 30g for breakfast"

### Log Exercise:
> "Log a 30 minute run to Nutritionix"

> "Log 45 minutes of strength training to Nutritionix"

---

## What Gets Logged

### Food Entries:
- Food name from USDA database
- Meal type (Breakfast, Lunch, Dinner, Snack)
- Serving size and unit
- Complete nutrition:
  - Calories
  - Protein (g)
  - Carbs (g)
  - Fat (g)
  - Fiber (g)
  - Sodium (mg)
  - Sugar (g)
- Date and time

### Exercise Entries:
- Exercise name
- Duration (minutes)
- Estimated calories burned
- Date

---

## Nutritionix Features

### 1. Natural Language Processing

Nutritionix can parse plain English:

> "2 scrambled eggs with cheese and whole wheat toast"

Gets automatically broken down into individual foods!

### 2. Huge Food Database

- **800,000+ foods**
- Restaurant items (McDonald's, Chipotle, etc.)
- Branded products
- Generic foods
- International cuisines

### 3. Accurate Nutrition Data

- USDA-verified data
- Brand-provided nutritional info
- Community-verified items

---

## Example Workflow

**Breakfast:**
> "Log to Nutritionix for breakfast: 2 eggs, 2 slices whole wheat toast, 1 banana"

**Lunch:**
> "Search for grilled chicken, log 200g to Nutritionix for lunch"

**Post-Workout:**
> "Log 60 minutes weight training to Nutritionix"

**Dinner:**
> "Log to Nutritionix for dinner: salmon 6oz, quinoa 1 cup, broccoli 1 cup"

**Check Progress:**
- Open Nutritionix mobile app or website
- See all your logged meals and totals!

---

## Nutritionix vs Other Apps

| Feature | Nutritionix | MyFitnessPal | Fitbit | Lose It! |
|---------|-------------|--------------|--------|----------|
| **Public API** | ✅ Yes | ❌ No | ✅ Yes | ⚠️ Restricted |
| **API Setup** | ⭐⭐⭐ Easy (API key) | ❌ Impossible | ⭐⭐ Medium (OAuth) | ❌ Very hard |
| **Food Database** | ✅ 800k+ | ✅ Largest | ⚠️ Limited | ✅ Large |
| **Free Tier** | ✅ 5k requests/day | ✅ | ✅ | ✅ |
| **Natural Language** | ✅ Excellent | ⚠️ Limited | ❌ | ⚠️ Limited |
| **Exercise Logging** | ✅ | ✅ | ✅ | ✅ |
| **Integration** | ✅ **Easy!** | ❌ Can't use | ✅ Working | ❌ Can't use |

**Winner for developers:** Nutritionix! 🏆

---

## Troubleshooting

### "Nutritionix credentials not configured"
- Check both `NUTRITIONIX_APP_ID` and `NUTRITIONIX_API_KEY` are in config
- Restart Claude Desktop

### "401 Unauthorized"
- Wrong API credentials
- Verify you copied them correctly from dashboard
- Check for extra spaces

### "429 Too Many Requests"
- You've hit the 5,000 requests/day limit
- Wait until midnight UTC for reset
- Consider upgrading if needed

### "Food not found"
- Try USDA search first, then log to Nutritionix
- Nutritionix will accept the USDA nutrition data
- Or use Nutritionix's natural language parsing

---

## Rate Limits

**Free Tier:**
- **5,000 requests per day**
- Resets at midnight UTC
- More than enough for personal use!

**Example daily usage:**
- 3 meals × 5 foods each = 15 requests
- 2 snacks × 2 foods = 4 requests  
- 2 exercise logs = 2 requests
- **Total:** ~21 requests/day

**You have plenty of headroom!** 🎉

---

## Privacy & Security

- ✅ API keys stored locally only
- ✅ Direct API calls to Nutritionix
- ✅ No intermediary servers
- ✅ You control your data
- ⚠️ Don't commit API keys to git
- ⚠️ Don't share keys publicly

---

## Mobile App (Optional)

**Nutritionix has a mobile app:**
- Download from App Store or Google Play
- Sign in with your account
- View your logged food and exercise
- Barcode scanner
- Recipe builder

**Use the API for logging, app for viewing!**

---

## Multi-Platform Strategy

**Best combination:**

1. **Nutritionix** - Primary nutrition tracking (easy API!)
2. **Fitbit** - Backup nutrition + workouts + body metrics
3. **Google Sheets** - Data analysis and charts
4. **TrainingPeaks** - Structured athletic training (when approved)

**Workflow:**
> "Log lunch to Nutritionix and Fitbit: chicken 150g, rice 100g, broccoli 100g"

This gives you:
- Nutritionix app for mobile viewing
- Fitbit for wearable integration
- Google Sheets for custom analysis

---

## Need Help?

- **Nutritionix API Docs:** https://docs.nutritionix.com/
- **Developer Support:** api@nutritionix.com
- **Community Forum:** https://community.nutritionix.com/

---

**The MyFitnessPal alternative that actually works!** 🍏 Nutritionix gives you full API access with easy setup and a massive food database!
