---
name: healthdriver-git-workflow
description: >
  Commit, branch, and push code changes for the HealthDriver project.
  Covers commit message conventions, branch naming, pre-commit checklist,
  and the sequence for safely committing sensitive files like api.js.
project: HealthDriver MVP
stack: Git · GitHub
---

# Git Commit Agent — HealthDriver

## ⚠️ API Key Safety — ALWAYS CHECK FIRST

Before any commit touching `src/utils/api.js`, verify the API key is not hardcoded:

```bash
grep -n "sk-" src/utils/api.js
```

If a real key appears:
1. Replace it with `'YOUR_OPENAI_API_KEY_HERE'` immediately.
2. If already committed: rotate the key on platform.openai.com NOW — consider it compromised.
3. Move to `.env` and read via `expo-constants` or `process.env`.

## Commit Message Convention

Format: `<type>(<scope>): <short description>`

| Type | When to use |
|---|---|
| `feat` | New feature or screen |
| `fix` | Bug fix |
| `style` | UI/styling only (no logic change) |
| `refactor` | Code restructure, no behavior change |
| `chore` | Deps, config, build tooling |
| `docs` | README, comments, SKILL files |

### Examples
```
feat(dashboard): add pulsing ring animation to record button
fix(api): handle JSON parse failure from GPT response
style(dispatch): improve JSON syntax highlighting colors
refactor(context): extract patient profile to separate constants file
chore(deps): add expo-av and expo-linear-gradient packages
docs(readme): update setup instructions for Expo Go demo
```

## Standard Commit Sequence

```bash
# 1. Check what's changed
git status
git diff

# 2. Stage files deliberately (never use git add .)
git add App.js
git add src/context/AppContext.js
git add src/screens/DashboardScreen.js
git add src/screens/ProcessingScreen.js
git add src/screens/DispatchScreen.js
git add src/utils/api.js      # ← ONLY after verifying no real API key

# 3. Review staged changes
git diff --cached

# 4. Commit with a descriptive message
git commit -m "feat(mvp): implement full golden path - record → scribe → dispatch"

# 5. Push
git push origin main
```

## Branch Strategy (Hackathon)

Keep it simple — two branches only:

```
main          ← Demo-ready, always working
dev           ← Active development
```

## Pre-Demo Commit Checklist

Run this before the hackathon demo:

```bash
# 1. Verify API key is safe
grep -n "sk-" src/utils/api.js   # Should show nothing or placeholder

# 2. Ensure no debug logs that expose credentials
grep -rn "console.log.*sk-" src/

# 3. Confirm app starts cleanly
npx expo start --clear

# 4. Tag the demo build
git tag -a v1.0-demo -m "Hackathon demo build"
git push origin v1.0-demo
```

## Commit Atomicity Rule

Each commit should represent one complete, working change:
- ✅ One screen per commit when building fresh
- ✅ One bug fix per commit
- ✅ Keeping SKILL.md updates in separate `docs` commits
- ❌ Avoid committing half-finished features
- ❌ Avoid bundling unrelated changes
