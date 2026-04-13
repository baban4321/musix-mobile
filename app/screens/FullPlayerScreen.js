// Musix Mobile — Full Player Screen (CRITICAL)
// Modal with gesture dismiss, swipe tracks, gradient bg, controls, queue
// Uses NEW Gesture API (Reanimated v4 removed useAnimatedGestureHandler)
import React, { useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, Pressable, Image, FlatList, Dimensions,
  StatusBar, ActivityIndicator, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  runOnJS, interpolate, Extrapolation, FadeIn,
} from 'react-native-reanimated';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';
import { useDominantColor } from '../hooks/useDominantColor';
import { colors } from '../theme/colors';
import { cleanTitle, extractArtist, extractImageUrl, getHighResImage, formatTime } from '../utils/helpers';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const FullPlayerScreen = () => {
  const navigation = useNavigation();

  // Player state
  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isLoading = usePlayerStore((s) => s.isLoading);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const queue = usePlayerStore((s) => s.queue);
  const queueIndex = usePlayerStore((s) => s.queueIndex);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const nextSong = usePlayerStore((s) => s.nextSong);
  const prevSong = usePlayerStore((s) => s.prevSong);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const playFromQueue = usePlayerStore((s) => s.playFromQueue);

  // Auth state
  const likedSongs = useAuthStore((s) => s.likedSongs);
  const toggleLikeSong = useAuthStore((s) => s.toggleLikeSong);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const imageUrl = getHighResImage(extractImageUrl(currentSong));
  const dominantColor = useDominantColor(imageUrl);
  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  const isLiked = currentSong && likedSongs.includes(currentSong.id);

  // Animated values
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const albumScale = useSharedValue(isPlaying ? 1 : 0.92);
  const playBtnScale = useSharedValue(1);
  const prevBtnScale = useSharedValue(1);
  const nextBtnScale = useSharedValue(1);
  const likeScale = useSharedValue(1);
  const [showQueue, setShowQueue] = React.useState(false);

  // Album art scale based on play state
  React.useEffect(() => {
    albumScale.value = withSpring(isPlaying ? 1 : 0.92, { damping: 15, stiffness: 150 });
  }, [isPlaying]);

  // --- NEW Gesture API (replaces removed useAnimatedGestureHandler) ---

  const goBack = useCallback(() => navigation.goBack(), [navigation]);
  const handleNextGesture = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    nextSong();
  }, [nextSong]);
  const handlePrevGesture = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    prevSong();
  }, [prevSong]);

  // Vertical pan to dismiss
  const verticalGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 120 || event.velocityY > 500) {
        translateY.value = withTiming(SCREEN_HEIGHT, { duration: 300 });
        runOnJS(goBack)();
      } else {
        translateY.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  // Horizontal pan for track switching
  const horizontalGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      translateX.value = event.translationX * 0.5;
    })
    .onEnd((event) => {
      if (event.translationX < -80 || event.velocityX < -500) {
        runOnJS(handleNextGesture)();
      } else if (event.translationX > 80 || event.velocityX > 500) {
        runOnJS(handlePrevGesture)();
      }
      translateX.value = withSpring(0, { damping: 20 });
    });

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(translateY.value, [0, SCREEN_HEIGHT * 0.5], [1, 0.5], Extrapolation.CLAMP),
  }));

  const albumArtStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: albumScale.value },
      { translateX: translateX.value },
    ],
  }));

  const playBtnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playBtnScale.value }],
  }));

  const prevBtnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: prevBtnScale.value }],
  }));

  const nextBtnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: nextBtnScale.value }],
  }));

  const likeAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  const handleClose = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleTogglePlay = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playBtnScale.value = withSpring(0.88, {}, () => {
      playBtnScale.value = withSpring(1);
    });
    togglePlay();
  }, [togglePlay]);

  const handlePrev = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    prevBtnScale.value = withSpring(0.85, {}, () => {
      prevBtnScale.value = withSpring(1);
    });
    prevSong();
  }, [prevSong]);

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    nextBtnScale.value = withSpring(0.85, {}, () => {
      nextBtnScale.value = withSpring(1);
    });
    nextSong();
  }, [nextSong]);

  const handleLike = useCallback(() => {
    if (!currentSong) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isAuthenticated) {
      navigation.navigate('Auth');
      return;
    }
    likeScale.value = withSpring(0.6, {}, () => {
      likeScale.value = withSpring(1, { damping: 8, stiffness: 200 });
    });
    toggleLikeSong(currentSong.id);
  }, [currentSong, isAuthenticated, navigation, toggleLikeSong]);

  const handleSeek = useCallback((evt) => {
    const { locationX } = evt.nativeEvent;
    const barWidth = SCREEN_WIDTH - 64;
    const percent = Math.max(0, Math.min(1, locationX / barWidth));
    seekTo(percent * duration);
    Haptics.selectionAsync();
  }, [duration, seekTo]);

  const artistText = useMemo(() => {
    return extractArtist(currentSong) || 'Unknown Artist';
  }, [currentSong]);

  const renderQueueItem = useCallback(({ item, index }) => {
    const isActive = index === queueIndex;
    return (
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          playFromQueue(index);
        }}
        style={[styles.queueItem, isActive && styles.queueItemActive]}
      >
        <Image
          source={{ uri: getHighResImage(extractImageUrl(item)) || 'https://via.placeholder.com/50' }}
          style={styles.queueArt}
        />
        <View style={styles.queueInfo}>
          <Text style={[styles.queueTitle, isActive && styles.queueTitleActive]} numberOfLines={1}>
            {cleanTitle(item.title)}
          </Text>
          <Text style={styles.queueArtist} numberOfLines={1}>
            {item.subtitle?.split(' - ')[0] || extractArtist(item)}
          </Text>
        </View>
        {isActive && <View style={styles.queueDot} />}
      </Pressable>
    );
  }, [queueIndex, playFromQueue]);

  if (!currentSong) return null;

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <GestureDetector gesture={verticalGesture}>
        <Animated.View style={[styles.container, containerStyle]}>
          {/* Background gradient */}
          <LinearGradient
            colors={[dominantColor, colors.dark[900], colors.dark[900]]}
            locations={[0, 0.5, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Blurred album bg */}
          <Image
            source={{ uri: imageUrl }}
            style={styles.bgImage}
            blurRadius={80}
          />

          {/* Dark overlay */}
          <View style={styles.overlay} />

          {/* Drag handle */}
          <View style={styles.dragHandle}>
            <View style={styles.dragBar} />
          </View>

          {/* Close button */}
          <Pressable onPress={handleClose} style={styles.closeBtn}>
            <Ionicons name="chevron-down" size={28} color="#fff" />
          </Pressable>

          <ScrollView
            style={styles.scrollContent}
            contentContainerStyle={styles.scrollContentContainer}
            bounces={false}
            showsVerticalScrollIndicator={false}
          >
            {/* Album Art with horizontal swipe */}
            <GestureDetector gesture={horizontalGesture}>
              <Animated.View style={[styles.albumContainer, albumArtStyle]}>
                <Image
                  source={{ uri: imageUrl || 'https://via.placeholder.com/500' }}
                  style={styles.albumArt}
                />
                <View style={styles.albumOverlay} />
              </Animated.View>
            </GestureDetector>

            {/* Song info */}
            <View style={styles.songInfo}>
              <View style={styles.songTextContainer}>
                <Text style={styles.songTitle} numberOfLines={1}>
                  {cleanTitle(currentSong?.title)}
                </Text>
                <Text style={styles.songArtist} numberOfLines={1}>
                  {artistText}
                </Text>
              </View>

              <Animated.View style={likeAnimStyle}>
                <Pressable onPress={handleLike} style={styles.likeBtn}>
                  <Ionicons
                    name={isLiked ? 'heart' : 'heart-outline'}
                    size={28}
                    color={isLiked ? colors.accent.primary : '#fff'}
                  />
                </Pressable>
              </Animated.View>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressSection}>
              <Pressable onPress={handleSeek} style={styles.progressBarContainer}>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill, { width: `${progressPercent}%` }]}>
                    <View style={styles.progressThumb} />
                  </View>
                </View>
              </Pressable>
              <View style={styles.timeRow}>
                <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
              </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={styles.secondaryBtn}
              >
                <Ionicons name="musical-notes-outline" size={24} color="rgba(255,255,255,0.5)" />
              </Pressable>

              <Animated.View style={prevBtnAnimStyle}>
                <Pressable onPress={handlePrev} style={styles.controlBtn}>
                  <Ionicons name="play-back" size={32} color="#fff" />
                </Pressable>
              </Animated.View>

              <Animated.View style={playBtnAnimStyle}>
                <Pressable onPress={handleTogglePlay} style={styles.playButton} disabled={isLoading}>
                  {isLoading ? (
                    <ActivityIndicator size="large" color={colors.dark[900]} />
                  ) : (
                    <Ionicons
                      name={isPlaying ? 'pause' : 'play'}
                      size={36}
                      color={colors.dark[900]}
                      style={!isPlaying ? { marginLeft: 4 } : undefined}
                    />
                  )}
                </Pressable>
              </Animated.View>

              <Animated.View style={nextBtnAnimStyle}>
                <Pressable onPress={handleNext} style={styles.controlBtn}>
                  <Ionicons name="play-forward" size={32} color="#fff" />
                </Pressable>
              </Animated.View>

              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setShowQueue(!showQueue);
                }}
                style={styles.secondaryBtn}
              >
                <Ionicons
                  name="list"
                  size={24}
                  color={showQueue ? colors.accent.primary : 'rgba(255,255,255,0.5)'}
                />
              </Pressable>
            </View>

            {/* Queue Panel */}
            {showQueue && (
              <Animated.View entering={FadeIn.duration(200)} style={styles.queuePanel}>
                <View style={styles.queueHeader}>
                  <Ionicons name="list" size={20} color="#fff" />
                  <Text style={styles.queueHeaderTitle}>Next in Queue</Text>
                  <Text style={styles.queueCount}>{queue.length} Songs</Text>
                </View>
                <FlatList
                  data={queue}
                  keyExtractor={(item, idx) => `${item.id}-${idx}`}
                  renderItem={renderQueueItem}
                  style={styles.queueList}
                  nestedScrollEnabled
                  showsVerticalScrollIndicator={false}
                  getItemLayout={(_, index) => ({
                    length: 64,
                    offset: 64 * index,
                    index,
                  })}
                  initialScrollIndex={Math.max(0, queueIndex)}
                  removeClippedSubviews
                />
              </Animated.View>
            )}
          </ScrollView>
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.dark[900],
  },
  bgImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.6,
    opacity: 0.25,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11,11,18,0.4)',
  },
  dragHandle: {
    alignItems: 'center',
    paddingTop: 12,
    zIndex: 10,
  },
  dragBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  closeBtn: {
    position: 'absolute',
    top: 48,
    left: 20,
    zIndex: 20,
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
  },
  scrollContent: {
    flex: 1,
    zIndex: 10,
  },
  scrollContentContainer: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  albumContainer: {
    width: SCREEN_WIDTH * 0.78,
    aspectRatio: 1,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 32,
    marginBottom: 36,
  },
  albumArt: {
    width: '100%',
    height: '100%',
  },
  albumOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  songInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  songTextContainer: {
    flex: 1,
    marginRight: 16,
  },
  songTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  songArtist: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
    fontWeight: '500',
  },
  likeBtn: {
    padding: 8,
    borderRadius: 24,
  },
  progressSection: {
    width: '100%',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  progressBarContainer: {
    height: 28,
    justifyContent: 'center',
  },
  progressBg: {
    height: 5,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 3,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  progressThumb: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    marginRight: -7,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 0.5,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 32,
    width: '100%',
    paddingHorizontal: 24,
  },
  secondaryBtn: {
    padding: 12,
  },
  controlBtn: {
    padding: 12,
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  queuePanel: {
    width: '100%',
    backgroundColor: 'rgba(11,11,18,0.6)',
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 16,
    maxHeight: 400,
  },
  queueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  queueHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    flex: 1,
  },
  queueCount: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  queueList: {
    paddingHorizontal: 12,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  queueItemActive: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderLeftWidth: 2,
    borderLeftColor: colors.accent.primary,
  },
  queueArt: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  queueInfo: {
    flex: 1,
  },
  queueTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  queueTitleActive: {
    color: '#fff',
  },
  queueArtist: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 2,
  },
  queueDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent.primary,
  },
});

export default FullPlayerScreen;
