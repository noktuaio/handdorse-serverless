#!/bin/bash

# Hand Horse API - Setup Script
# This script sets up the development environment

set -e

echo "🐎 Hand Horse API - Setup Script"
echo "================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found. Make sure PostgreSQL is installed and running."
    echo "   You can also use Docker: docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:15"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating environment file..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your database credentials"
else
    echo "✅ Environment file already exists"
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npm run db:generate

# Check if database is accessible
echo "🔍 Checking database connection..."
if npm run db:migrate --silent > /dev/null 2>&1; then
    echo "✅ Database connection successful"
    
    # Ask if user wants to seed the database
    read -p "🌱 Do you want to seed the database with sample data? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🌱 Seeding database..."
        npm run db:seed
        echo "✅ Database seeded successfully"
        echo ""
        echo "🔐 Demo user credentials:"
        echo "   Email: demo@handhorseapi.com"
        echo "   Password: 123456"
    fi
else
    echo "❌ Database connection failed. Please check your DATABASE_URL in .env"
    echo "   Make sure PostgreSQL is running and the database exists"
fi

# Create uploads directory
echo "📁 Creating uploads directory..."
mkdir -p uploads/animals
chmod 755 uploads

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📚 Next steps:"
echo "   1. Edit .env file with your configuration"
echo "   2. Start development server: npm run dev"
echo "   3. Visit API docs: http://localhost:3000/api-docs"
echo "   4. Health check: http://localhost:3000/health"
echo ""
echo "🐳 For Docker setup:"
echo "   docker-compose up -d"
echo ""
