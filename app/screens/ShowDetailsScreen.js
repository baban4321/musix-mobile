// Musix Mobile — Show (Podcast) Details Screen
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { getShowDetails } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { useDominantColor } from '../hooks/useDominantColor';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, extractImageUrl } from '../utils/helpers';

const ShowDetailsScreen = ({ route }) => {
  const { token } = route.params;
  const [show, setShow] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong } = usePlayerStore();

  const imageUrl = getHighResImage(extractImageUrl(show));
  const dominantColor = useDominantColor(imageUrl);

  useEffect(() => {
    (async () => {
      try { setLoading(true); const data = await getShowDetails(token); setShow(data); }
      catch (err) { console.error('Failed:', err); }
      finally { setLoading(false); }
    })();
  }, [token]);

  const episodes = show?.episodes || show?.list || [];

  if (loading) return <View style={styles.container}><ActivityIndicator size="large" color={colors.accent.primary} style={{ marginTop: 200 }} /></View>;

  return (
    <View style={styles.container}>
      <FlatList data={episodes} keyExtractor={(item, idx) => item.id || `${idx}`}
        ListHeaderComponent={() => (
          <LinearGradient colors={[dominantColor, colors.dark[900]]} style={styles.header}>
            <Image source={{ uri: imageUrl || 'https://via.placeholder.com/300' }} style={styles.art} />
            <View style={styles.badge}><Text style={styles.badgeText}>PODCAST</Text></View>
            <Text style={styles.title} numberOfLines={2}>{cleanTitle(show?.title || show?.name)}</Text>
            <Text style={styles.subtitle}>{episodes.length} episodes</Text>
          </LinearGradient>
        )}
        renderItem={({ item, index }) => (
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); playSong({ ...item, type: 'episode' }); }} style={styles.episodeItem}>
            <Image source={{ uri: getHighResImage(extractImageUrl(item)) }} style={styles.episodeArt} />
            <View style={styles.episodeInfo}>
              <Text style={styles.episodeTitle} numberOfLines={2}>{cleanTitle(item.title || item.name)}</Text>
              <Text style={styles.episodeDesc} numberOfLines={1}>{item.subtitle || item.header_desc || ''}</Text>
            </View>
            <Ionicons name="play-circle" size={32} color={colors.accent.primary} />
          </Pressable>
        )}
        contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  art: { width: 180, height: 180, borderRadius: 20, marginBottom: 16, elevation: 12 },
  badge: { backgroundColor: 'rgba(139,92,246,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8, marginBottom: 8 },
  badgeText: { fontSize: 10, fontWeight: '800', color: colors.accent.primary, letterSpacing: 2 },
  title: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 20 },
  episodeItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  episodeArt: { width: 56, height: 56, borderRadius: 10 },
  episodeInfo: { flex: 1 },
  episodeTitle: { fontSize: 14, fontWeight: '600', color: '#fff' },
  episodeDesc: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
});

export default ShowDetailsScreen;
