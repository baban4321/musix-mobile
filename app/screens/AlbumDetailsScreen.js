// Musix Mobile — Album Details Screen
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { getAlbumDetails } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { useDominantColor } from '../hooks/useDominantColor';
import SongListItem from '../components/SongListItem';
import { SkeletonListItem } from '../components/SkeletonLoader';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, extractImageUrl } from '../utils/helpers';

const AlbumDetailsScreen = ({ route }) => {
  const { id } = route.params;
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong, setQueue, currentSong, isPlaying, togglePlay } = usePlayerStore();

  const imageUrl = getHighResImage(extractImageUrl(album));
  const dominantColor = useDominantColor(imageUrl);

  useEffect(() => {
    const fetch = async () => {
      try {
        setLoading(true);
        const data = await getAlbumDetails(id);
        setAlbum(data);
      } catch (err) {
        console.error('Failed to load album:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const songs = album?.list || album?.songs || [];
  const isMixPlaying = songs.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlayAll = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (songs.length === 0) return;
    if (songs.some((s) => s.id === currentSong?.id)) { togglePlay(); return; }
    setQueue(songs, 0);
    await playSong(songs[0]);
  }, [songs, currentSong, togglePlay, setQueue, playSong]);

  const renderHeader = () => (
    <View>
      <LinearGradient
        colors={[dominantColor, colors.dark[900]]}
        style={styles.headerGradient}
      >
        <Image source={{ uri: imageUrl || 'https://via.placeholder.com/300' }} style={styles.albumArt} />
        <Text style={styles.albumTitle} numberOfLines={2}>{cleanTitle(album?.title)}</Text>
        <Text style={styles.albumSubtitle}>
          {album?.subtitle || album?.moreInfo?.artistMap?.artists?.[0]?.name || 'Album'}
          {album?.moreInfo?.songCount ? ` • ${album.moreInfo.songCount} songs` : ''}
        </Text>

        <Pressable onPress={handlePlayAll} style={styles.playAllBtn}>
          <Ionicons name={isMixPlaying ? 'pause' : 'play'} size={20} color="#fff" />
          <Text style={styles.playAllText}>{isMixPlaying ? 'Pause' : 'Play All'}</Text>
        </Pressable>
      </LinearGradient>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingHeader}>
          <ActivityIndicator size="large" color={colors.accent.primary} />
        </View>
        {Array.from({ length: 8 }).map((_, i) => <SkeletonListItem key={i} />)}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={songs}
        keyExtractor={(item, idx) => item.id || `${idx}`}
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => (
          <SongListItem song={item} index={index} songs={songs} />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews
        getItemLayout={(_, index) => ({ length: 68, offset: 68 * index + 320, index })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  listContent: { paddingBottom: 160 },
  loadingHeader: { height: 300, alignItems: 'center', justifyContent: 'center' },
  headerGradient: { padding: 24, paddingTop: 60, alignItems: 'center' },
  albumArt: {
    width: 200, height: 200, borderRadius: 16, marginBottom: 20,
    elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16,
  },
  albumTitle: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 4 },
  albumSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginBottom: 20 },
  playAllBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 24, backgroundColor: colors.accent.primary,
    elevation: 4, shadowColor: colors.accent.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  playAllText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

export default AlbumDetailsScreen;
