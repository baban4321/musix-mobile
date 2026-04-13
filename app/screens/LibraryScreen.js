// Musix Mobile — Library Screen
// Hub for user's content: Liked Songs, History, Playlists, Settings, Language Selection
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useAuthStore } from '../store/authStore';
import { useSettingsStore } from '../store/settingsStore';
import { colors } from '../theme/colors';

const AVAILABLE_LANGUAGES = [
  { id: 'hindi', label: 'Hindi', emoji: '🇮🇳' },
  { id: 'english', label: 'English', emoji: '🇬🇧' },
  { id: 'telugu', label: 'Telugu', emoji: '🎵' },
  { id: 'tamil', label: 'Tamil', emoji: '🎵' },
  { id: 'punjabi', label: 'Punjabi', emoji: '🎵' },
  { id: 'marathi', label: 'Marathi', emoji: '🎵' },
  { id: 'gujarati', label: 'Gujarati', emoji: '🎵' },
  { id: 'bengali', label: 'Bengali', emoji: '🎵' },
  { id: 'kannada', label: 'Kannada', emoji: '🎵' },
  { id: 'bhojpuri', label: 'Bhojpuri', emoji: '🎵' },
  { id: 'malayalam', label: 'Malayalam', emoji: '🎵' },
  { id: 'urdu', label: 'Urdu', emoji: '🎵' },
  { id: 'haryanvi', label: 'Haryanvi', emoji: '🎵' },
  { id: 'rajasthani', label: 'Rajasthani', emoji: '🎵' },
  { id: 'odia', label: 'Odia', emoji: '🎵' },
  { id: 'assamese', label: 'Assamese', emoji: '🎵' },
];

const LibraryItem = ({ icon, iconColor, title, subtitle, gradientColors, onPress }) => (
  <Pressable onPress={onPress} style={styles.libraryItem}>
    <LinearGradient colors={gradientColors} style={styles.libraryIcon} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
      <Ionicons name={icon} size={24} color={iconColor || '#fff'} />
    </LinearGradient>
    <View style={styles.libraryInfo}>
      <Text style={styles.libraryTitle}>{title}</Text>
      {subtitle && <Text style={styles.librarySubtitle}>{subtitle}</Text>}
    </View>
    <Ionicons name="chevron-forward" size={20} color={colors.dark[400]} />
  </Pressable>
);

const LibraryScreen = () => {
  const navigation = useNavigation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const likedSongs = useAuthStore((s) => s.likedSongs);
  const playlists = useAuthStore((s) => s.playlists);
  const history = useAuthStore((s) => s.history);
  const logout = useAuthStore((s) => s.logout);
  const theme = useSettingsStore((s) => s.theme);
  const toggleTheme = useSettingsStore((s) => s.toggleTheme);
  const languages = useSettingsStore((s) => s.languages);
  const setLanguages = useSettingsStore((s) => s.setLanguages);
  const [showLangModal, setShowLangModal] = useState(false);
  const [tempLanguages, setTempLanguages] = useState(languages);

  const handleAuth = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!isAuthenticated) {
      navigation.navigate('Auth');
    }
  };

  const toggleLanguage = (langId) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTempLanguages((prev) => {
      if (prev.includes(langId)) {
        if (prev.length <= 1) return prev; // must have at least 1
        return prev.filter((l) => l !== langId);
      }
      return [...prev, langId];
    });
  };

  const saveLangs = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLanguages(tempLanguages);
    setShowLangModal(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Your Library</Text>

        {/* User Profile */}
        {isAuthenticated ? (
          <Pressable onPress={handleAuth} style={styles.profileCard}>
            <LinearGradient
              colors={[colors.accent.primary, colors.accent.pink]}
              style={styles.profileAvatar}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Text style={styles.profileInitial}>
                {(user?.name || 'U')[0].toUpperCase()}
              </Text>
            </LinearGradient>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || 'User'}</Text>
              <Text style={styles.profileEmail}>{user?.email || ''}</Text>
            </View>
          </Pressable>
        ) : (
          <Pressable onPress={handleAuth} style={styles.loginCard}>
            <LinearGradient
              colors={[colors.accent.primary, colors.accent.pink]}
              style={styles.loginGradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Ionicons name="person-circle-outline" size={40} color="#fff" />
              <View style={styles.loginInfo}>
                <Text style={styles.loginTitle}>Sign in to Musix</Text>
                <Text style={styles.loginSubtitle}>Save songs, create playlists, and more</Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color="rgba(255,255,255,0.7)" />
            </LinearGradient>
          </Pressable>
        )}

        {/* Library items */}
        <View style={styles.libraryList}>
          <LibraryItem
            icon="heart"
            gradientColors={['#ec4899', '#f43f5e']}
            title="Liked Songs"
            subtitle={`${likedSongs.length} songs`}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!isAuthenticated) { navigation.navigate('Auth'); return; }
              navigation.navigate('LikedSongs');
            }}
          />

          <LibraryItem
            icon="time"
            gradientColors={['#8b5cf6', '#6366f1']}
            title="Listening History"
            subtitle={`${history.length} played`}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!isAuthenticated) { navigation.navigate('Auth'); return; }
              navigation.navigate('ListeningHistory');
            }}
          />

          <LibraryItem
            icon="library"
            gradientColors={['#6366f1', '#8b5cf6']}
            title="My Playlists"
            subtitle={`${playlists.length} playlists`}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!isAuthenticated) { navigation.navigate('Auth'); return; }
              navigation.navigate('UserPlaylists');
            }}
          />
        </View>

        {/* Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsSectionTitle}>Settings</Text>

          {/* Language Selection */}
          <Pressable onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setTempLanguages(languages);
            setShowLangModal(true);
          }} style={styles.settingItem}>
            <Ionicons name="language-outline" size={22} color={colors.dark[300]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.settingText}>Music Languages</Text>
              <Text style={styles.settingSubtext}>
                {languages.map((l) => l.charAt(0).toUpperCase() + l.slice(1)).join(', ')}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.dark[400]} />
          </Pressable>

          {/* Dark Mode */}
          <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleTheme(); }} style={styles.settingItem}>
            <Ionicons name={theme === 'dark' ? 'moon' : 'sunny'} size={22} color={colors.dark[300]} />
            <Text style={styles.settingText}>Dark Mode</Text>
            <View style={[styles.toggle, theme === 'dark' && styles.toggleActive]}>
              <View style={[styles.toggleDot, theme === 'dark' && styles.toggleDotActive]} />
            </View>
          </Pressable>

          {isAuthenticated && (
            <Pressable onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); logout(); }} style={styles.settingItem}>
              <Ionicons name="log-out-outline" size={22} color={colors.error} />
              <Text style={[styles.settingText, { color: colors.error }]}>Sign Out</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal visible={showLangModal} animationType="slide" transparent statusBarTranslucent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Music Languages</Text>
              <Text style={styles.modalSubtitle}>Select the languages you want to see music in</Text>
              <Pressable onPress={() => setShowLangModal(false)} style={styles.modalClose}>
                <Ionicons name="close" size={24} color="#fff" />
              </Pressable>
            </View>

            {/* Language chips */}
            <ScrollView style={styles.langScroll} contentContainerStyle={styles.langGrid} showsVerticalScrollIndicator={false}>
              {AVAILABLE_LANGUAGES.map((lang) => {
                const isSelected = tempLanguages.includes(lang.id);
                return (
                  <Pressable
                    key={lang.id}
                    onPress={() => toggleLanguage(lang.id)}
                    style={[styles.langChip, isSelected && styles.langChipActive]}
                  >
                    <Text style={styles.langEmoji}>{lang.emoji}</Text>
                    <Text style={[styles.langLabel, isSelected && styles.langLabelActive]}>{lang.label}</Text>
                    {isSelected && (
                      <View style={styles.langCheck}>
                        <Ionicons name="checkmark" size={14} color="#fff" />
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Save button */}
            <Pressable onPress={saveLangs} style={styles.saveLangBtn}>
              <LinearGradient
                colors={[colors.accent.primary, colors.accent.pink]}
                style={styles.saveLangGradient}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={styles.saveLangText}>Save ({tempLanguages.length} selected)</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  scrollContent: { paddingTop: 56, paddingBottom: 160, paddingHorizontal: 16 },
  pageTitle: { fontSize: 30, fontWeight: '800', color: '#fff', marginBottom: 24 },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16,
    backgroundColor: colors.dark[800], borderRadius: 20, marginBottom: 28,
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.05)',
  },
  profileAvatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  profileInitial: { fontSize: 22, fontWeight: '800', color: '#fff' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '700', color: '#fff' },
  profileEmail: { fontSize: 13, color: colors.dark[300], marginTop: 2 },
  loginCard: { marginBottom: 28, borderRadius: 20, overflow: 'hidden' },
  loginGradient: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 20 },
  loginInfo: { flex: 1 },
  loginTitle: { fontSize: 18, fontWeight: '700', color: '#fff' },
  loginSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  libraryList: { gap: 4, marginBottom: 32 },
  libraryItem: {
    flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14,
    paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  libraryIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  libraryInfo: { flex: 1 },
  libraryTitle: { fontSize: 16, fontWeight: '600', color: '#fff' },
  librarySubtitle: { fontSize: 12, color: colors.dark[300], marginTop: 2 },
  settingsSection: { gap: 4 },
  settingsSectionTitle: { fontSize: 13, fontWeight: '700', color: colors.dark[400], textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },
  settingItem: {
    flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14,
    paddingHorizontal: 4, borderBottomWidth: 0.5, borderBottomColor: 'rgba(255,255,255,0.03)',
  },
  settingText: { flex: 1, fontSize: 15, fontWeight: '500', color: '#fff' },
  settingSubtext: { fontSize: 11, color: colors.dark[400], marginTop: 2 },
  toggle: {
    width: 44, height: 24, borderRadius: 12, backgroundColor: colors.dark[600],
    justifyContent: 'center', padding: 2,
  },
  toggleActive: { backgroundColor: colors.accent.primary },
  toggleDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  toggleDotActive: { alignSelf: 'flex-end' },

  // Language Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.dark[800], borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 24, maxHeight: '80%',
    borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.05)',
  },
  modalHeader: { marginBottom: 20, position: 'relative' },
  modalTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  modalSubtitle: { fontSize: 13, color: colors.dark[300], marginTop: 4 },
  modalClose: { position: 'absolute', top: 0, right: 0, padding: 4 },
  langScroll: { maxHeight: 400 },
  langGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 16,
  },
  langChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1.5, borderColor: 'transparent',
  },
  langChipActive: {
    borderColor: colors.accent.primary,
    backgroundColor: 'rgba(139,92,246,0.12)',
  },
  langEmoji: { fontSize: 18 },
  langLabel: { fontSize: 14, fontWeight: '600', color: colors.dark[300] },
  langLabelActive: { color: '#fff' },
  langCheck: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: colors.accent.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  saveLangBtn: { borderRadius: 16, overflow: 'hidden', marginTop: 8 },
  saveLangGradient: { paddingVertical: 16, alignItems: 'center' },
  saveLangText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});

export default LibraryScreen;
