// HealthDriver Design Tokens
// Dark medical-grade emergency UI

export const COLORS = {
  // Core background
  bg: '#0A0E1A',
  bgCard: '#111827',
  bgCardLight: '#1A2235',
  bgGlass: 'rgba(17, 24, 39, 0.85)',

  // Emergency reds
  danger: '#EF4444',
  dangerGlow: 'rgba(239, 68, 68, 0.35)',
  dangerDark: '#991B1B',
  dangerPulse: 'rgba(239, 68, 68, 0.15)',

  // Success greens
  success: '#10B981',
  successGlow: 'rgba(16, 185, 129, 0.35)',
  successDark: '#065F46',

  // Accent blues
  accent: '#3B82F6',
  accentGlow: 'rgba(59, 130, 246, 0.25)',

  // Warning
  warning: '#F59E0B',
  warningDark: '#92400E',

  // Text
  textPrimary: '#F9FAFB',
  textSecondary: '#9CA3AF',
  textMuted: '#6B7280',
  textDanger: '#FCA5A5',

  // Borders
  border: '#1F2937',
  borderLight: '#374151',

  // Status
  recording: '#EF4444',
  processing: '#3B82F6',
  dispatched: '#10B981',
};

export const FONTS = {
  regular: 'System',
  bold: 'System',
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const SHADOWS = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  glow: (color) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 12,
  }),
};

// Mock patient data (hardcoded for hackathon)
export const PATIENT = {
  id: 'AUTH_123',
  name: 'Augustine Okafor',
  age: 54,
  conditions: ['Diabetes Type 2'],
  bloodType: 'O+',
  allergies: ['Penicillin'],
  emergencyContact: '+234 801 234 5678',
};

// Mock hospital data (hardcoded for hackathon)
export const HOSPITAL = {
  name: 'St. Nicholas Hospital',
  department: 'Triage Desk',
  phone: '+234 1 270 6000',
  address: '57 Campbell St, Lagos Island, Lagos',
  latitude: 6.4541,
  longitude: 3.3947,
  eta_minutes: 15,
};
