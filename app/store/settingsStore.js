// Musix Mobile — Settings Store
// Manages language preferences and theme
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'musix-settings';

export const useSettingsStore = create((set, get) => ({
  languages: ['hindi', 'english', 'telugu'],
  theme: 'dark', // 'dark' | 'light'
  _hydrated: false,

  setLanguages: (langs) => {
    set({ languages: langs });
    get()._persist();
  },

  setTheme: (theme) => {
    set({ theme });
    get()._persist();
  },

  toggleTheme: () => {
    const newTheme = get().theme === 'dark' ? 'light' : 'dark';
    set({ theme: newTheme });
    get()._persist();
  },

  // Persist to AsyncStorage
  _persist: async () => {
    try {
      const { languages, theme } = get();
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ languages, theme }));
    } catch (e) {
      console.warn('Failed to persist settings:', e);
    }
  },

  // Hydrate from AsyncStorage on app start
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        set({
          languages: data.languages || ['hindi', 'english', 'telugu'],
          theme: data.theme || 'dark',
          _hydrated: true,
        });
      } else {
        set({ _hydrated: true });
      }
    } catch (e) {
      console.warn('Failed to hydrate settings:', e);
      set({ _hydrated: true });
    }
  },
}));
