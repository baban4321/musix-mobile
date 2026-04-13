// Musix Mobile — SkeletonLoader
// Animated skeleton placeholders for loading states
import React, { memo, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

const SkeletonPulse = ({ style }) => {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.7, { duration: 800 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.skeleton, style, animatedStyle]} />;
};

export const SkeletonCard = memo(() => (
  <View style={styles.card}>
    <SkeletonPulse style={styles.cardImage} />
    <SkeletonPulse style={styles.cardTitle} />
    <SkeletonPulse style={styles.cardSubtitle} />
  </View>
));

export const SkeletonRow = memo(({ count = 6 }) => (
  <View style={styles.row}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </View>
));

export const SkeletonListItem = memo(() => (
  <View style={styles.listItem}>
    <SkeletonPulse style={styles.listIndex} />
    <SkeletonPulse style={styles.listImage} />
    <View style={styles.listInfo}>
      <SkeletonPulse style={styles.listTitle} />
      <SkeletonPulse style={styles.listSubtitle} />
    </View>
  </View>
));

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.dark[700],
    borderRadius: 8,
  },
  card: {
    width: 140,
    marginRight: 12,
    padding: 8,
  },
  cardImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    marginBottom: 8,
  },
  cardTitle: {
    height: 12,
    width: '75%',
    borderRadius: 4,
    marginBottom: 6,
  },
  cardSubtitle: {
    height: 10,
    width: '50%',
    borderRadius: 4,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  listIndex: {
    width: 20,
    height: 14,
    borderRadius: 4,
  },
  listImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  listInfo: {
    flex: 1,
  },
  listTitle: {
    height: 14,
    width: '60%',
    borderRadius: 4,
    marginBottom: 6,
  },
  listSubtitle: {
    height: 10,
    width: '40%',
    borderRadius: 4,
  },
});

export default SkeletonPulse;
