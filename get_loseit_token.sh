#!/bin/bash

CLIENT_ID="$1"
CLIENT_SECRET="$2"
CODE="$3"

if [ -z "$CODE" ]; then
  echo "❌ Error: Missing required arguments"
  echo ""
  echo "Usage: ./get_loseit_token.sh CLIENT_ID CLIENT_SECRET AUTHORIZATION_CODE"
  echo ""
  echo "Example: ./get_loseit_token.sh abc123 def456 xyz789"
  exit 1
fi

echo "🔄 Exchanging authorization code for Lose It! access token..."
echo ""

# Base64 encode credentials
AUTH=$(echo -n "$CLIENT_ID:$CLIENT_SECRET" | base64)

# Exchange code for token
RESPONSE=$(curl -s -X POST https://api.loseit.com/oauth/token \
  -H "Authorization: Basic $AUTH" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "code=$CODE" \
  -d "redirect_uri=http://localhost:8080/callback")

echo "$RESPONSE"
echo ""
echo "============================================================"
echo "✅ Copy the 'access_token' value above"
echo "📋 Add it to Claude Desktop config as LOSEIT_ACCESS_TOKEN"
echo "============================================================"
