import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
  Platform,
  Vibration,
} from 'react-native';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp, STATES } from '../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import {
  processAudioToMedicalBrief,
  processAudioMock,
  isApiKeyConfigured,
} from '../utils/api';

const MIN_RECORDING_DURATION_MS = 2000; // Whisper needs at least 2s for useful output

export default function DashboardScreen() {
  const { state, dispatch } = useApp();
  const { patient } = state;
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [hasPermission, setHasPermission] = useState(false);
  const recordingRef = useRef(null);
  const timerRef = useRef(null);
  const recordingStartTime = useRef(null);

  // Request microphone permission on mount (SKILL_expo_audio: always on mount, not on press)
  useEffect(() => {
    (async () => {
      const { status } = await Audio.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;
  const ringScale1 = useRef(new Animated.Value(1)).current;
  const ringScale2 = useRef(new Animated.Value(1)).current;
  const ringScale3 = useRef(new Animated.Value(1)).current;
  const ringOpacity1 = useRef(new Animated.Value(0.6)).current;
  const ringOpacity2 = useRef(new Animated.Value(0.4)).current;
  const ringOpacity3 = useRef(new Animated.Value(0.2)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const statusAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;

  // Entry animations
  useEffect(() => {
    Animated.stagger(150, [
      Animated.spring(headerAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(cardAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(buttonAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(statusAnim, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Pulse animation for the emergency button
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    const glow = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.8,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    if (!isRecording) {
      pulse.start();
      glow.start();
    } else {
      pulse.stop();
      glow.stop();
    }

    return () => {
      pulse.stop();
      glow.stop();
    };
  }, [isRecording]);

  // Recording ripple rings animation
  useEffect(() => {
    if (!isRecording) return;

    const createRipple = (scaleRef, opacityRef, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scaleRef, {
              toValue: 2.2,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityRef, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleRef, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
            Animated.timing(opacityRef, {
              toValue: 0.6,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      );

    const r1 = createRipple(ringScale1, ringOpacity1, 0);
    const r2 = createRipple(ringScale2, ringOpacity2, 600);
    const r3 = createRipple(ringScale3, ringOpacity3, 1200);

    r1.start();
    r2.start();
    r3.start();

    return () => {
      r1.stop();
      r2.stop();
      r3.stop();
      ringScale1.setValue(1);
      ringScale2.setValue(1);
      ringScale3.setValue(1);
      ringOpacity1.setValue(0.6);
      ringOpacity2.setValue(0.4);
      ringOpacity3.setValue(0.2);
    };
  }, [isRecording]);

  async function startRecording() {
    try {
      // Check permission (already requested on mount, re-check in case denied)
      if (!hasPermission) {
        const { status } = await Audio.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Microphone access is needed to record your medical brief.');
          return;
        }
        setHasPermission(true);
      }

      // iOS critical: must set audio mode before recording (SKILL_expo_audio)
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      recordingRef.current = recording;
      recordingStartTime.current = Date.now();
      setIsRecording(true);
      setRecordingDuration(0);
      dispatch({ type: 'START_RECORDING' });

      // Haptic feedback
      Vibration.vibrate(100);

      // Start duration timer
      timerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Failed to start recording:', err);
      Alert.alert('Recording Error', 'Could not start recording. Please try again.');
    }
  }

  async function stopRecording() {
    try {
      if (!recordingRef.current) return;

      // Enforce minimum recording duration (SKILL_expo_audio)
      const elapsed = Date.now() - (recordingStartTime.current || 0);
      if (elapsed < MIN_RECORDING_DURATION_MS) {
        Alert.alert('Too Short', 'Please record for at least 2 seconds for the AI to process.');
        return;
      }

      // Stop timer
      clearInterval(timerRef.current);

      // Haptic feedback
      Vibration.vibrate([0, 50, 50, 50]);

      await recordingRef.current.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });

      const uri = recordingRef.current.getURI();
      recordingRef.current = null;
      setIsRecording(false);

      dispatch({ type: 'STOP_RECORDING', payload: uri });

      // Process the audio
      try {
        let result;
        if (isApiKeyConfigured()) {
          result = await processAudioToMedicalBrief(uri, patient, state.hospital);
        } else {
          // Use mock for demo
          result = await processAudioMock();
        }

        if (result.transcription) {
          dispatch({ type: 'SET_TRANSCRIPTION', payload: result.transcription });
        }
        dispatch({ type: 'DISPATCH_SUCCESS', payload: result.medicalPayload });
      } catch (apiError) {
        console.error('API processing error:', apiError);
        dispatch({
          type: 'SET_ERROR',
          payload: apiError.message || 'Failed to process recording',
        });
        Alert.alert(
          'Processing Error',
          'Could not process your recording. Using demo data.',
          [
            {
              text: 'Use Demo Data',
              onPress: async () => {
                const mockResult = await processAudioMock();
                dispatch({ type: 'SET_TRANSCRIPTION', payload: mockResult.transcription });
                dispatch({ type: 'DISPATCH_SUCCESS', payload: mockResult.medicalPayload });
              },
            },
          ]
        );
      }
    } catch (err) {
      console.error('Failed to stop recording:', err);
      setIsRecording(false);
      dispatch({ type: 'SET_ERROR', payload: 'Recording failed' });
    }
  }

  function toggleRecording() {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }

  function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  const apiReady = isApiKeyConfigured();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.bg, '#0F172A', COLORS.bg]}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerAnim,
            transform: [
              {
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-30, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.headerTop}>
          <View style={styles.logoContainer}>
            <Ionicons name="heart-circle" size={28} color={COLORS.danger} />
            <Text style={styles.logoText}>HealthDriver</Text>
          </View>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: COLORS.success }]} />
            <Text style={styles.statusText}>Active</Text>
          </View>
        </View>
      </Animated.View>

      {/* Patient Card */}
      <Animated.View
        style={[
          styles.patientCard,
          {
            opacity: cardAnim,
            transform: [
              {
                translateY: cardAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={['#1A2235', '#151D2E']}
          style={styles.patientCardGradient}
        >
          <View style={styles.patientHeader}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={[COLORS.danger, '#B91C1C']}
                style={styles.avatar}
              >
                <Text style={styles.avatarText}>AO</Text>
              </LinearGradient>
            </View>
            <View style={styles.patientInfo}>
              <Text style={styles.patientName}>{patient.name}</Text>
              <Text style={styles.patientId}>ID: {patient.id}</Text>
            </View>
          </View>

          <View style={styles.patientDetails}>
            <View style={styles.detailChip}>
              <Ionicons name="medical" size={14} color={COLORS.warning} />
              <Text style={styles.detailText}>{patient.conditions[0]}</Text>
            </View>
            <View style={styles.detailChip}>
              <Ionicons name="water" size={14} color={COLORS.danger} />
              <Text style={styles.detailText}>Blood: {patient.bloodType}</Text>
            </View>
            <View style={styles.detailChip}>
              <Ionicons name="warning" size={14} color={COLORS.textMuted} />
              <Text style={styles.detailText}>{patient.allergies[0]}</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Emergency Record Button */}
      <Animated.View
        style={[
          styles.buttonArea,
          {
            opacity: buttonAnim,
            transform: [{ scale: buttonAnim }],
          },
        ]}
      >
        <View style={styles.buttonContainer}>
          {/* Ripple rings (visible during recording) */}
          {isRecording && (
            <>
              <Animated.View
                style={[
                  styles.rippleRing,
                  {
                    transform: [{ scale: ringScale1 }],
                    opacity: ringOpacity1,
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.rippleRing,
                  {
                    transform: [{ scale: ringScale2 }],
                    opacity: ringOpacity2,
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.rippleRing,
                  {
                    transform: [{ scale: ringScale3 }],
                    opacity: ringOpacity3,
                  },
                ]}
              />
            </>
          )}

          {/* Glow background */}
          <Animated.View
            style={[
              styles.buttonGlow,
              {
                opacity: isRecording ? 0.7 : glowAnim,
                backgroundColor: isRecording
                  ? COLORS.dangerGlow
                  : COLORS.dangerPulse,
              },
            ]}
          />

          {/* Main button */}
          <Animated.View style={{ transform: [{ scale: isRecording ? 1 : pulseAnim }] }}>
            <TouchableOpacity
              onPress={toggleRecording}
              activeOpacity={0.8}
              style={[
                styles.emergencyButton,
                isRecording && styles.emergencyButtonRecording,
              ]}
            >
              <LinearGradient
                colors={
                  isRecording
                    ? ['#DC2626', '#991B1B']
                    : ['#EF4444', '#DC2626']
                }
                style={styles.emergencyButtonGradient}
              >
                <Ionicons
                  name={isRecording ? 'stop' : 'mic'}
                  size={48}
                  color="#FFF"
                />
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* Button label */}
        {isRecording ? (
          <View style={styles.recordingInfo}>
            <View style={styles.recordingIndicator}>
              <Animated.View
                style={[
                  styles.recordingDot,
                  {
                    opacity: glowAnim.interpolate({
                      inputRange: [0.3, 0.8],
                      outputRange: [0.4, 1],
                    }),
                  },
                ]}
              />
              <Text style={styles.recordingText}>RECORDING</Text>
            </View>
            <Text style={styles.durationText}>
              {formatDuration(recordingDuration)}
            </Text>
            <Text style={styles.tapToStop}>Tap to stop & dispatch</Text>
          </View>
        ) : (
          <View style={styles.idleInfo}>
            <Text style={styles.buttonLabel}>Emergency Record</Text>
            <Text style={styles.buttonSubLabel}>
              Tap to start recording your medical brief
            </Text>
          </View>
        )}
      </Animated.View>

      {/* Bottom status */}
      <Animated.View
        style={[
          styles.bottomStatus,
          {
            opacity: statusAnim,
            transform: [
              {
                translateY: statusAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.hospitalInfo}>
          <Ionicons name="business" size={16} color={COLORS.textMuted} />
          <Text style={styles.hospitalText}>
            Dispatch Target: {state.hospital.name}
          </Text>
        </View>
        {!apiReady && (
          <View style={styles.demoBadge}>
            <Ionicons name="flask" size={12} color={COLORS.warning} />
            <Text style={styles.demoText}>Demo Mode</Text>
          </View>
        )}
      </Animated.View>
    </View>
  );
}

const BUTTON_SIZE = 160;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    color: COLORS.success,
    fontSize: 13,
    fontWeight: '600',
  },
  patientCard: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  patientCardGradient: {
    padding: SPACING.lg,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: SPACING.md,
  },
  avatarContainer: {},
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  patientInfo: {
    flex: 1,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  patientId: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  patientDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  detailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  detailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  buttonArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: BUTTON_SIZE * 2.5,
    height: BUTTON_SIZE * 2.5,
  },
  rippleRing: {
    position: 'absolute',
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    borderWidth: 2,
    borderColor: COLORS.danger,
  },
  buttonGlow: {
    position: 'absolute',
    width: BUTTON_SIZE + 60,
    height: BUTTON_SIZE + 60,
    borderRadius: (BUTTON_SIZE + 60) / 2,
  },
  emergencyButton: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  emergencyButtonRecording: {
    ...SHADOWS.glow(COLORS.danger),
  },
  emergencyButtonGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordingInfo: {
    alignItems: 'center',
    marginTop: -SPACING.xl,
    gap: 6,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.danger,
  },
  recordingText: {
    color: COLORS.danger,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
  },
  durationText: {
    color: COLORS.textPrimary,
    fontSize: 32,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
    letterSpacing: 2,
  },
  tapToStop: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  idleInfo: {
    alignItems: 'center',
    marginTop: -SPACING.xl,
    gap: 4,
  },
  buttonLabel: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  buttonSubLabel: {
    color: COLORS.textMuted,
    fontSize: 14,
  },
  bottomStatus: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 8,
  },
  hospitalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hospitalText: {
    color: COLORS.textMuted,
    fontSize: 13,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    gap: 5,
  },
  demoText: {
    color: COLORS.warning,
    fontSize: 11,
    fontWeight: '600',
  },
});
