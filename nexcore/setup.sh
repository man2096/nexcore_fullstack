#!/bin/bash
# Nexcore Full-Stack Setup Script
set -e

echo "🚀 Setting up Nexcore backend..."
cd backend

# Install dependencies
npm install

# Copy .env if it doesn't exist
if [ ! -f .env ]; then
  cp .env.example .env
  echo "📋 Created .env from .env.example — please fill in your values"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit backend/.env with your MongoDB URI and SMTP credentials"
echo "  2. Run: cd backend && npm run dev"
echo "  3. Open frontend/public/index.html in your browser"
echo ""
echo "  API will be at: http://localhost:5000/api"
echo "  Health check:   http://localhost:5000/api/health"
echo ""
echo "  Create first admin:"
echo '  curl -X POST http://localhost:5000/api/auth/register \'
echo '    -H "Content-Type: application/json" \'
echo '    -d '"'"'{"name":"Admin","email":"admin@nexcore.in","password":"yourpassword"}'"'"
