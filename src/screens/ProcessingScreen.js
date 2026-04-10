import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function ProcessingScreen() {
  // Animations
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const dotAnim1 = useRef(new Animated.Value(0)).current;
  const dotAnim2 = useRef(new Animated.Value(0)).current;
  const dotAnim3 = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    // Spinner rotation
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Bouncing dots
    const createDotBounce = (animValue, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(animValue, {
            toValue: -10,
            duration: 300,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 0,
            duration: 300,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(600),
        ])
      );

    createDotBounce(dotAnim1, 0).start();
    createDotBounce(dotAnim2, 200).start();
    createDotBounce(dotAnim3, 400).start();

    // Progress bar animation
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 8000,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    }).start();

    // Icon pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Scan line
    Animated.loop(
      Animated.timing(scanLineAnim, {
        toValue: 1,
        duration: 2500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '92%'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.bg, '#0B1628', '#0A0E1A']}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* AI Brain Icon with spinner */}
        <View style={styles.iconArea}>
          {/* Outer spinning ring */}
          <Animated.View
            style={[
              styles.spinnerRing,
              { transform: [{ rotate: spin }] },
            ]}
          >
            <LinearGradient
              colors={[COLORS.accent, 'transparent', COLORS.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.spinnerGradient}
            />
          </Animated.View>

          {/* Inner spinning ring (reverse) */}
          <Animated.View
            style={[
              styles.spinnerRingInner,
              {
                transform: [
                  {
                    rotate: spinAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['360deg', '0deg'],
                    }),
                  },
                ],
              },
            ]}
          />

          {/* Center icon */}
          <Animated.View
            style={[
              styles.iconCenter,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <LinearGradient
              colors={[COLORS.accent, '#2563EB']}
              style={styles.iconGradient}
            >
              <Ionicons name="analytics" size={40} color="#FFF" />
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Status text */}
        <View style={styles.textArea}>
          <Text style={styles.title}>AI Medical Scribe</Text>
          <View style={styles.subtitleRow}>
            <Text style={styles.subtitle}>Structuring Pre-Arrival Brief</Text>
            <View style={styles.dotsContainer}>
              <Animated.View
                style={[
                  styles.dot,
                  { transform: [{ translateY: dotAnim1 }] },
                ]}
              />
              <Animated.View
                style={[
                  styles.dot,
                  { transform: [{ translateY: dotAnim2 }] },
                ]}
              />
              <Animated.View
                style={[
                  styles.dot,
                  { transform: [{ translateY: dotAnim3 }] },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Processing steps */}
        <View style={styles.stepsContainer}>
          <ProcessingStep
            icon="mic"
            label="Audio captured"
            done={true}
            delay={0}
          />
          <ProcessingStep
            icon="language"
            label="Whisper transcription"
            done={false}
            active={true}
            delay={300}
          />
          <ProcessingStep
            icon="document-text"
            label="GPT-4o structuring"
            done={false}
            delay={600}
          />
          <ProcessingStep
            icon="send"
            label="Dispatch to hospital"
            done={false}
            delay={900}
          />
        </View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: progressWidth }]}>
              <LinearGradient
                colors={[COLORS.accent, '#60A5FA']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.progressGradient}
              />
            </Animated.View>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

function ProcessingStep({ icon, label, done, active, delay }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.step,
        {
          opacity: fadeAnim,
          transform: [{ translateX: slideAnim }],
        },
      ]}
    >
      <View
        style={[
          styles.stepIcon,
          done && styles.stepIconDone,
          active && styles.stepIconActive,
        ]}
      >
        {done ? (
          <Ionicons name="checkmark" size={16} color={COLORS.success} />
        ) : (
          <Ionicons
            name={icon}
            size={16}
            color={active ? COLORS.accent : COLORS.textMuted}
          />
        )}
      </View>
      <Text
        style={[
          styles.stepLabel,
          done && styles.stepLabelDone,
          active && styles.stepLabelActive,
        ]}
      >
        {label}
      </Text>
      {done && (
        <Ionicons
          name="checkmark-circle"
          size={16}
          color={COLORS.success}
          style={{ marginLeft: 'auto' }}
        />
      )}
    </Animated.View>
  );
}

const ICON_SIZE = 120;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  iconArea: {
    width: ICON_SIZE + 40,
    height: ICON_SIZE + 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  spinnerRing: {
    position: 'absolute',
    width: ICON_SIZE + 30,
    height: ICON_SIZE + 30,
    borderRadius: (ICON_SIZE + 30) / 2,
    borderWidth: 2,
    borderColor: 'transparent',
    borderTopColor: COLORS.accent,
    borderRightColor: 'rgba(59, 130, 246, 0.3)',
  },
  spinnerGradient: {
    flex: 1,
    borderRadius: (ICON_SIZE + 30) / 2,
  },
  spinnerRingInner: {
    position: 'absolute',
    width: ICON_SIZE + 12,
    height: ICON_SIZE + 12,
    borderRadius: (ICON_SIZE + 12) / 2,
    borderWidth: 1.5,
    borderColor: 'transparent',
    borderBottomColor: 'rgba(96, 165, 250, 0.5)',
    borderLeftColor: 'rgba(96, 165, 250, 0.2)',
  },
  iconCenter: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: ICON_SIZE / 2,
    overflow: 'hidden',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  iconGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textArea: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: '400',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 3,
    marginLeft: 2,
    alignItems: 'flex-end',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textSecondary,
  },
  stepsContainer: {
    width: '100%',
    gap: 4,
    marginBottom: SPACING.xl,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 12,
  },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIconDone: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  stepIconActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
  },
  stepLabel: {
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  stepLabelDone: {
    color: COLORS.success,
  },
  stepLabelActive: {
    color: COLORS.accent,
  },
  progressContainer: {
    width: '100%',
    paddingHorizontal: SPACING.md,
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressGradient: {
    flex: 1,
  },
});
