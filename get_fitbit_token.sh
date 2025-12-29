#!/bin/bash

CLIENT_ID="23TV83"
CLIENT_SECRET="bd31d6806cc26b917cf1b5b0bd2a311e"

# Check if code was provided
if [ -z "$1" ]; then
  echo "❌ Error: Authorization code required"
  echo ""
  echo "Usage: ./get_fitbit_token.sh YOUR_CODE_FROM_URL"
  echo ""
  echo "Example: ./get_fitbit_token.sh abc123def456"
  exit 1
fi

CODE="$1"

# Base64 encode credentials
AUTH=$(echo -n "$CLIENT_ID:$CLIENT_SECRET" | base64)

echo "🔄 Exchanging authorization code for access token..."
echo ""

# Exchange code for token
RESPONSE=$(curl -s -X POST https://api.fitbit.com/oauth2/token \
  -H "Authorization: Basic $AUTH" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=$CLIENT_ID" \
  -d "grant_type=authorization_code" \
  -d "redirect_uri=http://localhost:8080/callback" \
  -d "code=$CODE")

echo "$RESPONSE"
echo ""
echo "============================================================"
echo "✅ Copy the 'access_token' value above"
echo "📋 Add it to Claude Desktop config as FITBIT_ACCESS_TOKEN"
echo "============================================================"
