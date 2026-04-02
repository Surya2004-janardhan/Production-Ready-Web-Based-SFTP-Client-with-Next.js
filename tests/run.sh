#!/bin/bash

# Configuration
BASE_URL="http://localhost:3000"

# Check if application is running
if ! curl -s "$BASE_URL/api/health" | grep -q "ok"; then
  echo "Error: Application is not running or health check failed at $BASE_URL"
  exit 1
fi

echo "--- Starting SFTP Client Test Suite ---"

# Function to run tests in a directory
run_tests() {
  local dir=$1
  echo ""
  echo "Checking tests in: $dir"
  find $dir -name "*.test.ts" | while read test_file; do
    echo "Running: $test_file"
    node --test $test_file
    if [ $? -ne 0 ]; then
      echo "FAILED: $test_file"
      exit 1
    fi
  done
}

# Run Unit Tests
echo ""
echo ">>> PHASE 1: UNIT TESTS <<<"
run_tests "tests/unit"

# Run Integration Tests
echo ""
echo ">>> PHASE 2: INTEGRATION TESTS <<<"

echo "Running Positive Scenarios..."
run_tests "tests/integration/positive"

echo "Running Negative Scenarios..."
run_tests "tests/integration/negative"

echo "Running Edge Case Scenarios..."
run_tests "tests/integration/edge"

echo ""
echo "--- All Tests Completed Successfully! ---"
