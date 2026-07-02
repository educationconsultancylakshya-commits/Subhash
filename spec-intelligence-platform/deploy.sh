#!/bin/bash
# One-click GitHub deployment helper
# Usage: ./deploy.sh <your-github-username> <repo-name>

set -e
USER=${1:-"your-username"}
REPO=${2:-"spec-intelligence-platform"}

echo "🚀 Deploying SpecIQ to github.com/$USER/$REPO"

git init -b main 2>/dev/null || true
git add .
git commit -m "Deploy SpecIQ platform" 2>/dev/null || true
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$USER/$REPO.git"

echo ""
echo "✅ Ready to push. Now run:"
echo "   git push -u origin main"
echo ""
echo "Then enable GitHub Pages:"
echo "   Settings → Pages → Source: 'main' branch → root"
echo ""
echo "Your site will be live at:"
echo "   https://$USER.github.io/$REPO/"
