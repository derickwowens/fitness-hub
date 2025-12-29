# 🍎 MyFitnessPal Integration Setup

Log nutrition and exercise data directly to MyFitnessPal from Claude Desktop or CLI.

## Important Notes

**⚠️ MyFitnessPal API Status (Dec 2024):**
- MyFitnessPal deprecated their public API
- API access is now limited to **official partners**
- No self-service developer API available

## Alternatives

Since MFP's API is restricted, consider these options:

### Option 1: Google Sheets ✅ (Recommended)
- See [GOOGLE_SHEETS_SETUP.md](./GOOGLE_SHEETS_SETUP.md)
- Full control of your data
- Easy OAuth setup
- Beautiful visualizations

### Option 2: Export to CSV
- We can add export functionality
- Manually import to MyFitnessPal or any app
- No API needed!

### Option 3: Request API Access from MyFitnessPal
If you're a developer or company:
1. Visit https://www.myfitnesspal.com/api
2. Contact MyFitnessPal for partner API access
3. Explain your use case

## If You Have API Access

### Step 1: Get OAuth Access Token

MyFitnessPal uses OAuth 2.0:

1. **Register your app** at MyFitnessPal Developer Portal
2. **Get Client ID and Secret**
3. **Authorize** with these scopes:
   - `diary` - Read/write food diary
   - `exercise` - Log exercises

4. **Exchange code for token:**
```bash
curl -X POST https://www.myfitnesspal.com/oauth2/token \
  -d client_id=YOUR_CLIENT_ID \
  -d client_secret=YOUR_CLIENT_SECRET \
  -d code=AUTHORIZATION_CODE \
  -d grant_type=authorization_code
```

### Step 2: Add Token to Configuration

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
        "MFP_ACCESS_TOKEN": "your_myfitnesspal_access_token"
      }
    }
  }
}
```

#### For CLI:

Add to `.env`:
```bash
MFP_ACCESS_TOKEN=your_myfitnesspal_access_token
```

### Step 3: Test It

Restart Claude Desktop and ask:

> "Log 100g of chicken breast to MyFitnessPal for lunch"

> "Log a 30 minute run to MyFitnessPal"

## What Gets Logged

### Food Entries:
- Food name
- Meal (Breakfast/Lunch/Dinner/Snack)
- Portion size and unit
- Complete macros (calories, protein, carbs, fat)
- Date

### Exercise Entries:
- Exercise name
- Duration
- Calories burned
- Date

## Troubleshooting

### "MyFitnessPal API error: 401 Unauthorized"
- Token expired (refresh it)
- Invalid token
- Check API access is granted

### "MyFitnessPal adapter not configured"
- Add `MFP_ACCESS_TOKEN` to your config
- Restart Claude Desktop

## Recommended Alternative: Google Sheets

Since MyFitnessPal's API is restricted, **Google Sheets is the best option**:

✅ Easy OAuth setup (5 minutes)
✅ Full data control
✅ Beautiful spreadsheets with auto-calculated totals
✅ Export to any format
✅ No subscription needed
✅ Works immediately!

See [GOOGLE_SHEETS_SETUP.md](./GOOGLE_SHEETS_SETUP.md) to get started.

## Privacy & Security

- ✅ Tokens stored locally only
- ✅ Direct API calls to MyFitnessPal
- ✅ No intermediary servers
- ⚠️ Don't commit tokens to git
