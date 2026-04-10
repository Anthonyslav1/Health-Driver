---
name: healthdriver-rn-screens
description: >
  Build, edit, or extend React Native (Expo) screen components for HealthDriver.
  Covers layout patterns, StyleSheet conventions, Animated API usage,
  and the dark medical-emergency design language used across all screens.
project: HealthDriver MVP
stack: React Native · Expo · StyleSheet · Animated API · expo-linear-gradient
---

# React Native Screen Agent — HealthDriver

## Project Layout

```
healthdriver/
├── App.js                          ← Root: State-based screen routing + AppProvider
├── src/
│   ├── constants/theme.js          ← Design tokens, mock patient/hospital data
│   ├── context/AppContext.js       ← Global state (IDLE→RECORDING→PROCESSING→DISPATCHED)
│   ├── screens/
│   │   ├── DashboardScreen.js      ← Screen 1: Profile + pulsing record button
│   │   ├── ProcessingScreen.js     ← Screen 2: AI scribe loading steps
│   │   └── DispatchScreen.js       ← Screen 3: JSON payload confirmation
│   └── utils/api.js                ← OpenAI pipeline (Whisper + GPT-4o-mini)
```

## Navigation Pattern

This app uses state-based routing (no react-navigation) via AppContext:

```js
// App.js switches screens based on state.appState
switch (state.appState) {
  case STATES.PROCESSING:  return <ProcessingScreen />;
  case STATES.DISPATCHED:  return <DispatchScreen />;
  default:                 return <DashboardScreen />;
}
```

State transitions:
- `IDLE` → `RECORDING` → `PROCESSING` → `DISPATCHED` → (reset) → `IDLE`

## Design Token Reference

All screens import from `src/constants/theme.js`. Key tokens:

```js
COLORS.bg          // '#0A0E1A' — Deep navy main background
COLORS.bgCard      // '#111827' — Card/panel background
COLORS.danger      // '#EF4444' — Emergency red (recording, HIGH severity)
COLORS.success     // '#10B981' — Dispatch success green
COLORS.accent      // '#3B82F6' — Processing blue
COLORS.warning     // '#F59E0B' — MODERATE severity
COLORS.textPrimary // '#F9FAFB' — Primary text
COLORS.textMuted   // '#6B7280' — Secondary text, labels
```

## Screen Anatomy Rules

### Every screen must:
1. Use `COLORS.bg` as root background color.
2. Use `paddingTop: 60` or higher for status bar clearance.
3. Never use a `<View>` shadow on Android without `elevation` — use both `shadow*` props and `elevation`.
4. Read global state from `useApp()` — never pass props between screens manually.
5. Import design tokens from `../constants/theme` — never hardcode hex values inline.

## Animated API Patterns

### Pulsing Ring (DashboardScreen)
```js
Animated.loop(
  Animated.sequence([
    Animated.timing(scale, { toValue: 1.08, duration: 1200, useNativeDriver: true }),
    Animated.timing(scale, { toValue: 1,    duration: 1200, useNativeDriver: true }),
  ])
).start();
```

### Slide-Up + Fade-In (DispatchScreen)
```js
Animated.parallel([
  Animated.timing(slideUp, { toValue: 0, duration: 600, delay: 700, useNativeDriver: true }),
  Animated.timing(fade,    { toValue: 1, duration: 600, delay: 700, useNativeDriver: true }),
]).start();
```

### Spring Pop (checkmark reveal)
```js
Animated.spring(scale, { toValue: 1, tension: 100, friction: 6, useNativeDriver: true }).start();
```

## Adding a New Screen

1. Create `src/screens/NewScreen.js`.
2. Import `useApp` and destructure only what you need.
3. Add a new state to `STATES` in `AppContext.js`.
4. Add the case to `App.js` switch statement.
5. Use `COLORS` tokens — never hardcode hex values.
6. Font sizes: labels=10-11, body=13-14, headings=22-28, stat values=20-24.

## Common Gotchas

| Problem | Fix |
|---|---|
| Styles not applying on Android | Add `elevation` alongside `shadow*` props |
| Content hidden behind status bar | Use `paddingTop: 60` or `SafeAreaView` |
| Animated not smooth | Always `useNativeDriver: true` unless using layout props (width/height) |
| Text overflowing JSON card | Set `flexWrap: 'wrap'` on the row View |
