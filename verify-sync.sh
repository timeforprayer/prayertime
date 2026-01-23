#!/bin/bash

# Verification script to ensure all files are synced to GitHub

echo "🔍 Verifying repository sync..."
echo ""

# Check git status
echo "📊 Git Status:"
git status -sb
echo ""

# List all tracked files
echo "📁 Tracked Files:"
git ls-files
echo ""

# Check if local and remote are in sync
echo "🔄 Sync Status:"
LOCAL_COMMIT=$(git rev-parse HEAD)
REMOTE_COMMIT=$(git rev-parse origin/main)

if [ "$LOCAL_COMMIT" = "$REMOTE_COMMIT" ]; then
    echo "✅ Local and remote are in sync!"
    echo "   Local:  $LOCAL_COMMIT"
    echo "   Remote: $REMOTE_COMMIT"
else
    echo "⚠️  Local and remote are NOT in sync!"
    echo "   Local:  $LOCAL_COMMIT"
    echo "   Remote: $REMOTE_COMMIT"
    echo ""
    echo "Run: git push origin main"
fi
echo ""

# List recent commits
echo "📝 Recent Commits:"
git log --oneline -5
echo ""

# Check for uncommitted changes
if [ -z "$(git status --porcelain)" ]; then
    echo "✅ Working directory is clean"
else
    echo "⚠️  You have uncommitted changes:"
    git status --short
fi

