---
name: healthdriver-readme
description: >
  Update and maintain the README.md for HealthDriver. Covers what sections to
  include, how to document new features, demo instructions, and the expected
  structure for hackathon judges and future contributors.
project: HealthDriver MVP
stack: Markdown · GitHub README
---

# README Update Agent — HealthDriver

## README Location: `README.md` (project root)

## Target Audiences (write for both)

1. **Hackathon judges** — need to understand the value prop in 10 seconds, run the app in 2 minutes.
2. **Future contributors / investors** — need architecture clarity and roadmap context.

## Required README Sections

Always maintain these sections in this order:

```markdown
# HealthDriver 🚑
> Tagline here

## The Problem
## The Solution
## Architecture
## Tech Stack
## Getting Started (Setup)
## Project Structure
## Medical Payload Schema
## Roadmap
## Team
```

## Updating the README After a New Feature

When a new feature is added, update these sections:

1. **Tech Stack table** — add new dependency if applicable.
2. **Architecture** — update ASCII diagram if data flow changes.
3. **Project Structure** — add new files.
4. **Roadmap** — move item from planned to shipped.

## Version Badges

Keep badges current with the actual SDK versions:

```markdown
[![Expo](https://img.shields.io/badge/Expo-54.0-black?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81-blue?logo=react)](https://reactnative.dev)
[![OpenAI](https://img.shields.io/badge/OpenAI-Whisper%20%2B%20GPT--4o--mini-green?logo=openai)](https://openai.com)
```

## README Commit Message Convention

```bash
git commit -m "docs(readme): add architecture diagram and getting started section"
git commit -m "docs(readme): update roadmap — mark SMS dispatch as shipped"
git commit -m "docs(readme): add demo screenshots for hackathon submission"
```
