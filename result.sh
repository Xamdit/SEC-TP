#!/bin/bash

# Test execution script for Product Variant & Bundle Management System

echo "🧪 Running comprehensive test suite for Product Variant & Bundle Management System"
echo "=================================================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Function to wait for server to be ready
wait_for_server() {
    local url=$1
    local max_attempts=30
    local attempt=1
    
    print_status "Waiting for server at $url to be ready..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" > /dev/null 2>&1; then
            print_success "Server at $url is ready!"
            return 0
        fi
        print_status "Attempt $attempt/$max_attempts - Server not ready yet..."
        sleep 2
        ((attempt++))
    done
    
    print_error "Server at $url failed to become ready after $max_attempts attempts"
    return 1
}

# Check if backend is running on port 3000
print_status "Checking backend server..."
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    print_error "Backend server is not running on port 3000"
    print_status "Starting backend server..."
    cd backend
    npm run dev > /dev/null 2>&1 &
    BACKEND_PID=$!
    cd ..
    
    if ! wait_for_server "http://localhost:3000/health"; then
        print_error "Failed to start backend server"
        exit 1
    fi
else
    print_success "Backend server is already running"
fi

# Check if frontend is running on port 4200
print_status "Checking frontend server..."
if ! curl -s http://localhost:4200 > /dev/null 2>&1; then
    print_error "Frontend server is not running on port 4200"
    print_status "Starting frontend server..."
    cd frontend
    npm start > /dev/null 2>&1 &
    FRONTEND_PID=$!
    cd ..
    
    if ! wait_for_server "http://localhost:4200"; then
        print_error "Failed to start frontend server"
        exit 1
    fi
else
    print_success "Frontend server is already running"
fi

print_success "Both servers are running and accessible"

# Change to cypress-tests directory
cd cypress-tests

print_status "Running Cypress E2E tests..."
npm test

TEST_EXIT_CODE=$?

print_status "Test execution completed with exit code: $TEST_EXIT_CODE"
echo ""
echo "� Check the test results above for detailed information"
echo "📹 Videos and screenshots are available in cypress/videos and cypress/screenshots"

# Return the test exit code
exit $TEST_EXIT_CODE