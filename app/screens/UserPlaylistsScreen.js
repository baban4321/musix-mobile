// Musix Mobile — User Playlists Screen
import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme/colors';
import { getHighResImage } from '../utils/helpers';

const UserPlaylistsScreen = () => {
  const navigation = useNavigation();
  const { playlists, isAuthenticated } = useAuthStore();

  React.useEffect(() => {
    if (!isAuthenticated) navigation.navigate('Auth');
  }, [isAuthenticated]);

  return (
    <View style={styles.container}>
      <FlatList data={playlists} keyExtractor={(item) => item._id} numColumns={2}
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <View style={styles.iconBox}><Ionicons name="library" size={24} color="#fff" /></View>
            <View>
              <Text style={styles.title}>My Playlists</Text>
              <Text style={styles.subtitle}>{playlists.length} playlists</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={() => (
          <View style={styles.empty}>
            <Ionicons name="library-outline" size={48} color={colors.dark[400]} />
            <Text style={styles.emptyTitle}>No Playlists Yet</Text>
            <Text style={styles.emptySubtitle}>Create playlists from the full player</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const coverImage = item.songs?.length > 0 && item.songs[0]?.image
            ? getHighResImage(item.songs[0].image)
            : 'https://via.placeholder.com/500/18181b/ffffff?text=♫';
          return (
            <Pressable onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              navigation.navigate('UserPlaylistDetails', { id: item._id });
            }} style={styles.playlistCard}>
              <View style={styles.playlistImageContainer}>
                <Image source={{ uri: coverImage }} style={styles.playlistImage} />
                <View style={styles.songCountBadge}>
                  <Ionicons name="musical-notes" size={10} color="#fff" />
                  <Text style={styles.songCountText}>{item.songs?.length || 0}</Text>
                </View>
              </View>
              <Text style={styles.playlistName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.playlistDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
            </Pressable>
          );
        }}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 56, paddingBottom: 20 },
  iconBox: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '800', color: '#fff' },
  subtitle: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
  columnWrapper: { gap: 12 },
  playlistCard: { flex: 1, marginBottom: 16 },
  playlistImageContainer: { width: '100%', aspectRatio: 1, borderRadius: 16, overflow: 'hidden', marginBottom: 8, backgroundColor: colors.dark[700] },
  playlistImage: { width: '100%', height: '100%' },
  songCountBadge: { position: 'absolute', bottom: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  songCountText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  playlistName: { fontSize: 15, fontWeight: '700', color: '#fff' },
  playlistDate: { fontSize: 11, color: colors.dark[300], marginTop: 2 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  emptySubtitle: { fontSize: 13, color: colors.dark[300], textAlign: 'center', paddingHorizontal: 40 },
});

export default UserPlaylistsScreen;
