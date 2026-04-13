// Musix Mobile — Liked Songs Screen
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../store/authStore';
import { usePlayerStore } from '../store/playerStore';
import { getSongDetails } from '../services/api';
import SongListItem from '../components/SongListItem';
import { colors } from '../theme/colors';

const LikedSongsScreen = ({ navigation }) => {
  const { likedSongs, isAuthenticated } = useAuthStore();
  const { playSong, setQueue, currentSong, isPlaying, togglePlay } = usePlayerStore();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) { navigation.navigate('Auth'); return; }
  }, [isAuthenticated]);

  useEffect(() => {
    const fetchLiked = async () => {
      if (!likedSongs || likedSongs.length === 0) { setSongs([]); setLoading(false); return; }
      try {
        setLoading(true);
        let fetchedSongs = [];
        const sortedIds = [...likedSongs].reverse();
        const chunkSize = 40;
        for (let i = 0; i < sortedIds.length; i += chunkSize) {
          const chunk = sortedIds.slice(i, i + chunkSize);
          const res = await getSongDetails(chunk.join(','));
          const s = res?.songs || res?.data?.songs || [];
          fetchedSongs = [...fetchedSongs, ...s];
        }
        const songMap = new Map();
        fetchedSongs.forEach((s) => songMap.set(s.id, s));
        setSongs(sortedIds.map((id) => songMap.get(id)).filter(Boolean));
      } catch (err) { console.error('Failed:', err); }
      finally { setLoading(false); }
    };
    if (isAuthenticated) fetchLiked();
  }, [likedSongs, isAuthenticated]);

  const isMixPlaying = songs.some((s) => s.id === currentSong?.id) && isPlaying;

  const handlePlayAll = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (songs.length === 0) return;
    if (songs.some((s) => s.id === currentSong?.id)) { togglePlay(); return; }
    setQueue(songs, 0); await playSong(songs[0]);
  }, [songs, currentSong, togglePlay, setQueue, playSong]);

  return (
    <View style={styles.container}>
      <FlatList data={songs} keyExtractor={(item, idx) => item.id || `${idx}`}
        ListHeaderComponent={() => (
          <LinearGradient colors={['#be185d', colors.dark[900]]} style={styles.header}>
            <View style={styles.iconBox}>
              <Ionicons name="heart" size={48} color="#fff" />
            </View>
            <Text style={styles.title}>Liked Songs</Text>
            <Text style={styles.subtitle}>{likedSongs.length} songs</Text>
            <Pressable onPress={handlePlayAll} disabled={loading || songs.length === 0} style={styles.playBtn}>
              <Ionicons name={isMixPlaying ? 'pause' : 'play'} size={18} color="#fff" />
              <Text style={styles.playBtnText}>{isMixPlaying ? 'Pause' : 'Play All'}</Text>
            </Pressable>
          </LinearGradient>
        )}
        ListEmptyComponent={() =>
          loading ? <ActivityIndicator size="large" color="#ec4899" style={{ marginTop: 40 }} /> :
          <View style={styles.empty}><Text style={styles.emptyText}>No liked songs yet.</Text></View>
        }
        renderItem={({ item, index }) => <SongListItem song={item} index={index} songs={songs} accentColor="#ec4899" />}
        contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false} removeClippedSubviews />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  iconBox: {
    width: 140, height: 140, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(236,72,153,0.3)', marginBottom: 20,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 20 },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 12,
    borderRadius: 24, backgroundColor: '#db2777',
  },
  playBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  empty: { alignItems: 'center', paddingTop: 40 },
  emptyText: { color: colors.dark[300], fontSize: 14 },
});

export default LikedSongsScreen;
