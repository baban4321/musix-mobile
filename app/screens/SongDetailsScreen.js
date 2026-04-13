// Musix Mobile — Song Details Screen (placeholder — navigates to player)
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { getSongDetails } from '../services/api';
import { usePlayerStore } from '../store/playerStore';
import { colors } from '../theme/colors';

const SongDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const playSong = usePlayerStore((s) => s.playSong);

  useEffect(() => {
    (async () => {
      try {
        const res = await getSongDetails(id);
        const songs = res?.songs || [];
        if (songs.length > 0) {
          await playSong(songs[0]);
          navigation.navigate('FullPlayer');
        } else {
          navigation.goBack();
        }
      } catch {
        navigation.goBack();
      }
    })();
  }, [id]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent.primary} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900], alignItems: 'center', justifyContent: 'center' },
});

export default SongDetailsScreen;
