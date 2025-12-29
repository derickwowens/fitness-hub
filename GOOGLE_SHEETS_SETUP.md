# 📊 Google Sheets Integration Setup

Log your fitness data to a beautiful Google Sheets tracker with automatic calculations and charts!

## Why Google Sheets?

✅ **Super Easy Setup** - OAuth in 5-10 minutes
✅ **Full Data Control** - You own everything
✅ **Beautiful Visualizations** - Auto charts and summaries
✅ **Free Forever** - No subscription needed
✅ **Works Immediately** - No waiting for API approval

## What You Get

The integration creates a Google Sheet with **3 pre-formatted tabs**:

1. **Workouts** - Exercise, sets, reps, weight
2. **Cardio** - Runs, distance, duration, pace
3. **Nutrition** - Food, calories, macros by meal

## Step 1: Enable Google Sheets API

### 1a. Create a Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **"Create Project"**
3. Name it **"Fitness Hub"**
4. Click **Create**

### 1b. Enable the Google Sheets API

1. In your project, go to **"APIs & Services" → "Library"**
2. Search for **"Google Sheets API"**
3. Click it and click **"Enable"**

### 1c. Create OAuth Credentials

1. Go to **"APIs & Services" → "Credentials"**
2. Click **"Create Credentials" → "OAuth client ID"**
3. If prompted, configure the **OAuth consent screen**:
   - User Type: **External**
   - App name: **Fitness Hub**
   - User support email: Your email
   - Developer email: Your email
   - Scopes: Add **Google Sheets API** (`https://www.googleapis.com/auth/spreadsheets`)
4. Choose **Application type: Desktop app**
5. Name it **"Fitness Hub Desktop"**
6. Click **Create**
7. **Download the JSON** file (keep this safe!)

## Step 2: Get Your Access Token

### Option A: Quick OAuth (Recommended)

1. **Install Google's OAuth tool:**
```bash
pip install google-auth-oauthlib google-auth-httplib2
```

2. **Run the OAuth flow:**
```python
# save this as get_token.py
from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']

flow = InstalledAppFlow.from_client_secrets_file(
    'credentials.json',  # your downloaded JSON file
    SCOPES
)

creds = flow.run_local_server(port=0)
print(f"Access Token: {creds.token}")
print(f"Refresh Token: {creds.refresh_token}")
```

3. **Run it:**
```bash
python get_token.py
```

4. **Authorize in browser** when prompted
5. **Copy the access token**

### Option B: Using OAuth Playground

1. Go to https://developers.google.com/oauthplayground/
2. Click ⚙️ **OAuth 2.0 Configuration**
3. Check **"Use your own OAuth credentials"**
4. Enter your **Client ID** and **Client Secret**
5. In **Step 1**, select:
   - **Google Sheets API v4** → `https://www.googleapis.com/auth/spreadsheets`
6. Click **"Authorize APIs"**
7. Authorize and click **"Exchange authorization code for tokens"**
8. Copy the **Access token**

## Step 3: Create Your Fitness Tracker Sheet

### 3a. Initialize via CLI (Easiest!)

```bash
# Add token to .env first
echo "GOOGLE_SHEETS_TOKEN=your_access_token_here" >> .env

# Then in Claude Desktop, ask:
# "Initialize a new Google Sheets fitness tracker"
```

This creates a brand new spreadsheet with pre-formatted tabs!

### 3b. Or Use an Existing Sheet

1. Create a Google Sheet manually
2. Add three sheets named: **Workouts**, **Cardio**, **Nutrition**
3. Copy the Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
   ```

## Step 4: Add to Configuration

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
        "GOOGLE_SHEETS_TOKEN": "your_google_access_token",
        "GOOGLE_SHEETS_ID": "your_spreadsheet_id"
      }
    }
  }
}
```

**Note:** If you use `initialize_google_sheets`, it will return the Sheet ID - add it to config!

### For CLI:

Add to `.env`:
```bash
GOOGLE_SHEETS_TOKEN=your_access_token_here
GOOGLE_SHEETS_ID=your_spreadsheet_id
```

## Step 5: Test It!

Restart Claude Desktop and try:

### Initialize (First Time):
> "Initialize a new Google Sheets fitness tracker"

### Log Workouts:
> "Log my bench press workout to Sheets: 3 sets of 10 reps at 135 lbs"

### Log Cardio:
> "Log a 5km run in 30 minutes to Sheets"

### Log Nutrition:
> "Search for chicken breast, then log 100g to Sheets for lunch"

## What Gets Logged

### Workouts Sheet:
| Date | Exercise | Set # | Reps | Weight | Unit |
|------|----------|-------|------|--------|------|
| 2025-12-28 | Bench Press | 1 | 10 | 135 | lb |
| 2025-12-28 | Bench Press | 2 | 10 | 135 | lb |

### Cardio Sheet:
| Date | Type | Distance (km) | Duration (min) | Pace |
|------|------|---------------|----------------|------|
| 2025-12-28 | Run | 5 | 30 | 6:00 /km |

### Nutrition Sheet:
| Date | Meal | Food | Qty | Unit | Cal | Protein | Carbs | Fat | Fiber | Sodium |
|------|------|------|-----|------|-----|---------|-------|-----|-------|--------|
| 2025-12-28 | Lunch | Chicken breast | 100 | g | 108 | 22.5 | 0 | 1.9 | 0 | 66 |

## Advanced Features

### Add Formulas

Google Sheets auto-updates! Add formulas like:

**Total calories for the day:**
```
=SUMIF(A:A, TODAY(), F:F)
```

**Weekly workout volume:**
```
=SUMIF(A:A, ">=TODAY()-7", E:E)
```

### Create Charts

1. Select your data range
2. **Insert → Chart**
3. Choose chart type (line for trends, bar for comparisons)

### Share with Trainer

1. Click **Share** button
2. Add their email
3. Set permissions (View or Edit)

## Token Expiration

Google access tokens expire after **1 hour**. You'll need to:

1. **Use refresh tokens** (recommended for long-term use)
2. **Re-authenticate** when token expires

To use refresh tokens, update the adapter to handle refresh logic.

## Troubleshooting

### "Google Sheets adapter not configured"
- Check `GOOGLE_SHEETS_TOKEN` is in config
- Check `GOOGLE_SHEETS_ID` is set (if not using initialize)
- Restart Claude Desktop

### "403 Forbidden" or "401 Unauthorized"
- Token expired → Get new token
- Wrong scopes → Re-authorize with `/auth/spreadsheets` scope
- API not enabled → Enable Google Sheets API in Cloud Console

### "Sheet not found"
- Check the Sheet ID is correct
- Sheet must have tabs named: Workouts, Cardio, Nutrition
- Or use `initialize_google_sheets` to create it automatically

### Data not appearing
- Check you're looking at the right sheet
- Refresh the browser
- Check the sheet tab names match exactly

## Privacy & Security

- ✅ Tokens stored locally in your config
- ✅ Data goes directly to YOUR Google Sheet
- ✅ You control all permissions
- ✅ No intermediary servers
- ⚠️ Don't commit tokens to git
- ⚠️ Don't share tokens publicly

## Example Workflow

**Morning:**
> "Initialize Google Sheets tracker"

**After Workout:**
> "Log bench press: 5 sets of 5 reps at 225 lbs"
> "Log overhead press: 3 sets of 8 reps at 95 lbs"

**After Run:**
> "Log 10km run in 50 minutes"

**Lunch:**
> "Search for grilled chicken, log 150g to Sheets for lunch"

**Check Progress:**
Open your Google Sheet and see everything auto-logged with timestamps! 📊

## Tips

- **Pin the sheet** to your browser for quick access
- **Set up conditional formatting** to highlight PRs
- **Use Google Sheets mobile app** to view on the go
- **Create pivot tables** for monthly summaries
- **Export to CSV** anytime for backup or analysis

---

**Need help?** Google Sheets is the easiest and most flexible option. You can visualize, export, and own all your fitness data!
