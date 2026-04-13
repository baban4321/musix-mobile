// Musix Mobile — Home Screen
import React, { useState, useEffect, useCallback, memo } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Pressable, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { getModules, getMixDetails, searchPodcasts } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import SongCard from '../components/SongCard';
import SectionHeader from '../components/SectionHeader';
import { SkeletonRow } from '../components/SkeletonLoader';
import { colors, gradients } from '../theme/colors';
import { getGreeting, cleanTitle, getHighResImage } from '../utils/helpers';

const ALL_MIXES = [
  { token: 'gqr026sjjg5EycPt65hWShIEfOpWy,pVRjfOxtae3HRDbQ-e,iOBwBWRiO-V2uvPBugeqcQ9Bw24CcPS0dZYt-ID4QBCSkGn', label: 'Daily Mix 1' },
  { token: 'gqr026sjjg5EycPt65hWSs1,JxxCagsSNxEaP6h9vfALcs3Wl2srxcmFspvYnBKrPcGRjIUDCW-4qfzlpU9Fk,173YMPGgBH', label: 'Daily Mix 2' },
  { token: 'gqr026sjjg4QMLqm7KjA,iaHzQ4JfsfVUaTK60GKtq7F1DFXLz3NOHw5rE30B5YvewhYGpQzJbfmkvdGGlpErmm801imlFJx', label: 'Daily Mix 3' },
];

const MixCard = memo(({ mix, token }) => {
  const navigation = useNavigation();
  const imageUrl = getHighResImage(mix.image);
  const subtitle = (() => {
    if (!mix.list || mix.list.length === 0) return '';
    const artists = new Set();
    for (const song of mix.list) {
      const primary = song.moreInfo?.artistMap?.primaryArtists;
      if (primary) {
        for (const a of primary) { artists.add(a.name); if (artists.size >= 3) break; }
      }
      if (artists.size >= 3) break;
    }
    return artists.size > 0 ? `Includes ${[...artists].join(', ')}` : `${mix.list.length} songs`;
  })();

  return (
    <Pressable
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); navigation.navigate('MixDetails', { token }); }}
      style={styles.mixCard}
    >
      <View style={styles.mixImageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.mixImage} />
        <View style={styles.mixBadge}><Text style={styles.mixBadgeText}>MIX</Text></View>
      </View>
      <Text style={styles.mixTitle} numberOfLines={1}>{cleanTitle(mix.title)}</Text>
      <Text style={styles.mixSubtitle} numberOfLines={1}>{subtitle}</Text>
    </Pressable>
  );
});

const HorizontalList = memo(({ data, songs }) => (
  <FlatList
    data={data}
    horizontal
    showsHorizontalScrollIndicator={false}
    keyExtractor={(item) => item.id}
    renderItem={({ item }) => <SongCard song={item} songs={songs || data} />}
    contentContainerStyle={{ paddingHorizontal: 16 }}
    removeClippedSubviews
    initialNumToRender={5}
    maxToRenderPerBatch={8}
    windowSize={5}
  />
));

const HomeScreen = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [mixes, setMixes] = useState([]);
  const [mixesLoading, setMixesLoading] = useState(true);
  const globalLanguages = useSettingsStore((s) => s.languages);
  const user = useAuthStore((s) => s.user);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getModules();
      setData(result);
    } catch (err) {
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  }, [globalLanguages]);

  const fetchMixes = useCallback(async () => {
    setMixesLoading(true);
    try {
      const results = await Promise.allSettled(
        ALL_MIXES.map((mix) => getMixDetails(mix.token))
      );
      const loaded = results
        .map((r, i) => {
          if (r.status === 'fulfilled' && r.value?.list) {
            return { data: r.value, token: ALL_MIXES[i].token };
          }
          return null;
        })
        .filter(Boolean);
      setMixes(loaded);
    } catch (err) {
      console.error('Failed to fetch mixes:', err);
    } finally {
      setMixesLoading(false);
    }
  }, [globalLanguages]);

  useEffect(() => { fetchData(); fetchMixes(); }, [fetchData, fetchMixes]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchData(), fetchMixes()]);
    setRefreshing(false);
  }, [fetchData, fetchMixes]);

  const trendingSongs = data?.newTrending?.filter((i) => i.type === 'song') || [];
  const newAlbumSongs = data?.newAlbums?.filter((i) => i.type === 'song') || [];
  const newAlbums = data?.newAlbums?.filter((i) => i.type === 'album') || [];
  const topPlaylists = data?.topPlaylists || [];
  const charts = data?.charts || [];
  const trendingAlbums = data?.newTrending?.filter((i) => i.type === 'album') || [];
  const allTrending = data?.newTrending || [];

  if (error && !loading) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorEmoji}>😢</Text>
        <Text style={styles.errorTitle}>Oops!</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Pressable onPress={fetchData} style={styles.retryBtn}>
          <Text style={styles.retryText}>Try Again</Text>
        </Pressable>
      </View>
    );
  }

  const sections = [];

  // Hero
  sections.push({ key: 'hero', type: 'hero' });

  // Mixes
  if (mixes.length > 0 || mixesLoading) {
    sections.push({ key: 'mixes', type: 'mixes', title: 'Made Just for You', subtitle: 'Personalized daily mixes', gradient: ['#ec4899', '#f43f5e'] });
  }

  // Trending
  if (allTrending.length > 0 || loading) {
    sections.push({ key: 'trending', type: 'horizontal', title: 'Trending Now', data: allTrending, gradient: ['#f97316', '#ef4444'], count: allTrending.length });
  }

  // New Releases
  if (newAlbumSongs.length > 0 || loading) {
    sections.push({ key: 'newReleases', type: 'horizontal', title: 'New Releases', data: newAlbumSongs, gradient: ['#22c55e', '#10b981'], count: newAlbumSongs.length });
  }

  // New Albums
  if (newAlbums.length > 0 || loading) {
    sections.push({ key: 'newAlbums', type: 'horizontal', title: 'New Albums', data: newAlbums, gradient: ['#ec4899', '#f43f5e'], count: newAlbums.length });
  }

  // Top Playlists
  if (topPlaylists.length > 0 || loading) {
    sections.push({ key: 'playlists', type: 'horizontal', title: 'Top Playlists', data: topPlaylists, gradient: [colors.accent.primary, colors.accent.pink], count: topPlaylists.length });
  }

  // Charts
  if (charts.length > 0 || loading) {
    sections.push({ key: 'charts', type: 'horizontal', title: 'Charts', data: charts, gradient: ['#06b6d4', '#3b82f6'], count: charts.length });
  }

  // Trending Albums
  if (trendingAlbums.length > 0 || loading) {
    sections.push({ key: 'trendingAlbums', type: 'horizontal', title: 'Trending Albums', data: trendingAlbums, gradient: ['#8b5cf6', '#a855f7'], count: trendingAlbums.length });
  }

  const renderSection = ({ item }) => {
    if (item.type === 'hero') {
      return (
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <LinearGradient
            colors={['rgba(139,92,246,0.2)', 'rgba(18,18,30,0.8)', 'rgba(236,72,153,0.1)']}
            style={styles.hero}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.heroTitle}>
              {getGreeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 🎧
            </Text>
            <Text style={styles.heroSubtitle}>Discover trending music, new releases, and curated playlists.</Text>
          </LinearGradient>
        </Animated.View>
      );
    }

    if (item.type === 'mixes') {
      return (
        <View style={styles.section}>
          <SectionHeader title={item.title} subtitle={item.subtitle} gradientColors={item.gradient} icon={({ size, color }) => <Ionicons name="heart" size={size} color={color} />} />
          {mixesLoading ? (
            <SkeletonRow count={4} />
          ) : (
            <FlatList
              data={mixes}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(m) => m.data.id}
              renderItem={({ item: m }) => <MixCard mix={m.data} token={m.token} />}
              contentContainerStyle={{ paddingHorizontal: 16 }}
              removeClippedSubviews
            />
          )}
        </View>
      );
    }

    if (item.type === 'horizontal') {
      return (
        <View style={styles.section}>
          <SectionHeader title={item.title} count={item.count} gradientColors={item.gradient} icon={({ size, color }) => <Ionicons name="musical-notes" size={size} color={color} />} />
          {loading ? (
            <SkeletonRow count={5} />
          ) : (
            <HorizontalList data={item.data} />
          )}
        </View>
      );
    }

    return null;
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={sections}
        keyExtractor={(item) => item.key}
        renderItem={renderSection}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent.primary} />
        }
        removeClippedSubviews
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  listContent: { paddingTop: 50, paddingBottom: 160 },
  section: { marginBottom: 28 },
  hero: {
    marginHorizontal: 16, marginBottom: 28, borderRadius: 24, padding: 28,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.05)',
  },
  heroTitle: { fontSize: 32, fontWeight: '800', color: '#fff', marginBottom: 8, letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 14, color: colors.dark[200], fontWeight: '500', lineHeight: 20 },
  mixCard: {
    width: 140, marginRight: 12, padding: 8, borderRadius: 16,
    backgroundColor: 'rgba(18,18,30,0.3)',
  },
  mixImageContainer: {
    width: '100%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', marginBottom: 8,
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  mixImage: { width: '100%', height: '100%' },
  mixBadge: {
    position: 'absolute', top: 8, left: 8, paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.5)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.1)',
  },
  mixBadgeText: { fontSize: 8, fontWeight: '800', color: '#fff', letterSpacing: 1 },
  mixTitle: { fontSize: 13, fontWeight: '700', color: '#fff', letterSpacing: 0.3 },
  mixSubtitle: { fontSize: 11, color: colors.dark[200], marginTop: 2, fontWeight: '500' },
  errorContainer: { flex: 1, backgroundColor: colors.dark[900], alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorEmoji: { fontSize: 48, marginBottom: 12 },
  errorTitle: { fontSize: 24, fontWeight: '700', color: '#fff', marginBottom: 8 },
  errorMessage: { fontSize: 14, color: colors.dark[300], marginBottom: 24, textAlign: 'center' },
  retryBtn: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24, backgroundColor: colors.accent.primary },
  retryText: { fontSize: 14, fontWeight: '600', color: '#fff' },
});

export default HomeScreen;
