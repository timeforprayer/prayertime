# 🔄 Repository Sync Verification

## Quick Check

Run this to verify everything is synced:

```bash
./verify-sync.sh
```

## Manual Verification

1. **Check git status:**
   ```bash
   git status
   ```
   Should show: "nothing to commit, working tree clean"

2. **Verify remote sync:**
   ```bash
   git log origin/main --oneline -1
   git log HEAD --oneline -1
   ```
   Both should show the same commit hash

3. **List all tracked files:**
   ```bash
   git ls-files
   ```
   Should include: index.html, script.js, styles.css, quran.js, adkar.js

## If Production Doesn't Match Local

### Step 1: Verify Sync
```bash
./verify-sync.sh
```

### Step 2: Force Push (if needed)
```bash
git push origin main --force-with-lease
```

### Step 3: Clear GitHub Pages Cache
1. Go to: https://github.com/rmalek98/prayertime/settings/pages
2. Click "Save" to trigger rebuild
3. Wait 1-2 minutes

### Step 4: Clear Browser Cache
- Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Or use incognito/private browsing mode

## All Files Should Be Tracked

✅ index.html
✅ script.js
✅ styles.css
✅ quran.js
✅ adkar.js
✅ README.md
✅ DEPLOYMENT.md
✅ .gitignore
✅ verify-sync.sh

## Current Status

Last verified: All files are synced and pushed to GitHub.

