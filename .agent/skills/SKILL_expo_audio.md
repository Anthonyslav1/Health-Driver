---
name: healthdriver-expo-audio
description: >
  Manage audio recording in HealthDriver using expo-av.
  Covers permission flow, recording lifecycle, quality presets,
  URI handling, and common React Native audio gotchas.
project: HealthDriver MVP
stack: expo-av · Audio API · React Native permissions
---

# Expo Audio Agent — HealthDriver

## File: `src/screens/DashboardScreen.js`

Audio recording lives entirely in DashboardScreen. The recording URI is stored in AppContext via dispatch and consumed by ProcessingScreen → api.js.

## Permission Flow

Always request permissions on component mount, not on button press:

```js
useEffect(() => {
  (async () => {
    const { status } = await Audio.requestPermissionsAsync();
    setHasPermission(status === 'granted');
  })();
}, []);
```

If `status !== 'granted'`, show an `Alert` and return early from `startRecording()`.

## Audio Mode (iOS Critical)

Must be set before recording starts on iOS, or audio will fail silently:

```js
await Audio.setAudioModeAsync({
  allowsRecordingIOS: true,
  playsInSilentModeIOS: true,   // Records even when phone is on silent
});
```

## Recording Lifecycle

```
[IDLE]
  ↓ startRecording()
[RECORDING]  ← setIsRecording(true), recordingObj stored in useRef
  ↓ stopRecording()
[STOPPED]    ← URI extracted, state transitions to PROCESSING
```

### Start
```js
const { recording } = await Audio.Recording.createAsync(
  Audio.RecordingOptionsPresets.HIGH_QUALITY  // m4a, 44.1kHz — ideal for Whisper
);
recordingRef.current = recording;
setIsRecording(true);
```

### Stop + Extract URI
```js
await recordingRef.current.stopAndUnloadAsync();
const uri = recordingRef.current.getURI();  // Local file URI: file:///...
recordingRef.current = null;
dispatch({ type: 'STOP_RECORDING', payload: uri });
```

## Quality Preset Details

`HIGH_QUALITY` preset outputs:
- Format: `.m4a` (AAC)
- Sample rate: 44,100 Hz
- Channels: 1 (mono)
- Bit rate: 128,000 bps

This is optimal for Whisper. Do not use `LOW_QUALITY` — Whisper accuracy degrades significantly.

## Minimum Recording Duration

Whisper needs at least 2-3 seconds for a useful transcript. Enforce this:

```js
const MIN_RECORDING_DURATION_MS = 2000;
const elapsed = Date.now() - recordingStartTime.current;
if (elapsed < MIN_RECORDING_DURATION_MS) {
  Alert.alert('Too Short', 'Please record for at least 2 seconds.');
  return;
}
```

## Common Problems

| Problem | Cause | Fix |
|---|---|---|
| Recording starts but Whisper returns empty | `allowsRecordingIOS` not set | Call `setAudioModeAsync` before `createAsync` |
| `getURI()` returns null | Recording not stopped before calling getURI | Always `await stopAndUnloadAsync()` first |
| Permission dialog doesn't appear | Already denied previously | Show alert pointing to Settings |
| App crashes on second recording | Previous recording object not unloaded | Always `stopAndUnloadAsync` and reset ref |
| Audio plays through speaker during record | Not setting `playsInSilentModeIOS` | Include in `setAudioModeAsync` call |

## Expo Go Compatibility

`expo-av` works in Expo Go without any additional native build steps. No `app.json` plugin is required for basic recording — only for advanced use cases.
