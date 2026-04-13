// Musix Mobile — Lyrics Bottom Sheet
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { usePlayerStore } from '../store/playerStore';
import { getSyncedLyrics, getLrclibLyrics } from '../services/api';
import { colors } from '../theme/colors';
import { cleanTitle } from '../utils/helpers';

function parseSyncedLyrics(lrc) {
  if (!lrc) return [];
  const lines = lrc.split('\n');
  const parsed = [];
  for (const line of lines) {
    const match = line.match(/^\[(\d{2}):(\d{2})\.(\d{2,3})\]\s?(.*)/);
    if (match) {
      const mins = parseInt(match[1], 10);
      const secs = parseInt(match[2], 10);
      const ms = parseInt(match[3].padEnd(3, '0'), 10);
      const time = mins * 60 + secs + ms / 1000;
      const text = match[4].trim();
      if (text) parsed.push({ time, text });
    }
  }
  return parsed;
}

const LyricsBottomSheet = ({ isOpen, onClose }) => {
  const currentSong = usePlayerStore((s) => s.currentSong);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const [lyrics, setLyrics] = useState([]);
  const [plainLyrics, setPlainLyrics] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(-1);
  const scrollRef = useRef(null);
  const linePositions = useRef({});

  useEffect(() => {
    if (!currentSong?.id || !isOpen) return;
    const fetchLyrics = async () => {
      setLoading(true); setError(null); setLyrics([]); setPlainLyrics('');
      try {
        const songDuration = Math.round(duration || currentSong.moreInfo?.duration || 0);
        const title = cleanTitle(currentSong?.title || '');
        const artists = currentSong?.moreInfo?.artistMap?.primaryArtists?.map((a) => a.name).join(', ') || '';
        const album = cleanTitle(currentSong?.moreInfo?.album || '');
        let data = null;
        try { data = await getLrclibLyrics(title, artists, album, songDuration); } catch (e) { /* */ }
        if (!data?.syncedLyrics && !data?.plainLyrics) {
          try { data = await getSyncedLyrics(currentSong.id, songDuration); } catch (e) { /* */ }
        }
        if (data?.syncedLyrics) setLyrics(parseSyncedLyrics(data.syncedLyrics));
        else if (data?.plainLyrics) setPlainLyrics(data.plainLyrics);
        else setError('No lyrics available for this song');
      } catch (err) { setError('Lyrics not found'); }
      finally { setLoading(false); }
    };
    fetchLyrics();
  }, [currentSong?.id, isOpen, duration]);

  useEffect(() => {
    if (lyrics.length === 0) return;
    let idx = -1;
    for (let i = lyrics.length - 1; i >= 0; i--) {
      if (currentTime >= lyrics[i].time) { idx = i; break; }
    }
    setActiveIndex(idx);
  }, [currentTime, lyrics]);

  // Auto-scroll to active line
  useEffect(() => {
    if (activeIndex < 0 || !scrollRef.current) return;
    const yPos = linePositions.current[activeIndex];
    if (yPos !== undefined) {
      scrollRef.current.scrollTo({ y: Math.max(0, yPos - 200), animated: true });
    }
  }, [activeIndex]);

  const handleLinePress = useCallback((time) => seekTo(time), [seekTo]);

  if (!isOpen) return null;

  return (
    <Animated.View entering={SlideInDown.springify().damping(18)} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconBox}><Ionicons name="musical-notes" size={14} color="#fff" /></View>
          <View>
            <Text style={styles.headerTitle}>Lyrics</Text>
            <Text style={styles.headerSub} numberOfLines={1}>{cleanTitle(currentSong?.title || '')}</Text>
          </View>
        </View>
        <Pressable onPress={onClose} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={colors.dark[300]} />
        </Pressable>
      </View>

      {/* Body */}
      <ScrollView ref={scrollRef} style={styles.body} showsVerticalScrollIndicator={false}>
        {loading && (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.accent.primary} />
            <Text style={styles.loadingText}>Fetching lyrics...</Text>
          </View>
        )}
        {error && !loading && (
          <View style={styles.center}>
            <Ionicons name="musical-notes" size={32} color={colors.dark[400]} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        {!loading && !error && lyrics.length > 0 && (
          <View style={styles.lyricsContainer}>
            {lyrics.map((line, i) => (
              <Pressable
                key={i}
                onPress={() => handleLinePress(line.time)}
                onLayout={(e) => { linePositions.current[i] = e.nativeEvent.layout.y; }}
                style={[
                  styles.lyricLine,
                  i === activeIndex && styles.lyricLineActive,
                  i < activeIndex && styles.lyricLinePast,
                ]}
              >
                <Text style={[
                  styles.lyricText,
                  i === activeIndex && styles.lyricTextActive,
                  i < activeIndex && styles.lyricTextPast,
                ]}>{line.text}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {!loading && !error && lyrics.length === 0 && plainLyrics && (
          <Text style={styles.plainLyrics}>{plainLyrics}</Text>
        )}
      </ScrollView>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: '65%',
    backgroundColor: 'rgba(11,11,18,0.97)', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.05)',
  },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  iconBox: {
    width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.accent.primary,
  },
  headerTitle: { fontSize: 14, fontWeight: '700', color: '#fff' },
  headerSub: { fontSize: 11, color: colors.dark[300], maxWidth: 200 },
  closeBtn: { padding: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)' },
  body: { flex: 1, paddingHorizontal: 20, paddingVertical: 16 },
  center: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  loadingText: { fontSize: 13, color: colors.dark[300] },
  errorText: { fontSize: 14, color: colors.dark[300] },
  lyricsContainer: { paddingBottom: 120 },
  lyricLine: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  lyricLineActive: { backgroundColor: 'rgba(139,92,246,0.1)' },
  lyricLinePast: {},
  lyricText: { fontSize: 16, fontWeight: '500', color: colors.dark[300], lineHeight: 24 },
  lyricTextActive: { fontSize: 20, fontWeight: '700', color: '#fff' },
  lyricTextPast: { color: colors.dark[400] },
  plainLyrics: { fontSize: 15, color: colors.dark[200], lineHeight: 24, fontWeight: '500', paddingBottom: 80 },
});

export default memo(LyricsBottomSheet);
