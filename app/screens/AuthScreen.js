// Musix Mobile — Auth Screen (Login / Register)
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView,
  Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme/colors';

const AuthScreen = () => {
  const navigation = useNavigation();
  const { login, register } = useAuthStore();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) { setError('Please fill all fields'); return; }
    if (!isLogin && !name.trim()) { setError('Please enter your name'); return; }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);
    setError('');

    const result = isLogin
      ? await login(email.trim(), password)
      : await register(name.trim(), email.trim(), password);

    setLoading(false);

    if (result.success) {
      navigation.goBack();
    } else {
      setError(result.error || 'Something went wrong');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Close button */}
          <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={28} color="#fff" />
          </Pressable>

          {/* Logo */}
          <LinearGradient colors={[colors.accent.primary, colors.accent.pink]} style={styles.logo} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Ionicons name="musical-notes" size={40} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>{isLogin ? 'Welcome Back' : 'Create Account'}</Text>
          <Text style={styles.subtitle}>
            {isLogin ? 'Sign in to access your music' : 'Join Musix to save your favorites'}
          </Text>

          {/* Form */}
          <View style={styles.form}>
            {!isLogin && (
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color={colors.dark[400]} />
                <TextInput
                  style={styles.input}
                  placeholder="Full Name"
                  placeholderTextColor={colors.dark[400]}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                />
              </View>
            )}

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.dark[400]} />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                placeholderTextColor={colors.dark[400]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.dark[400]} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={colors.dark[400]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.dark[400]} />
              </Pressable>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable onPress={handleSubmit} disabled={loading} style={styles.submitBtn}>
              <LinearGradient colors={[colors.accent.primary, colors.accent.pink]} style={styles.submitGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitText}>{isLogin ? 'Sign In' : 'Create Account'}</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Pressable onPress={() => { setIsLogin(!isLogin); setError(''); }} style={styles.switchBtn}>
              <Text style={styles.switchText}>
                {isLogin ? "Don't have an account? " : 'Already have an account? '}
                <Text style={styles.switchHighlight}>{isLogin ? 'Sign Up' : 'Sign In'}</Text>
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.dark[900] },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 40 },
  closeBtn: { position: 'absolute', top: 50, right: 0, padding: 8 },
  logo: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: colors.dark[300], textAlign: 'center', marginBottom: 36 },
  form: { gap: 16 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.dark[800],
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)',
  },
  input: { flex: 1, fontSize: 15, color: '#fff', fontWeight: '500' },
  error: { color: colors.error, fontSize: 13, textAlign: 'center', fontWeight: '500' },
  submitBtn: { borderRadius: 16, overflow: 'hidden', marginTop: 8 },
  submitGradient: { paddingVertical: 18, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  switchBtn: { alignItems: 'center', paddingVertical: 12 },
  switchText: { fontSize: 14, color: colors.dark[300] },
  switchHighlight: { color: colors.accent.primary, fontWeight: '700' },
});

export default AuthScreen;
