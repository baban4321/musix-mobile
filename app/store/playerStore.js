// Musix Mobile — Player Store
// Uses expo-av Audio.Sound for playback (replaces HTML <audio>)
// Separated: audioState (playing, time) vs uiState (expanded, animations)
import { create } from 'zustand';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSongDetails } from '../services/api';
import { getBestAudioUrl } from '../utils/decrypt';
import { useAuthStore } from './authStore';
import { extractImageUrl, extractSongTitle, extractArtist } from '../utils/helpers';

const QUEUE_STORAGE_KEY = 'musix_queue';
const LAST_SONG_KEY = 'musix_last_song';

// Extract audio URL from song data
function extractAudioUrl(song) {
  if (song?.type === 'episode') {
    const directUrl = song.downloadUrl || song.download_url;
    if (directUrl) return directUrl;
  }
  if (!song?.moreInfo) return '';
  const encrypted =
    song.moreInfo.encryptedMediaUrl ||
    song.moreInfo.encrypted_media_url ||
    song.more_info?.encrypted_media_url;
  if (encrypted) {
    const url = getBestAudioUrl(encrypted);
    if (url) return url;
  }
  return '';
}

// Configure audio mode for background playback
let audioModeConfigured = false;
async function ensureAudioMode() {
  if (audioModeConfigured) return;
  try {
    await Audio.setAudioModeAsync({
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    audioModeConfigured = true;
  } catch (e) {
    console.error('Failed to set audio mode:', e);
  }
}

export const usePlayerStore = create((set, get) => ({
  // === Audio State ===
  currentSong: null,
  audioUrl: null,
  isPlaying: false,
  isLoading: false,
  error: null,
  duration: 0,
  currentTime: 0,
  volume: 1.0,
  soundObject: null, // expo-av Audio.Sound instance

  // === Queue State ===
  queue: [],
  queueIndex: -1,
  history: [], // In-memory playback history for autoplay

  // === UI State (separated per requirement) ===
  isPlayerExpanded: false,
  isLyricsOpen: false,

  // === UI Actions ===
  setPlayerExpanded: (val) => set({ isPlayerExpanded: val }),
  togglePlayerExpanded: () => set((s) => ({ isPlayerExpanded: !s.isPlayerExpanded })),
  setLyricsOpen: (val) => set({ isLyricsOpen: val }),

  // === History (in-memory for autoplay) ===
  addToHistory: (song) =>
    set((state) => ({
      history: [song, ...state.history.filter((s) => s.id !== song.id)].slice(0, 50),
    })),

  // === Core Playback ===
  playSong: async (songData) => {
    set({ isLoading: true, error: null });
    try {
      await ensureAudioMode();

      let song = songData;
      let audioUrl = '';

      // Skip non-playable types
      if (song.type && song.type !== 'song' && song.type !== 'episode') {
        set({ isLoading: false });
        return;
      }

      // Try decrypting from existing data
      audioUrl = extractAudioUrl(song);

      // If no URL, fetch fresh song details
      if (!audioUrl && song.id) {
        try {
          const res = await getSongDetails(song.id);
          const songs = res?.songs || res?.data?.songs || [];
          if (songs.length > 0) {
            song = songs[0];
            audioUrl = extractAudioUrl(song);
          }
        } catch (fetchErr) {
          console.error('Failed to fetch song details:', fetchErr);
        }
      }

      if (!audioUrl) {
        console.error('No audio URL for:', song.title, song.id);
        set({ isLoading: false, error: 'Could not get audio URL' });
        // Try skipping to next song
        const { queue, queueIndex } = get();
        if (queueIndex < queue.length - 1) {
          setTimeout(() => get().nextSong(), 500);
        }
        return;
      }

      // Unload previous sound
      const prevSound = get().soundObject;
      if (prevSound) {
        try {
          await prevSound.unloadAsync();
        } catch (e) {
          // ignore
        }
      }

      // Create new sound
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        {
          shouldPlay: true,
          volume: get().volume,
          progressUpdateIntervalMillis: 500,
        },
        get()._onPlaybackStatusUpdate
      );

      // Save to backend history
      try {
        useAuthStore.getState().saveHistory(song);
      } catch (e) {
        // don't block playback for history save failure
      }

      // Persist last played song
      try {
        await AsyncStorage.setItem(LAST_SONG_KEY, JSON.stringify({ song, audioUrl }));
      } catch (e) {
        // non-critical
      }

      set({
        currentSong: song,
        audioUrl,
        soundObject: sound,
        isPlaying: true,
        isLoading: false,
        currentTime: 0,
        error: null,
      });
    } catch (err) {
      console.error('Playback failed:', err);
      set({ isLoading: false, error: err.message });
      // Auto-skip on error
      const { queue, queueIndex } = get();
      if (queueIndex < queue.length - 1) {
        setTimeout(() => get().nextSong(), 1000);
      }
    }
  },

  // Playback status callback from expo-av
  _onPlaybackStatusUpdate: (status) => {
    if (!status.isLoaded) {
      if (status.error) {
        console.error('Playback error:', status.error);
        set({ error: status.error, isPlaying: false });
      }
      return;
    }

    set({
      currentTime: status.positionMillis / 1000,
      duration: status.durationMillis ? status.durationMillis / 1000 : 0,
      isPlaying: status.isPlaying,
    });

    // Auto-advance when song ends
    if (status.didJustFinish && !status.isLooping) {
      const { queue, queueIndex } = usePlayerStore.getState();
      if (queueIndex < queue.length - 1) {
        usePlayerStore.getState().nextSong();
      } else {
        set({ isPlaying: false });
      }
    }
  },

  togglePlay: async () => {
    const { soundObject, isPlaying } = get();
    if (!soundObject) return;
    try {
      if (isPlaying) {
        await soundObject.pauseAsync();
      } else {
        await soundObject.playAsync();
      }
    } catch (e) {
      console.error('Toggle play error:', e);
    }
  },

  nextSong: async () => {
    const { queue, queueIndex } = get();
    if (queueIndex < queue.length - 1) {
      await get().playFromQueue(queueIndex + 1);
    }
  },

  prevSong: async () => {
    const { queue, queueIndex, currentTime } = get();
    // If more than 3s in, restart current song
    if (currentTime > 3) {
      const sound = get().soundObject;
      if (sound) {
        try {
          await sound.setPositionAsync(0);
          set({ currentTime: 0 });
        } catch (e) {
          console.error('Seek error:', e);
        }
      }
      return;
    }
    if (queueIndex > 0) {
      await get().playFromQueue(queueIndex - 1);
    }
  },

  seekTo: async (timeInSeconds) => {
    const sound = get().soundObject;
    if (sound) {
      try {
        await sound.setPositionAsync(timeInSeconds * 1000);
        set({ currentTime: timeInSeconds });
      } catch (e) {
        console.error('Seek error:', e);
      }
    }
  },

  setVolume: async (vol) => {
    const sound = get().soundObject;
    if (sound) {
      try {
        await sound.setVolumeAsync(vol);
      } catch (e) {
        // ignore
      }
    }
    set({ volume: vol });
  },

  // === Queue Management ===
  playFromQueue: async (index) => {
    const { queue } = get();
    if (index >= 0 && index < queue.length) {
      set({ queueIndex: index });
      await get().playSong(queue[index]);
    }
  },

  setQueue: (songs, startIndex = 0) => {
    set({ queue: songs, queueIndex: startIndex });
    // Persist queue
    get()._persistQueue();
  },

  _persistQueue: async () => {
    try {
      const { queue, queueIndex } = get();
      // Only save IDs to keep storage small
      const queueIds = queue.map((s) => s.id);
      await AsyncStorage.setItem(
        QUEUE_STORAGE_KEY,
        JSON.stringify({ queueIds, queueIndex })
      );
    } catch (e) {
      // non-critical
    }
  },

  // === Cleanup ===
  cleanup: async () => {
    const sound = get().soundObject;
    if (sound) {
      try {
        await sound.unloadAsync();
      } catch (e) {
        // ignore
      }
    }
    set({ soundObject: null, isPlaying: false });
  },
}));
