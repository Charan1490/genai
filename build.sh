#!/bin/bash

# Build script for CareerAI Navigator
echo "🚀 Building CareerAI Navigator for production..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Not in project root directory"
    exit 1
fi

# Install dependencies and build client
echo "📦 Installing client dependencies..."
cd client
npm install

echo "🔨 Building client for production..."
npm run build

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "✅ Client build successful!"
    echo "📁 Build output in: client/dist"
else
    echo "❌ Client build failed!"
    exit 1
fi

# Go back to root
cd ..

echo "🎉 Build completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Deploy to Netlify using the netlify.toml configuration"
echo "2. Set environment variables in Netlify dashboard"
echo "3. Deploy backend to Heroku/Railway/Render"
echo "4. Update VITE_API_URL in Netlify environment variables"