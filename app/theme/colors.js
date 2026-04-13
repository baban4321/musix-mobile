// Musix Mobile — Color System
// Matches the web app's Tailwind color palette exactly

export const colors = {
  dark: {
    900: '#0b0b12',
    800: '#12121e',
    700: '#1a1a2c',
    600: '#242438',
    500: '#2e2e44',
    400: '#5c5c6d',
    300: '#8b8b9e',
    200: '#b0b0c0',
    100: '#d4d4e0',
  },
  accent: {
    primary: '#8b5cf6',
    pink: '#ec4899',
    glow: '#a78bfa',
  },
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',

  // Semantic
  text: {
    primary: '#ffffff',
    secondary: '#b0b0c0',
    muted: '#5c5c6d',
  },
  error: '#ef4444',
  success: '#22c55e',
  warning: '#f59e0b',
};

// For gradient backgrounds
export const gradients = {
  accentPrimary: ['#8b5cf6', '#ec4899'],
  darkOverlay: ['rgba(11,11,18,0)', 'rgba(11,11,18,0.6)', 'rgba(11,11,18,1)'],
  playerOverlay: ['transparent', 'rgba(11,11,18,0.7)', '#0b0b12'],
  heroGradient: ['rgba(139,92,246,0.2)', 'rgba(18,18,30,0.8)', 'rgba(236,72,153,0.1)'],
};
