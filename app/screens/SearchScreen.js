// Musix Mobile — Search Screen
import React, { useState, useCallback, useEffect, memo } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList, Pressable, Image,
  ActivityIndicator, ScrollView, Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { searchAll, getSongDetails, getTopSearches } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import SongCard from '../components/SongCard';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage } from '../utils/helpers';

let debounceTimer = null;

const CATEGORIES = [
  { name: 'Romance', gradient: ['#db2777', '#e11d48'], emoji: '💕' },
  { name: 'Dance', gradient: ['#9333ea', '#7c3aed'], emoji: '💃' },
  { name: 'Workout', gradient: ['#16a34a', '#059669'], emoji: '💪' },
  { name: 'Chill', gradient: ['#0891b2', '#2563eb'], emoji: '🌊' },
  { name: 'Party', gradient: ['#ea580c', '#d97706'], emoji: '🎉' },
  { name: 'Devotional', gradient: ['#ca8a04', '#eab308'], emoji: '🙏' },
  { name: 'Retro', gradient: ['#dc2626', '#ef4444'], emoji: '📻' },
  { name: 'Happy', gradient: ['#0d9488', '#14b8a6'], emoji: '😊' },
];

const SearchScreen = () => {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [topSearches, setTopSearches] = useState([]);
  const { playSong, currentSong, isPlaying } = usePlayerStore();

  useEffect(() => {
    const fetchTop = async () => {
      try {
        const result = await getTopSearches();
        setTopSearches(result || []);
      } catch (err) { /* ignore */ }
    };
    fetchTop();
  }, []);

  const doSearch = useCallback(async (value) => {
    setLoading(true);
    try {
      const result = await searchAll(value);
      setData(result);
      setHasSearched(true);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSearch = useCallback((value) => {
    setQuery(value);
    if (debounceTimer) clearTimeout(debounceTimer);
    if (!value.trim()) {
      setData(null);
      setHasSearched(false);
      return;
    }
    setLoading(true);
    debounceTimer = setTimeout(() => doSearch(value), 400);
  }, [doSearch]);

  const handlePlaySong = useCallback(async (song) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const res = await getSongDetails(song.id);
      const songs = res?.songs || [];
      if (songs.length > 0) await playSong(songs[0]);
    } catch (err) {
      console.error('Failed to play song:', err);
    }
  }, [playSong]);

  const handleItemPress = useCallback((item) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (item.type === 'song' || item.type === 'episode') handlePlaySong(item);
    else if (item.type === 'album') navigation.navigate('AlbumDetails', { id: item.id });
    else if (item.type === 'playlist') navigation.navigate('PlaylistDetails', { id: item.id });
    else if (item.type === 'artist') navigation.navigate('ArtistDetails', { id: item.id });
    else if (item.type === 'show') {
      const permaUrl = item.url || item.permaUrl;
      const token = permaUrl ? permaUrl.split('/').pop() : item.id;
      navigation.navigate('ShowDetails', { token });
    }
  }, [navigation, handlePlaySong]);

  const songs = data?.songs?.data || [];
  const albums = data?.albums?.data || [];
  const playlists = data?.playlists?.data || [];
  const artists = data?.artists?.data || [];
  const topQuery = data?.topquery?.data || [];

  const renderSongRow = ({ item, index }) => {
    const isActive = currentSong?.id === item.id;
    return (
      <Pressable onPress={() => handlePlaySong(item)} style={[styles.songRow, isActive && styles.songRowActive]}>
        <Text style={styles.songIndex}>{index + 1}</Text>
        <Image source={{ uri: getHighResImage(item.image) }} style={styles.songImage} />
        <View style={styles.songInfo}>
          <Text style={[styles.songTitle, isActive && { color: colors.accent.primary }]} numberOfLines={1}>{cleanTitle(item.title)}</Text>
          <Text style={styles.songArtist} numberOfLines={1}>{item.moreInfo?.primaryArtists || item.description || ''}</Text>
        </View>
      </Pressable>
    );
  };

  const renderGridItem = ({ item, index }, type) => {
    const imageUrl = getHighResImage(item.image);
    return (
      <Pressable
        onPress={() => handleItemPress(item)}
        style={styles.gridCard}
      >
        <View style={[styles.gridImageContainer, type === 'artist' && { borderRadius: 999 }]}>
          <Image source={{ uri: imageUrl }} style={styles.gridImage} />
        </View>
        <Text style={[styles.gridTitle, type === 'artist' && { textAlign: 'center' }]} numberOfLines={1}>{cleanTitle(item.title)}</Text>
        <Text style={[styles.gridSubtitle, type === 'artist' && { textAlign: 'center' }]} numberOfLines={1}>
          {item.description || item.music || item.type}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.pageTitle}>Search</Text>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.dark[300]} />
          <TextInput
            value={query}
            onChangeText={handleSearch}
            placeholder="What do you want to listen to?"
            placeholderTextColor={colors.dark[400]}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <Pressable onPress={() => { setQuery(''); setData(null); setHasSearched(false); }}>
              <Ionicons name="close-circle" size={20} color={colors.dark[400]} />
            </Pressable>
          )}
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.accent.primary} />
          </View>
        )}

        {/* No results */}
        {!loading && hasSearched && songs.length === 0 && albums.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No results for "{query}"</Text>
            <Text style={styles.emptySubtitle}>Try different keywords</Text>
          </View>
        )}

        {/* Results */}
        {!loading && hasSearched && (
          <View style={styles.results}>
            {/* Top Result */}
            {topQuery.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Top Result</Text>
                {topQuery.map((item) => (
                  <Pressable key={item.id} onPress={() => handleItemPress(item)} style={styles.topResult}>
                    <Image source={{ uri: getHighResImage(item.image) }} style={[styles.topResultImage, item.type === 'artist' && { borderRadius: 40 }]} />
                    <View style={styles.topResultInfo}>
                      <Text style={styles.topResultTitle} numberOfLines={1}>{cleanTitle(item.title)}</Text>
                      <Text style={styles.topResultDesc} numberOfLines={1}>{item.description || ''}</Text>
                      <View style={styles.typePill}><Text style={styles.typePillText}>{item.type}</Text></View>
                    </View>
                  </Pressable>
                ))}
              </View>
            )}

            {/* Songs */}
            {songs.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Songs</Text>
                {songs.map((song, index) => renderSongRow({ item: song, index }))}
              </View>
            )}

            {/* Albums */}
            {albums.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Albums</Text>
                <FlatList data={albums} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
                  renderItem={({ item, index }) => renderGridItem({ item, index }, 'album')} removeClippedSubviews />
              </View>
            )}

            {/* Playlists */}
            {playlists.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Playlists</Text>
                <FlatList data={playlists} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
                  renderItem={({ item, index }) => renderGridItem({ item, index }, 'playlist')} removeClippedSubviews />
              </View>
            )}

            {/* Artists */}
            {artists.length > 0 && (
              <View style={styles.resultSection}>
                <Text style={styles.sectionTitle}>Artists</Text>
                <FlatList data={artists} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
                  renderItem={({ item, index }) => renderGridItem({ item, index }, 'artist')} removeClippedSubviews />
              </View>
            )}
          </View>
        )}

        {/* Browse Categories */}
        {!hasSearched && !loading && (
          <View style={styles.categoriesSection}>
            <Text style={styles.sectionTitle}>Browse Categories</Text>
            <View style={styles.categoriesGrid}>
              {CATEGORIES.map((cat) => (
                <Pressable key={cat.name} onPress={() => handleSearch(cat.name)} style={styles.categoryCard}>
                  <LinearGradient colors={cat.gradient} style={styles.categoryGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                    <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                    <Text style={styles.categoryName}>{cat.name}</Text>
                  </LinearGradient>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Trending Searches */}
        {topSearches.length > 0 && (
          <View style={styles.resultSection}>
            <Text style={styles.sectionTitle}>Trending Searches</Text>
            <FlatList data={topSearches} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
              renderItem={({ item }) => <SongCard song={item} />} contentContainerStyle={{ paddingLeft: 0 }} removeClippedSubviews />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  scrollContent: { paddingTop: 56, paddingBottom: 160, paddingHorizontal: 16 },
  pageTitle: { fontSize: 30, fontWeight: '800', color: '#fff', marginBottom: 20 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.dark[700], borderRadius: 16,
    paddingHorizontal: 16, paddingVertical: 14, gap: 12, marginBottom: 20, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.05)',
  },
  searchInput: { flex: 1, fontSize: 15, color: '#fff', fontWeight: '500' },
  loadingContainer: { paddingVertical: 40, alignItems: 'center' },
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 16, color: colors.dark[300], fontWeight: '600' },
  emptySubtitle: { fontSize: 13, color: colors.dark[400], marginTop: 4 },
  results: { gap: 28 },
  resultSection: { gap: 12 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#fff' },
  topResult: {
    flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16,
    backgroundColor: 'rgba(26,26,44,0.4)', borderRadius: 16, borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.05)',
  },
  topResultImage: { width: 72, height: 72, borderRadius: 12 },
  topResultInfo: { flex: 1 },
  topResultTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  topResultDesc: { fontSize: 13, color: colors.dark[300], marginTop: 2 },
  typePill: {
    marginTop: 6, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2,
    borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.08)',
  },
  typePillText: { fontSize: 10, fontWeight: '700', color: colors.dark[200], textTransform: 'uppercase', letterSpacing: 1 },
  songRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 8,
    borderRadius: 12,
  },
  songRowActive: { backgroundColor: 'rgba(139,92,246,0.08)' },
  songIndex: { width: 24, textAlign: 'center', fontSize: 13, color: colors.dark[400], fontWeight: '500' },
  songImage: { width: 48, height: 48, borderRadius: 8 },
  songInfo: { flex: 1 },
  songTitle: { fontSize: 14, fontWeight: '600', color: '#fff' },
  songArtist: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
  gridCard: { width: 140, marginRight: 12 },
  gridImageContainer: { width: '100%', aspectRatio: 1, borderRadius: 12, overflow: 'hidden', marginBottom: 8 },
  gridImage: { width: '100%', height: '100%' },
  gridTitle: { fontSize: 13, fontWeight: '600', color: '#fff' },
  gridSubtitle: { fontSize: 11, color: colors.dark[300], marginTop: 2 },
  categoriesSection: { marginBottom: 28 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  categoryCard: { width: '47%', borderRadius: 14, overflow: 'hidden' },
  categoryGradient: { padding: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  categoryEmoji: { fontSize: 24 },
  categoryName: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

export default SearchScreen;
