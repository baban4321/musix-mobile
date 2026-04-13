// Musix Mobile — User Playlist Details Screen
import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../store/authStore';
import { usePlayerStore } from '../store/playerStore';
import { useDominantColor } from '../hooks/useDominantColor';
import SongListItem from '../components/SongListItem';
import { colors } from '../theme/colors';
import { getHighResImage } from '../utils/helpers';

const UserPlaylistDetailsScreen = ({ route }) => {
  const { id } = route.params;
  const playlists = useAuthStore((s) => s.playlists);
  const { playSong, setQueue, currentSong, isPlaying, togglePlay } = usePlayerStore();

  const playlist = useMemo(() => playlists.find((p) => p._id === id), [playlists, id]);
  const songs = playlist?.songs || [];
  const coverImage = songs.length > 0 && songs[0]?.image ? getHighResImage(songs[0].image) : '';
  const dominantColor = useDominantColor(coverImage);
  const isMixPlaying = songs.some((s) => s.songId === currentSong?.id || s.id === currentSong?.id) && isPlaying;

  const handlePlayAll = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (songs.length === 0) return;
    if (isMixPlaying) { togglePlay(); return; }
    setQueue(songs, 0); await playSong(songs[0]);
  }, [songs, isMixPlaying, togglePlay, setQueue, playSong]);

  if (!playlist) return <View style={styles.container}><Text style={styles.errorText}>Playlist not found</Text></View>;

  return (
    <View style={styles.container}>
      <FlatList data={songs} keyExtractor={(item, idx) => item.songId || item.id || `${idx}`}
        ListHeaderComponent={() => (
          <LinearGradient colors={[dominantColor, colors.dark[900]]} style={styles.header}>
            {coverImage ? (
              <Image source={{ uri: coverImage }} style={styles.art} />
            ) : (
              <View style={[styles.art, styles.artPlaceholder]}>
                <Ionicons name="musical-notes" size={60} color={colors.dark[400]} />
              </View>
            )}
            <Text style={styles.title}>{playlist.name}</Text>
            <Text style={styles.subtitle}>{songs.length} songs</Text>
            <Pressable onPress={handlePlayAll} disabled={songs.length === 0} style={styles.playBtn}>
              <Ionicons name={isMixPlaying ? 'pause' : 'play'} size={18} color="#fff" />
              <Text style={styles.playBtnText}>{isMixPlaying ? 'Pause' : 'Play All'}</Text>
            </Pressable>
          </LinearGradient>
        )}
        renderItem={({ item, index }) => <SongListItem song={item} index={index} songs={songs} />}
        contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false} removeClippedSubviews />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  art: { width: 180, height: 180, borderRadius: 16, marginBottom: 20, elevation: 12 },
  artPlaceholder: { backgroundColor: colors.dark[700], alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 20 },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 12,
    borderRadius: 24, backgroundColor: colors.accent.primary,
  },
  playBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  errorText: { color: colors.dark[300], fontSize: 16, textAlign: 'center', marginTop: 200 },
});

export default UserPlaylistDetailsScreen;
