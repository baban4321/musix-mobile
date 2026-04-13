// Musix Mobile — Playlist Details Screen
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { getPlaylistDetails } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { useDominantColor } from '../hooks/useDominantColor';
import SongListItem from '../components/SongListItem';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, extractImageUrl, formatCount } from '../utils/helpers';

const PlaylistDetailsScreen = ({ route }) => {
  const { id } = route.params;
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong, setQueue, currentSong, isPlaying, togglePlay } = usePlayerStore();

  const imageUrl = getHighResImage(extractImageUrl(playlist));
  const dominantColor = useDominantColor(imageUrl);

  useEffect(() => {
    const fetch = async () => {
      try { setLoading(true); const data = await getPlaylistDetails(id); setPlaylist(data); }
      catch (err) { console.error('Failed:', err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const songs = playlist?.list || playlist?.songs || [];
  const isMixPlaying = songs.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlayAll = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (songs.length === 0) return;
    if (songs.some((s) => s.id === currentSong?.id)) { togglePlay(); return; }
    setQueue(songs, 0);
    await playSong(songs[0]);
  }, [songs, currentSong, togglePlay, setQueue, playSong]);

  const renderHeader = () => (
    <LinearGradient colors={[dominantColor, colors.dark[900]]} style={styles.header}>
      <Image source={{ uri: imageUrl || 'https://via.placeholder.com/300' }} style={styles.art} />
      <Text style={styles.title} numberOfLines={2}>{cleanTitle(playlist?.title)}</Text>
      <Text style={styles.subtitle}>
        {playlist?.subtitle || `${songs.length} songs`}
        {playlist?.moreInfo?.fanCount ? ` • ${formatCount(playlist.moreInfo.fanCount)} Fans` : ''}
      </Text>
      <Pressable onPress={handlePlayAll} style={styles.playBtn}>
        <Ionicons name={isMixPlaying ? 'pause' : 'play'} size={20} color="#fff" />
        <Text style={styles.playBtnText}>{isMixPlaying ? 'Pause' : 'Play All'}</Text>
      </Pressable>
    </LinearGradient>
  );

  if (loading) return <View style={styles.container}><ActivityIndicator size="large" color={colors.accent.primary} style={{ marginTop: 200 }} /></View>;

  return (
    <View style={styles.container}>
      <FlatList data={songs} keyExtractor={(item, idx) => item.id || `${idx}`}
        ListHeaderComponent={renderHeader}
        renderItem={({ item, index }) => <SongListItem song={item} index={index} songs={songs} />}
        contentContainerStyle={{ paddingBottom: 160 }}
        showsVerticalScrollIndicator={false} removeClippedSubviews />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  art: { width: 200, height: 200, borderRadius: 16, marginBottom: 20, elevation: 12 },
  title: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginBottom: 20 },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 32, paddingVertical: 14,
    borderRadius: 24, backgroundColor: colors.accent.primary,
  },
  playBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

export default PlaylistDetailsScreen;
