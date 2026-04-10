---
name: healthdriver-openai-integration
description: >
  Manage the HealthDriver AI Medical Scribe pipeline in src/utils/api.js.
  Covers Whisper audio transcription, GPT-4o-mini JSON structuring, prompt
  engineering, error handling, and the mock fallback for demo mode.
project: HealthDriver MVP
stack: OpenAI Whisper · GPT-4o-mini · React Native fetch · FormData
---

# OpenAI Integration Agent — HealthDriver

## File: `src/utils/api.js`

This file owns the entire AI pipeline. Key exports:

```js
processAudioToMedicalBrief(audioUri, patient, hospital) → Promise<{ transcription, medicalPayload }>
processAudioMock() → Promise<{ transcription, medicalPayload }>
isApiKeyConfigured() → boolean
```

## Pipeline: 3 Stages

```
[Stage 1]  expo-av URI  →  Whisper-1  →  raw transcript string
[Stage 2]  transcript + patient profile  →  GPT-4o-mini  →  JSON payload
[Stage 3]  JSON payload  →  dispatchViaSMS (console log mock)  →  success
```

## Stage 1 — Whisper Transcription

**Key implementation detail**: Do NOT set `Content-Type: application/json` on the FormData request — let the browser/RN runtime set the multipart boundary automatically.

```js
const formData = new FormData();
formData.append('file', {
  uri: audioUri,
  type: 'audio/m4a',
  name: 'recording.m4a',
});
formData.append('model', 'whisper-1');
formData.append('language', 'en');  // Speeds up transcription significantly

const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
  method: 'POST',
  headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
  // NO Content-Type header here
  body: formData,
});
```

**Expected response**: `{ text: "I feel dizzy and my vision is blurry..." }`

## Stage 2 — GPT-4o-mini JSON Structuring

### System Prompt Rules
- Output **only valid JSON, no markdown, no backticks**.
- `temperature: 0.1` — deterministic structured output for medical data.
- Provide the exact JSON schema in the system prompt.
- Include severity rules directly in the prompt.

### Required Output Schema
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

### Severity Rules
| severity_flag value | When to use |
|---|---|
| `"HIGH - IMMEDIATE TRIAGE"` | Life-threatening, urgent symptoms |
| `"MODERATE - PRIORITY"` | Serious but stable |
| `"LOW - ROUTINE"` | Non-urgent, monitoring needed |

### JSON Parse Safety
```js
try {
  return JSON.parse(raw);
} catch {
  const cleaned = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}
```

## Stage 3 — SMS Dispatch (Mock)

`dispatchViaSMS()` logs the payload to console. In production, replace with Africa's Talking, Termii, or Twilio.

## Mock Fallback (Demo Mode)

When `isApiKeyConfigured()` returns false, the pipeline returns a realistic mock payload after a 3s simulated delay. **Always keep this fallback active** — it saves you on stage if the API is slow.

## Error Handling Contract

The pipeline throws on any API failure. The caller (DashboardScreen) catches errors and falls back to mock data with an Alert. The flow always reaches DispatchScreen.

## Updating the OpenAI Key

1. Open `src/utils/api.js`.
2. Replace `'YOUR_OPENAI_API_KEY_HERE'` with your actual key.
3. Never commit the key. For production, use `.env` and `expo-constants`.
