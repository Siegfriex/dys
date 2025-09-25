#!/bin/bash
# deploy.sh
echo "🚀 Starting deployment for dyss project..."

# 1. Deploy Firebase Rules
echo "📦 Deploying Firestore and Storage rules..."
firebase deploy --only firestore:rules,storage:rules --project=dyss-7374

# 2. Deploy Cloud Functions
echo "⚙️ Deploying Cloud Functions..."
cd functions
npm install
cd ..
firebase deploy --only functions --project=dyss-7374

# 3. Deploy Frontend
echo "🌐 Deploying Frontend..."
cd frontend
npm install
npm run build
cd ..
firebase deploy --only hosting --project=dyss-7374

echo "✅ Deployment complete!"