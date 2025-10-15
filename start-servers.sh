#!/bin/bash

# Startup script for Product Variant & Bundle Management System

echo "🚀 Starting Product Variant & Bundle Management System"
echo "======================================================"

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

# Change to project root
cd "$(dirname "$0")"

print_status "Starting backend server..."
cd backend
if [ ! -d "node_modules" ]; then
    print_status "Installing backend dependencies..."
    npm install
fi

# Start backend in background
print_status "Starting backend on port 3000..."
npm run dev &
BACKEND_PID=$!
echo $BACKEND_PID > ../backend.pid

# Wait for backend to start
print_status "Waiting for backend to be ready..."
sleep 5

# Check if backend is running
if curl -s http://localhost:3000/health > /dev/null 2>&1; then
    print_success "Backend server is running on port 3000"
else
    print_error "Backend failed to start"
    exit 1
fi

# Start frontend
cd ../frontend
if [ ! -d "node_modules" ]; then
    print_status "Installing frontend dependencies..."
    npm install
fi

print_status "Starting frontend on port 4200..."
ng serve &
FRONTEND_PID=$!
echo $FRONTEND_PID > ../frontend.pid

# Wait for frontend to start
print_status "Waiting for frontend to be ready..."
sleep 10

# Check if frontend is running
if curl -s http://localhost:4200 > /dev/null 2>&1; then
    print_success "Frontend server is running on port 4200"
else
    print_error "Frontend failed to start"
    exit 1
fi

print_success "Both servers are now running!"
echo ""
echo "🌐 Frontend: http://localhost:4200"
echo "🔌 Backend API: http://localhost:3000"
echo "📚 API Docs: http://localhost:3000/api-docs"
echo "📊 ERD Viewer: http://localhost:3000/erd-viewer"
echo ""
echo "To run tests: ./result.sh"
echo "To stop servers: ./stop-servers.sh"