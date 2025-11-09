#!/bin/bash

# Hand Horse API - Production Deploy Script
# This script deploys the application to production

set -e

echo "🚀 Hand Horse API - Production Deploy"
echo "====================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ package.json not found. Make sure you're in the project root directory."
    exit 1
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found. Please create it from .env.example"
    exit 1
fi

# Load environment variables
source .env

# Validate required environment variables
REQUIRED_VARS=("DATABASE_URL" "JWT_SECRET" "NODE_ENV")
for var in "${REQUIRED_VARS[@]}"; do
    if [ -z "${!var}" ]; then
        echo "❌ Required environment variable $var is not set"
        exit 1
    fi
done

if [ "$NODE_ENV" != "production" ]; then
    echo "⚠️  NODE_ENV is not set to 'production'. Current value: $NODE_ENV"
    read -p "Continue anyway? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "✅ Environment validation passed"

# Install production dependencies
echo "📦 Installing production dependencies..."
npm ci --only=production

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run db:generate

# Build the application
echo "🏗️  Building application..."
npm run build

# Run database migrations
echo "🗄️  Running database migrations..."
npm run db:deploy

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads/animals
mkdir -p logs

# Set proper permissions
chmod 755 uploads
chmod 755 logs

# Test the build
echo "🧪 Testing the build..."
if [ -f "dist/server.js" ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed - dist/server.js not found"
    exit 1
fi

# Health check function
health_check() {
    local url="$1"
    local max_attempts=30
    local attempt=1
    
    echo "🏥 Performing health check..."
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f -s "$url/health" > /dev/null 2>&1; then
            echo "✅ Health check passed"
            return 0
        fi
        
        echo "⏳ Attempt $attempt/$max_attempts - waiting for server..."
        sleep 2
        ((attempt++))
    done
    
    echo "❌ Health check failed after $max_attempts attempts"
    return 1
}

# Start the application in background for testing
echo "🚀 Starting application for testing..."
NODE_ENV=production node dist/server.js &
SERVER_PID=$!

# Wait a moment for server to start
sleep 5

# Perform health check
APP_URL=${APP_URL:-http://localhost:3000}
if health_check "$APP_URL"; then
    echo "✅ Application is running successfully"
else
    echo "❌ Application failed to start properly"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
fi

# Stop test server
kill $SERVER_PID 2>/dev/null || true
sleep 2

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Deployment Summary:"
echo "   - Environment: $NODE_ENV"
echo "   - App URL: $APP_URL"
echo "   - Database: Connected"
echo "   - Build: ✅ Success"
echo "   - Health Check: ✅ Passed"
echo ""
echo "🚀 To start the production server:"
echo "   npm start"
echo ""
echo "🐳 Or use Docker:"
echo "   docker-compose up -d"
echo ""
echo "📚 Useful commands:"
echo "   - View logs: tail -f logs/app.log"
echo "   - Database studio: npm run db:studio"
echo "   - API docs: $APP_URL/api-docs"
echo ""
