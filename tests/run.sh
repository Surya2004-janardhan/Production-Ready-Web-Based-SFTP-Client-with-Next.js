#!/bin/bash

# Configuration
BASE_URL="http://localhost:3000"

# Check if application is running
if ! curl -s "$BASE_URL/api/health" | grep -q "ok"; then
  echo "Error: Application is not running or health check failed at $BASE_URL"
  exit 1
fi

echo "--- Running SFTP API Integration Tests ---"
# We use node's built-in test runner
node --test tests/api.test.ts

if [ $? -eq 0 ]; then
  echo "--- API Tests Passed! ---"
else
  echo "--- API Tests Failed! ---"
  exit 1
fi

echo "--- Tests Completed ---"
