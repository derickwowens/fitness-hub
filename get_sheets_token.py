from google_auth_oauthlib.flow import InstalledAppFlow

SCOPES = ['https://www.googleapis.com/auth/spreadsheets']

# Make sure credentials.json is in the same directory
flow = InstalledAppFlow.from_client_secrets_file(
    'credential.json',
    SCOPES
)

creds = flow.run_local_server(port=0)

print("\n" + "="*60)
print("✅ SUCCESS! Google Sheets OAuth Complete")
print("="*60 + "\n")
print(f"Access Token:\n{creds.token}\n")
print(f"Refresh Token:\n{creds.refresh_token}\n")
print("="*60)
print("📋 Copy the Access Token above and paste it into:")
print("~/Library/Application Support/Claude/claude_desktop_config.json")
print("="*60 + "\n")
