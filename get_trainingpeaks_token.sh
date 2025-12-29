#!/bin/bash

CLIENT_ID="$1"
CLIENT_SECRET="$2"
CODE="$3"

if [ -z "$CODE" ]; then
  echo "❌ Error: Missing required arguments"
  echo ""
  echo "Usage: ./get_trainingpeaks_token.sh CLIENT_ID CLIENT_SECRET AUTHORIZATION_CODE"
  echo ""
  echo "Example: ./get_trainingpeaks_token.sh abc123 def456 xyz789"
  exit 1
fi

echo "🔄 Exchanging authorization code for TrainingPeaks access token..."
echo ""

# Exchange code for token
RESPONSE=$(curl -s -X POST https://oauth.trainingpeaks.com/oauth/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "grant_type=authorization_code" \
  -d "client_id=$CLIENT_ID" \
  -d "client_secret=$CLIENT_SECRET" \
  -d "code=$CODE" \
  -d "redirect_uri=http://localhost:8080/callback")

echo "$RESPONSE"
echo ""
echo "============================================================"
echo "✅ Copy the 'access_token' value above"
echo "📋 Add it to Claude Desktop config as TRAININGPEAKS_ACCESS_TOKEN"
echo "============================================================"
