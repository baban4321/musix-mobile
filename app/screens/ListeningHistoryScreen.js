// Musix Mobile — Listening History Screen
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../store/authStore';
import { usePlayerStore } from '../store/playerStore';
import { getSongDetails } from '../services/api';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, formatRelativeTime } from '../utils/helpers';

const ListeningHistoryScreen = ({ navigation }) => {
  const { history, isAuthenticated, fetchHistory, clearHistory } = useAuthStore();
  const { currentSong, isPlaying, playSong } = usePlayerStore();
  const [playingId, setPlayingId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { navigation.navigate('Auth'); return; }
    fetchHistory();
  }, [isAuthenticated]);

  const handlePlay = async (item) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayingId(item.songId);
    try {
      const res = await getSongDetails(item.songId);
      const songs = res?.songs || [];
      if (songs.length > 0) await playSong(songs[0]);
    } catch (err) { console.error('Failed:', err); }
    finally { setPlayingId(null); }
  };

  const handleClear = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsClearing(true); await clearHistory(); setIsClearing(false);
  };

  return (
    <View style={styles.container}>
      <FlatList data={history} keyExtractor={(item, idx) => `${item.songId}-${idx}`}
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconBox}><Ionicons name="time" size={24} color="#fff" /></View>
              <View>
                <Text style={styles.title}>Listening History</Text>
                <Text style={styles.subtitle}>{history.length} songs played</Text>
              </View>
            </View>
            {history.length > 0 && (
              <Pressable onPress={handleClear} disabled={isClearing} style={styles.clearBtn}>
                <Ionicons name="trash-outline" size={16} color={colors.error} />
                <Text style={styles.clearText}>{isClearing ? 'Clearing...' : 'Clear All'}</Text>
              </Pressable>
            )}
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Ionicons name="musical-notes" size={40} color={colors.dark[400]} />
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptySubtitle}>Songs you play will appear here</Text>
          </View>
        )}
        renderItem={({ item, index }) => {
          const isActive = currentSong?.id === item.songId;
          const isLoadingThis = playingId === item.songId;
          return (
            <Pressable onPress={() => handlePlay(item)} disabled={isLoadingThis}
              style={[styles.historyItem, isActive && styles.historyItemActive]}>
              <Text style={styles.index}>{index + 1}</Text>
              <View style={styles.imageContainer}>
                <Image source={{ uri: getHighResImage(item.image) }} style={styles.image}
                  onError={() => {}} />
                {isLoadingThis && <View style={styles.imageOverlay}><ActivityIndicator size="small" color="#fff" /></View>}
              </View>
              <View style={styles.info}>
                <Text style={[styles.itemTitle, isActive && { color: colors.accent.primary }]} numberOfLines={1}>{cleanTitle(item.title) || 'Unknown'}</Text>
                <Text style={styles.artist} numberOfLines={1}>{item.artist || 'Unknown Artist'}</Text>
              </View>
              <Text style={styles.time}>{formatRelativeTime(item.playedAt)}</Text>
            </Pressable>
          );
        }}
        contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false} removeClippedSubviews />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingTop: 56 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
  clearBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: 'rgba(239,68,68,0.1)' },
  clearText: { fontSize: 12, fontWeight: '600', color: colors.error },
  historyItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  historyItemActive: { backgroundColor: 'rgba(139,92,246,0.08)' },
  index: { width: 24, textAlign: 'center', fontSize: 13, color: colors.dark[400] },
  imageContainer: { position: 'relative' },
  image: { width: 48, height: 48, borderRadius: 8, backgroundColor: colors.dark[700] },
  imageOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#fff' },
  artist: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
  time: { fontSize: 11, color: colors.dark[400] },
  empty: { alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  emptySubtitle: { fontSize: 13, color: colors.dark[300] },
});

export default ListeningHistoryScreen;
