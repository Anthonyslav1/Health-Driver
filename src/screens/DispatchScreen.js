import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  Linking,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';

export default function DispatchScreen() {
  const { state, dispatch } = useApp();
  const { medicalPayload, transcription, hospital } = state;

  // Dispatch timestamp
  const timestamp = new Date().toLocaleTimeString('en-NG', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

  // Animations
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const headerFade = useRef(new Animated.Value(0)).current;
  const cardSlide = useRef(new Animated.Value(50)).current;
  const cardFade = useRef(new Animated.Value(0)).current;
  const successGlow = useRef(new Animated.Value(0)).current;
  const buttonFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Sequence: ring burst → checkmark pop → text → card slide
    Animated.sequence([
      // Ring burst
      Animated.parallel([
        Animated.timing(ringScale, {
          toValue: 3,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(ringOpacity, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Checkmark pop (with slight delay)
    Animated.sequence([
      Animated.delay(200),
      Animated.spring(checkScale, {
        toValue: 1,
        tension: 100,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.timing(checkOpacity, {
      toValue: 1,
      duration: 300,
      delay: 200,
      useNativeDriver: true,
    }).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(successGlow, {
          toValue: 1,
          duration: 1500,
          delay: 800,
          useNativeDriver: true,
        }),
        Animated.timing(successGlow, {
          toValue: 0.3,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Header fade
    Animated.timing(headerFade, {
      toValue: 1,
      duration: 500,
      delay: 500,
      useNativeDriver: true,
    }).start();

    // Card slide up
    Animated.parallel([
      Animated.timing(cardSlide, {
        toValue: 0,
        duration: 600,
        delay: 700,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(cardFade, {
        toValue: 1,
        duration: 600,
        delay: 700,
        useNativeDriver: true,
      }),
    ]).start();

    // Button fade
    Animated.timing(buttonFade, {
      toValue: 1,
      duration: 400,
      delay: 1200,
      useNativeDriver: true,
    }).start();
  }, []);

  function handleReset() {
    dispatch({ type: 'RESET' });
  }

  function openNavigation() {
    const { latitude, longitude, name } = hospital;
    const label = encodeURIComponent(name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `google.navigation:q=${latitude},${longitude}`,
    });
    Linking.openURL(url).catch(() => {
      // Fallback to Google Maps web if native app unavailable
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&destination_place_id=${label}`
      );
    });
  }

  function getSeverityColor(severity) {
    if (!severity) return COLORS.textMuted;
    const upper = severity.toUpperCase();
    if (upper.includes('HIGH') || upper.includes('IMMEDIATE')) return COLORS.danger;
    if (upper.includes('MODERATE') || upper.includes('MEDIUM')) return COLORS.warning;
    return COLORS.success;
  }

  const severityColor = medicalPayload ? getSeverityColor(medicalPayload.severity_flag) : COLORS.textMuted;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.bg, '#071210', '#0A0E1A']}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success checkmark area */}
        <View style={styles.checkArea}>
          {/* Burst ring */}
          <Animated.View
            style={[
              styles.burstRing,
              {
                transform: [{ scale: ringScale }],
                opacity: ringOpacity.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 0],
                }),
              },
            ]}
          />

          {/* Glow */}
          <Animated.View
            style={[styles.checkGlow, { opacity: successGlow }]}
          />

          {/* Checkmark circle */}
          <Animated.View
            style={[
              styles.checkCircle,
              {
                transform: [{ scale: checkScale }],
                opacity: checkOpacity,
              },
            ]}
          >
            <LinearGradient
              colors={[COLORS.success, '#059669']}
              style={styles.checkGradient}
            >
              <Ionicons name="checkmark-sharp" size={56} color="#FFF" />
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Dispatch confirmation text */}
        <Animated.View
          style={[styles.confirmationText, { opacity: headerFade }]}
        >
          <Text style={styles.dispatchTitle}>Brief Dispatched</Text>
          <View style={styles.hospitalRow}>
            <Ionicons name="business" size={18} color={COLORS.success} />
            <Text style={styles.hospitalName}>
              {hospital.name} — {hospital.department}
            </Text>
          </View>
          <View style={styles.etaBadge}>
            <Ionicons name="time" size={14} color={COLORS.textPrimary} />
            <Text style={styles.etaText}>ETA: {hospital.eta_minutes} minutes</Text>
          </View>
          <View style={styles.timestampBadge}>
            <Text style={styles.timestampText}>{timestamp}</Text>
          </View>
        </Animated.View>

        {/* Severity banner */}
        {medicalPayload && (
          <Animated.View
            style={[
              styles.severityBanner,
              { borderColor: severityColor, opacity: cardFade, transform: [{ translateY: cardSlide }] },
            ]}
          >
            <Ionicons name="alert-circle" size={18} color={severityColor} />
            <Text style={[styles.severityText, { color: severityColor }]}>
              {medicalPayload.severity_flag}
            </Text>
          </Animated.View>
        )}

        {/* Summary stats row */}
        {medicalPayload && (
          <Animated.View
            style={[
              styles.statsRow,
              { opacity: cardFade, transform: [{ translateY: cardSlide }] },
            ]}
          >
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{medicalPayload.eta_minutes}</Text>
              <Text style={styles.statLabel}>ETA mins</Text>
            </View>
            <View style={[styles.statBox, styles.statBoxMid]}>
              <Text style={[styles.statVal, { color: severityColor }]}>
                {(medicalPayload.severity_flag || '').split(' ')[0]}
              </Text>
              <Text style={styles.statLabel}>Priority</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statVal}>{medicalPayload.known_conditions?.length || 0}</Text>
              <Text style={styles.statLabel}>Conditions</Text>
            </View>
          </Animated.View>
        )}

        {/* Transcription card */}
        {transcription && (
          <Animated.View
            style={[
              styles.transcriptionCard,
              {
                opacity: cardFade,
                transform: [{ translateY: cardSlide }],
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <Ionicons name="mic" size={16} color={COLORS.accent} />
              <Text style={styles.cardTitle}>Voice Transcription</Text>
            </View>
            <Text style={styles.transcriptionText}>"{transcription}"</Text>
          </Animated.View>
        )}

        {/* Medical Payload JSON Card */}
        {medicalPayload && (
          <Animated.View
            style={[
              styles.payloadCard,
              {
                opacity: cardFade,
                transform: [{ translateY: cardSlide }],
              },
            ]}
          >
            <LinearGradient
              colors={['#111827', '#0F172A']}
              style={styles.payloadGradient}
            >
              <View style={styles.cardHeader}>
                <Ionicons name="document-text" size={16} color={COLORS.success} />
                <Text style={styles.cardTitle}>Pre-Arrival Medical Brief</Text>
                <View style={styles.jsonBadge}>
                  <Text style={styles.jsonBadgeText}>JSON</Text>
                </View>
              </View>

              {/* Rendered payload fields */}
              <View style={styles.payloadFields}>
                <PayloadField
                  label="Patient ID"
                  value={medicalPayload.patient_id}
                  icon="person"
                />
                <PayloadField
                  label="Known Conditions"
                  value={medicalPayload.known_conditions?.join(', ')}
                  icon="medical"
                  color={COLORS.warning}
                />
                <PayloadField
                  label="Chief Complaint"
                  value={medicalPayload.chief_complaint}
                  icon="alert-circle"
                  color={COLORS.danger}
                  multiline
                />
                <PayloadField
                  label="Severity"
                  value={medicalPayload.severity_flag}
                  icon="warning"
                  color={getSeverityColor(medicalPayload.severity_flag)}
                  highlight
                />
                <PayloadField
                  label="Recommended Specialist"
                  value={medicalPayload.recommended_specialist}
                  icon="people"
                  color={COLORS.accent}
                />
                <PayloadField
                  label="ETA"
                  value={`${medicalPayload.eta_minutes} minutes`}
                  icon="time"
                />
              </View>

              {/* Raw JSON toggle */}
              <View style={styles.rawJsonContainer}>
                <View style={styles.rawJsonHeader}>
                  <Ionicons name="code-slash" size={14} color={COLORS.textMuted} />
                  <Text style={styles.rawJsonTitle}>Raw Payload</Text>
                </View>
                <View style={styles.rawJsonBlock}>
                  <Text style={styles.rawJsonText}>
                    {JSON.stringify(medicalPayload, null, 2)}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Navigate to Hospital button */}
        <Animated.View style={[styles.buttonArea, { opacity: buttonFade }]}>
          <TouchableOpacity
            onPress={openNavigation}
            activeOpacity={0.8}
            style={styles.navigateButton}
          >
            <LinearGradient
              colors={['#065F46', '#047857']}
              style={styles.navigateGradient}
            >
              <Ionicons name="navigate" size={22} color="#FFF" />
              <View style={styles.navigateTextArea}>
                <Text style={styles.navigateText}>Navigate to Hospital</Text>
                <Text style={styles.navigateAddress}>{hospital.address}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Reset button */}
        <Animated.View style={[styles.buttonArea, { opacity: buttonFade }]}>
          <TouchableOpacity
            onPress={handleReset}
            activeOpacity={0.8}
            style={styles.resetButton}
          >
            <LinearGradient
              colors={['#1F2937', '#111827']}
              style={styles.resetGradient}
            >
              <Ionicons name="refresh" size={20} color={COLORS.textPrimary} />
              <Text style={styles.resetText}>New Emergency Brief</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function PayloadField({ label, value, icon, color, multiline, highlight }) {
  return (
    <View style={[styles.field, highlight && styles.fieldHighlight]}>
      <View style={styles.fieldLabelRow}>
        <Ionicons
          name={icon}
          size={14}
          color={color || COLORS.textMuted}
        />
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <Text
        style={[
          styles.fieldValue,
          multiline && styles.fieldValueMultiline,
          highlight && { color: color || COLORS.textPrimary },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const CHECK_SIZE = 100;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingTop: 80,
    paddingBottom: 40,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  checkArea: {
    width: CHECK_SIZE + 60,
    height: CHECK_SIZE + 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  burstRing: {
    position: 'absolute',
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    borderRadius: CHECK_SIZE / 2,
    borderWidth: 3,
    borderColor: COLORS.success,
  },
  checkGlow: {
    position: 'absolute',
    width: CHECK_SIZE + 50,
    height: CHECK_SIZE + 50,
    borderRadius: (CHECK_SIZE + 50) / 2,
    backgroundColor: COLORS.successGlow,
  },
  checkCircle: {
    width: CHECK_SIZE,
    height: CHECK_SIZE,
    borderRadius: CHECK_SIZE / 2,
    overflow: 'hidden',
    ...SHADOWS.card,
  },
  checkGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmationText: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
    gap: 10,
  },
  dispatchTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  hospitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hospitalName: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '500',
  },
  etaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  etaText: {
    color: COLORS.success,
    fontSize: 14,
    fontWeight: '600',
  },
  timestampBadge: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    marginTop: 4,
  },
  timestampText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  severityBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  severityText: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
  },
  statBoxMid: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: COLORS.border,
  },
  statVal: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  transcriptionCard: {
    width: '100%',
    backgroundColor: 'rgba(59, 130, 246, 0.08)',
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.15)',
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SPACING.md,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  transcriptionText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  payloadCard: {
    width: '100%',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
    ...SHADOWS.card,
  },
  payloadGradient: {
    padding: SPACING.lg,
  },
  jsonBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  jsonBadgeText: {
    color: COLORS.success,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  payloadFields: {
    gap: 2,
  },
  field: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.04)',
  },
  fieldHighlight: {
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    marginHorizontal: -SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.sm,
    borderBottomWidth: 0,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  fieldLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  fieldValue: {
    fontSize: 15,
    color: COLORS.textPrimary,
    fontWeight: '500',
    paddingLeft: 20,
  },
  fieldValueMultiline: {
    lineHeight: 22,
  },
  rawJsonContainer: {
    marginTop: SPACING.lg,
  },
  rawJsonHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  rawJsonTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  rawJsonBlock: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  rawJsonText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: COLORS.success,
    lineHeight: 20,
  },
  buttonArea: {
    width: '100%',
    marginTop: SPACING.sm,
  },
  resetButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  resetGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  resetText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  navigateButton: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.success,
    marginBottom: SPACING.sm,
  },
  navigateGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: SPACING.lg,
    gap: 14,
  },
  navigateTextArea: {
    flex: 1,
  },
  navigateText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  navigateAddress: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    marginTop: 2,
  },
});
