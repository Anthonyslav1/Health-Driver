# HealthDriver 🚑
> AI-powered emergency dispatch that gives hospitals a medical pre-arrival brief before the ambulance arrives — structured by voice in under 10 seconds.

[![Expo](https://img.shields.io/badge/Expo-54.0-black?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.81-blue?logo=react)](https://reactnative.dev)
[![OpenAI](https://img.shields.io/badge/OpenAI-Whisper%20%2B%20GPT--4o--mini-green?logo=openai)](https://openai.com)

---

## The Problem

When a high-risk patient (diabetic, hypertensive, cardiac) reaches a hospital in a crisis, the ER team knows nothing about them. Critical minutes are lost to intake forms while the patient deteriorates.

## The Solution

HealthDriver lets a patient tap one button during a crisis, speak their symptoms, and our **AI Medical Scribe** instantly:
1. Transcribes their voice note (OpenAI Whisper)
2. Structures it into a standardized medical JSON payload (GPT-4o-mini)
3. Dispatches it to the hospital triage desk via SMS — **before the patient arrives**
4. Opens **GPS navigation** to guide the patient to the nearest partner hospital

The hospital team has a complete pre-arrival brief waiting. Zero paperwork. Zero delay.

---

## Architecture

```
[Patient Voice Note]
        │
        ▼
[expo-av Recording]  →  Local URI (.m4a)
        │
        ▼
[OpenAI Whisper]     →  Raw Transcript
        │
        ▼
[GPT-4o-mini]        →  Structured JSON Payload
        │
        ├──→  [SMS Dispatch]       →  Hospital Triage Desk
        │
        └──→  [GPS Navigation]     →  Google Maps / Apple Maps
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Mobile Frontend | React Native (Expo SDK 54) | Cross-platform app |
| Audio Recording | expo-av | Voice note capture |
| Transcription | OpenAI Whisper-1 | Speech → text |
| AI Structuring | GPT-4o-mini | Text → medical JSON |
| Navigation | Linking API + Google Maps | GPS turn-by-turn directions |
| State Management | React Context + useReducer | Lightweight global state |
| UI | expo-linear-gradient + Animated API | Premium dark UI with animations |
| SMS Dispatch | Africa's Talking / Termii | Hospital notification (roadmap) |

---

## Getting Started

### Prerequisites
- Node.js 18+
- Expo Go on your device ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- OpenAI API key _(optional — works in demo mode without one)_

### Install
```bash
git clone https://github.com/Anthonyslav1/Health-Driver.git
cd Health-Driver
npm install
```

### Configure API Key
Open `src/utils/api.js` and replace:
```js
const OPENAI_API_KEY = 'sk-YOUR_KEY_HERE';
```
> **No key?** The app auto-detects this and runs with a realistic mock payload. The full UI golden path still works perfectly for demos.

### Run
```bash
npx expo start
```
Scan the QR code with Expo Go on your physical device.

---

## Project Structure

```
healthdriver/
├── App.js                          # State-based screen router + providers
├── app.json                        # Expo config with mic permissions
├── src/
│   ├── constants/
│   │   └── theme.js                # Design tokens + mock patient/hospital data
│   ├── context/
│   │   └── AppContext.js           # Global state (IDLE→RECORDING→PROCESSING→DISPATCHED)
│   ├── screens/
│   │   ├── DashboardScreen.js      # Screen 1: Patient profile + pulsing record button
│   │   ├── ProcessingScreen.js     # Screen 2: AI scribe loading (4-step progress)
│   │   └── DispatchScreen.js       # Screen 3: JSON payload + GPS navigation
│   └── utils/
│       └── api.js                  # OpenAI Whisper + GPT-4o-mini pipeline
```

---

## Medical Payload Schema

```json
{
  "patient_id": "AUTH_123",
  "known_conditions": ["Diabetes Type 2"],
  "chief_complaint": "Patient feeling dizzy and confused, likely hypoglycemic.",
  "severity_flag": "HIGH - IMMEDIATE TRIAGE",
  "recommended_specialist": "Endocrinologist / ER Attending",
  "eta_minutes": 15
}
```

---

## Roadmap

### ✅ v1.0 — Hackathon MVP
- Voice recording with expo-av
- Whisper transcription + GPT-4o-mini structuring
- Mock SMS dispatch with beautiful JSON payload display
- GPS navigation to partner hospital (Google Maps / Apple Maps)
- Minimum recording duration enforcement
- Animated premium dark UI

### 🔜 v1.1 — Post-Hackathon
- Real SMS via Africa's Talking / Termii
- Live patient GPS coordinates in payload
- Multi-hospital selection with nearest-hospital routing

### 🔭 Future
- EHR/EMR integration for auto-filled patient history
- Hospital dashboard to receive and acknowledge briefs
- Offline recording with background sync

---

## Team

Built for the 48-hour hackathon. Fast medicine. Clean code.
