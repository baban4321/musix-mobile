// Musix Mobile — MiniPlayer
// Persistent above tab bar, tap to expand, shows progress + controls
import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
  useSharedValue,
  interpolate,
  FadeIn,
  SlideInDown,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';
import { useDominantColor } from '../hooks/useDominantColor';
import { useAutoPlayQueue } from '../hooks/useAutoPlayQueue';
import { colors } from '../theme/colors';
import { cleanTitle, extractArtist, extractImageUrl, getHighResImage } from '../utils/helpers';
import { layout } from '../theme/spacing';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const MiniPlayer = () => {
  const navigation = useNavigation();
  useAutoPlayQueue();

  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextSong = usePlayerStore((s) => s.nextSong);
  const prevSong = usePlayerStore((s) => s.prevSong);
  const likedSongs = useAuthStore((s) => s.likedSongs);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const toggleLikeSong = useAuthStore((s) => s.toggleLikeSong);

  const imageUrl = getHighResImage(extractImageUrl(currentSong));
  const dominantColor = useDominantColor(imageUrl);

  const playScale = useSharedValue(1);
  const nextScale = useSharedValue(1);
  const prevScale = useSharedValue(1);
  const likeScale = useSharedValue(1);

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  const isLiked = currentSong && likedSongs.includes(currentSong.id);

  const handleExpand = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate('FullPlayer');
  }, [navigation]);

  const handleTogglePlay = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playScale.value = withSpring(0.85, {}, () => {
      playScale.value = withSpring(1);
    });
    togglePlay();
  }, [togglePlay]);

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    nextScale.value = withSpring(0.85, {}, () => {
      nextScale.value = withSpring(1);
    });
    nextSong();
  }, [nextSong]);

  const handlePrev = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    prevScale.value = withSpring(0.85, {}, () => {
      prevScale.value = withSpring(1);
    });
    prevSong();
  }, [prevSong]);

  const handleLike = useCallback(() => {
    if (!currentSong) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isAuthenticated) {
      navigation.navigate('Auth');
      return;
    }
    likeScale.value = withSpring(0.7, {}, () => {
      likeScale.value = withSpring(1, { damping: 8, stiffness: 200 });
    });
    toggleLikeSong(currentSong.id);
  }, [currentSong, isAuthenticated, navigation, toggleLikeSong]);

  const playButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playScale.value }],
  }));

  const nextButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nextScale.value }],
  }));

  const prevButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: prevScale.value }],
  }));

  const likeButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  if (!currentSong && !isLoading) return null;

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(18).stiffness(200)}
      style={[styles.container, { backgroundColor: dominantColor + 'E6' }]}
    >
      {/* Progress bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${progressPercent}%` }]} />
      </View>

      <Pressable onPress={handleExpand} style={styles.content}>
        {/* Album art */}
        <View style={styles.artContainer}>
          <Image
            source={{ uri: imageUrl || 'https://via.placeholder.com/100' }}
            style={styles.albumArt}
          />
        </View>

        {/* Song info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {isLoading ? 'Loading...' : cleanTitle(currentSong?.title)}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {extractArtist(currentSong)}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <AnimatedPressable onPress={handleLike} style={[styles.controlBtn, likeButtonStyle]}>
            <Ionicons
              name={isLiked ? 'heart' : 'heart-outline'}
              size={20}
              color={isLiked ? colors.accent.primary : 'rgba(255,255,255,0.7)'}
            />
          </AnimatedPressable>

          <AnimatedPressable onPress={handlePrev} style={[styles.controlBtn, prevButtonStyle]}>
            <Ionicons name="play-back" size={18} color="rgba(255,255,255,0.7)" />
          </AnimatedPressable>

          <AnimatedPressable
            onPress={handleTogglePlay}
            style={[styles.playBtn, playButtonStyle]}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.dark[900]} />
            ) : (
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={22}
                color={colors.dark[900]}
                style={!isPlaying ? { marginLeft: 2 } : undefined}
              />
            )}
          </AnimatedPressable>

          <AnimatedPressable onPress={handleNext} style={[styles.controlBtn, nextButtonStyle]}>
            <Ionicons name="play-forward" size={18} color="rgba(255,255,255,0.7)" />
          </AnimatedPressable>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 60 + 12, // tab bar height + padding
    left: 8,
    right: 8,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  progressContainer: {
    height: 2.5,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  artContainer: {
    width: 44,
    height: 44,
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  albumArt: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.3,
  },
  artist: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 1,
    fontWeight: '500',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  controlBtn: {
    padding: 8,
  },
  playBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
});

export default memo(MiniPlayer);
