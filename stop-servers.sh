#!/bin/bash

# Stop script for Product Variant & Bundle Management System

echo "🛑 Stopping servers..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Kill backend
if [ -f "backend.pid" ]; then
    BACKEND_PID=$(cat backend.pid)
    print_status "Stopping backend server (PID: $BACKEND_PID)..."
    kill $BACKEND_PID 2>/dev/null
    rm backend.pid
fi

# Kill frontend
if [ -f "frontend.pid" ]; then
    FRONTEND_PID=$(cat frontend.pid)
    print_status "Stopping frontend server (PID: $FRONTEND_PID)..."
    kill $FRONTEND_PID 2>/dev/null
    rm frontend.pid
fi

# Kill any remaining processes on ports 3000 and 4200
print_status "Ensuring ports 3000 and 4200 are free..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:4200 | xargs kill -9 2>/dev/null || true

print_success "All servers stopped!"