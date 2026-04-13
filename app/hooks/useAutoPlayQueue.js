// Musix Mobile — useAutoPlayQueue Hook
// Dynamically refills queue when running low
import { useEffect, useRef, useCallback } from 'react';
import { usePlayerStore } from '../store/playerStore';
import { fetchRecommendations } from '../services/autoplayEngine';

export const useAutoPlayQueue = () => {
  const currentSong = usePlayerStore((s) => s.currentSong);
  const queue = usePlayerStore((s) => s.queue);
  const queueIndex = usePlayerStore((s) => s.queueIndex);
  const history = usePlayerStore((s) => s.history);
  const addToHistory = usePlayerStore((s) => s.addToHistory);
  const isFetchingRef = useRef(false);

  const getPrimaryArtistId = (song) => {
    if (song?.moreInfo?.artistMap?.primaryArtists?.length > 0) {
      return song.moreInfo.artistMap.primaryArtists[0].id;
    }
    return null;
  };

  const refillQueue = useCallback(async () => {
    if (isFetchingRef.current || !currentSong) return;

    const remainingTracks = queue.length - 1 - queueIndex;
    if (remainingTracks >= 5) return;

    isFetchingRef.current = true;
    try {
      const recommendations = await fetchRecommendations(currentSong, history);
      if (recommendations && recommendations.length > 0) {
        const existingIds = new Set(queue.map((s) => s.id));
        const newSongs = recommendations.filter((s) => !existingIds.has(s.id));

        if (newSongs.length > 0) {
          usePlayerStore.setState((state) => ({
            queue: [...state.queue, ...newSongs],
          }));
        }
      }
    } catch (err) {
      console.error('Failed to refill autoplay queue:', err);
    } finally {
      isFetchingRef.current = false;
    }
  }, [currentSong, queue, queueIndex, history]);

  // Track history on song change
  useEffect(() => {
    if (currentSong) {
      const artistId = getPrimaryArtistId(currentSong);
      addToHistory({
        songId: currentSong.id,
        artistId,
        language: currentSong.language || 'unknown',
        timestamp: Date.now(),
      });
    }
  }, [currentSong?.id]);

  // Trigger refill when queue gets small
  useEffect(() => {
    refillQueue();
  }, [queueIndex, queue.length, refillQueue]);

  return { refillQueue };
};
