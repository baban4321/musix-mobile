// Musix Mobile — Artist Details Screen
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable, ActivityIndicator, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { getArtistDetails } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { useDominantColor } from '../hooks/useDominantColor';
import SongListItem from '../components/SongListItem';
import SongCard from '../components/SongCard';
import { colors } from '../theme/colors';
import { cleanTitle, getHighResImage, extractImageUrl, formatCount } from '../utils/helpers';

const ArtistDetailsScreen = ({ route }) => {
  const { id } = route.params;
  const navigation = useNavigation();
  const [artist, setArtist] = useState(null);
  const [loading, setLoading] = useState(true);
  const { playSong, setQueue } = usePlayerStore();

  const imageUrl = getHighResImage(artist?.image);
  const dominantColor = useDominantColor(imageUrl);

  useEffect(() => {
    (async () => {
      try { setLoading(true); const data = await getArtistDetails(id); setArtist(data); }
      catch (err) { console.error('Failed:', err); }
      finally { setLoading(false); }
    })();
  }, [id]);

  if (loading) return <View style={styles.container}><ActivityIndicator size="large" color={colors.accent.primary} style={{ marginTop: 200 }} /></View>;
  if (!artist) return <View style={styles.container}><Text style={styles.errorText}>Artist not found</Text></View>;

  const topSongs = artist.topSongs || [];
  const albums = artist.topAlbums || [];
  const singles = artist.singles || [];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 160 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={[dominantColor, colors.dark[900]]} style={styles.header}>
          <Image source={{ uri: imageUrl || 'https://via.placeholder.com/300' }} style={styles.art} />
          <Text style={styles.name}>{cleanTitle(artist.name || artist.title)}</Text>
          {artist.fanCount && <Text style={styles.fans}>{formatCount(artist.fanCount)} Followers</Text>}
          {topSongs.length > 0 && (
            <Pressable onPress={async () => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setQueue(topSongs, 0); await playSong(topSongs[0]);
            }} style={styles.playBtn}>
              <Ionicons name="play" size={20} color="#fff" />
              <Text style={styles.playBtnText}>Play Top Songs</Text>
            </Pressable>
          )}
        </LinearGradient>

        {/* Top Songs */}
        {topSongs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Songs</Text>
            {topSongs.slice(0, 10).map((song, idx) => (
              <SongListItem key={song.id} song={song} index={idx} songs={topSongs} />
            ))}
          </View>
        )}

        {/* Albums */}
        {albums.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Albums</Text>
            <FlatList data={albums} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
              renderItem={({ item }) => <SongCard song={item} />}
              contentContainerStyle={{ paddingHorizontal: 16 }} removeClippedSubviews />
          </View>
        )}

        {/* Singles */}
        {singles.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Singles</Text>
            <FlatList data={singles} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(i) => i.id}
              renderItem={({ item }) => <SongCard song={item} />}
              contentContainerStyle={{ paddingHorizontal: 16 }} removeClippedSubviews />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { padding: 24, paddingTop: 60, alignItems: 'center' },
  art: { width: 180, height: 180, borderRadius: 90, marginBottom: 20, elevation: 12 },
  name: { fontSize: 28, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 4 },
  fans: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginBottom: 20 },
  playBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 28, paddingVertical: 12,
    borderRadius: 24, backgroundColor: colors.accent.primary,
  },
  playBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#fff', paddingHorizontal: 16, marginBottom: 12 },
  errorText: { color: colors.dark[300], fontSize: 16, textAlign: 'center', marginTop: 200 },
});

export default ArtistDetailsScreen;
