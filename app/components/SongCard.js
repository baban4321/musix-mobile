// Musix Mobile — SongCard Component
// Reusable card for songs, albums, playlists, shows
import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { usePlayerStore } from '../store/playerStore';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, formatCount } from '../utils/helpers';
import { layout } from '../theme/spacing';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const SongCard = ({ song, songs }) => {
  const navigation = useNavigation();
  const playSong = usePlayerStore((s) => s.playSong);
  const setQueue = usePlayerStore((s) => s.setQueue);
  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const scale = useSharedValue(1);
  const isCurrentSong = currentSong?.id === song?.id;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getArtist = () => {
    if (song.moreInfo?.artistMap?.primaryArtists?.length > 0) {
      return song.moreInfo.artistMap.primaryArtists.map((a) => a.name).join(', ');
    }
    if (song.moreInfo?.music) return song.moreInfo.music;
    if (song.subtitle) return song.subtitle.split(' - ')[0];
    return 'Unknown Artist';
  };

  const getSubtitle = () => {
    if (song.type === 'album') {
      const count = song.moreInfo?.songCount;
      return count ? `Album • ${count} songs` : 'Album';
    }
    if (song.type === 'playlist') {
      const fans = song.moreInfo?.fanCount || song.moreInfo?.followerCount;
      return fans ? `${formatCount(fans)} Fans` : 'Playlist';
    }
    if (song.type === 'show') return 'Podcast';
    if (song.type === 'episode') return 'Episode';
    return getArtist();
  };

  const handlePress = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.95, {}, () => {
      scale.value = withSpring(1);
    });

    if (song.type === 'album') {
      navigation.navigate('AlbumDetails', { id: song.id });
      return;
    }
    if (song.type === 'playlist') {
      navigation.navigate('PlaylistDetails', { id: song.id });
      return;
    }
    if (song.type === 'show') {
      const permaUrl = song.url || song.permaUrl;
      const token = permaUrl ? permaUrl.split('/').pop() : song.id;
      navigation.navigate('ShowDetails', { token });
      return;
    }

    // Play the song
    if (songs && songs.length > 0) {
      const songItems = songs.filter((s) => s.type === 'song' || s.type === 'episode');
      const songIndex = songItems.findIndex((s) => s.id === song.id);
      if (songIndex !== -1) {
        setQueue(songItems, songIndex);
      }
    }
    await playSong(song);
  }, [song, songs, navigation, playSong, setQueue]);

  if (!song) return null;

  const imageUrl = getHighResImage(song.imageFileUrl || song.squareImageUrl || song.image);

  return (
    <AnimatedPressable onPress={handlePress} style={[styles.container, animatedStyle, isCurrentSong && styles.activeContainer]}>
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: imageUrl || 'https://via.placeholder.com/300' }}
          style={styles.image}
          resizeMode="cover"
        />

        {/* Currently playing indicator */}
        {isCurrentSong && (
          <View style={styles.playingDot} />
        )}

        {/* Type badge */}
        {(song.type === 'album' || song.type === 'playlist' || song.type === 'show') && (
          <View style={styles.typeBadge}>
            <Text style={styles.typeBadgeText}>
              {song.type === 'show' ? 'Podcast' : song.type}
            </Text>
          </View>
        )}
      </View>

      {/* Title */}
      <Text style={[styles.title, isCurrentSong && styles.activeTitle]} numberOfLines={1}>
        {cleanTitle(song.title)}
      </Text>

      {/* Subtitle */}
      <Text style={styles.subtitle} numberOfLines={1}>
        {getSubtitle()}
      </Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  container: {
    width: layout.songCard.width,
    marginRight: 12,
    borderRadius: 16,
    padding: 8,
    backgroundColor: 'rgba(18,18,30,0.3)',
  },
  activeContainer: {
    backgroundColor: 'rgba(26,26,44,0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    borderLeftColor: colors.accent.primary,
    borderLeftWidth: 2,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  playingDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent.primary,
    elevation: 4,
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
  },
  typeBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  typeBadgeText: {
    fontSize: 8,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text.primary,
    letterSpacing: 0.3,
  },
  activeTitle: {
    color: colors.accent.primary,
  },
  subtitle: {
    fontSize: 11,
    color: colors.text.secondary,
    marginTop: 2,
    fontWeight: '500',
  },
});

export default memo(SongCard);
