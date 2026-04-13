// Musix Mobile — Spacing & Layout Constants
import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
};

export const layout = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    full: 9999,
  },
  // Card sizes
  songCard: {
    width: 140,
    imageHeight: 140,
  },
  miniPlayer: {
    height: 64,
  },
  tabBar: {
    height: 60,
  },
  // Bottom safe area padding
  bottomInset: 34,
};
