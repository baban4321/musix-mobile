// Musix Mobile — SongListItem Component
// Reusable row for song lists (albums, playlists, liked, history)
import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { usePlayerStore } from '../store/playerStore';
import { colors } from '../theme/colors';
import { cleanTitle, extractArtist, getHighResImage, extractImageUrl } from '../utils/helpers';

const SongListItem = ({ song, index, songs, onPress, accentColor }) => {
  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playSong = usePlayerStore((s) => s.playSong);
  const setQueue = usePlayerStore((s) => s.setQueue);
  const togglePlay = usePlayerStore((s) => s.togglePlay);

  const isActive = currentSong?.id === song?.id;
  const accent = accentColor || colors.accent.primary;

  const handlePress = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (onPress) {
      onPress(song, index);
      return;
    }

    if (isActive) {
      togglePlay();
      return;
    }

    if (songs && songs.length > 0) {
      setQueue(songs, index);
    }
    await playSong(song);
  }, [song, index, songs, isActive, onPress, playSong, setQueue, togglePlay]);

  const imageUrl = getHighResImage(extractImageUrl(song));
  const artistText = extractArtist(song) || song?.subtitle?.split(' - ')[0] || 'Unknown Artist';

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.container, isActive && styles.activeContainer]}
    >
      {/* Index / Playing indicator */}
      <View style={styles.indexContainer}>
        {isActive && isPlaying ? (
          <View style={styles.eqBars}>
            <View style={[styles.eqBar, { height: 12, backgroundColor: accent }]} />
            <View style={[styles.eqBar, { height: 8, backgroundColor: accent }]} />
            <View style={[styles.eqBar, { height: 14, backgroundColor: accent }]} />
          </View>
        ) : (
          <Text style={styles.indexText}>{(index || 0) + 1}</Text>
        )}
      </View>

      {/* Image */}
      <Image
        source={{ uri: imageUrl || 'https://via.placeholder.com/50' }}
        style={styles.image}
      />

      {/* Info */}
      <View style={styles.info}>
        <Text style={[styles.title, isActive && { color: accent }]} numberOfLines={1}>
          {cleanTitle(song?.title || song?.name)}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {artistText}
        </Text>
      </View>

      {/* Play indicator for active */}
      {isActive && (
        <Ionicons
          name={isPlaying ? 'pause-circle' : 'play-circle'}
          size={28}
          color={accent}
        />
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
    borderRadius: 12,
  },
  activeContainer: {
    backgroundColor: 'rgba(139,92,246,0.08)',
  },
  indexContainer: {
    width: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    fontSize: 13,
    color: colors.dark[400],
    fontWeight: '500',
  },
  eqBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 16,
  },
  eqBar: {
    width: 3,
    borderRadius: 2,
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
  },
  artist: {
    fontSize: 12,
    color: colors.dark[300],
    marginTop: 2,
  },
});

export default memo(SongListItem);
