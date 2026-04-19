import { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

import { useAppStore } from '@/store/useAppStore';
import { colors } from '@/constants/theme';

const DEMO_USERS = [
  { label: 'Fredrik', sub: 'Solglimten · boende', email: 'fredrik@brf.se', password: 'fredrik1' },
  { label: 'Anna', sub: 'Norrglimten · styrelse', email: 'anna.norr@brf.se', password: 'anna1234' },
  { label: 'Erik', sub: 'Norrglimten · boende', email: 'erik.norr@brf.se', password: 'erik1234' },
  { label: 'Lisa', sub: 'Norrglimten · boende', email: 'lisa.norr@brf.se', password: 'lisa1234' },
  { label: 'Björn', sub: 'Söderglimten · boende', email: 'bjorn.soder@brf.se', password: 'bjorn1234' },
  { label: 'Carla', sub: 'Västerglimten · boende', email: 'carla.vaster@brf.se', password: 'carla1234' },
];

const { width, height } = Dimensions.get('window');

export const LoginScreen = () => {
  const signIn = useAppStore((s) => s.signIn);
  const loading = useAppStore((s) => s.loading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    try {
      await signIn(demoEmail, demoPassword);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Inloggning misslyckades.');
    }
  };

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Fyll i e-post och lösenord.');
      return;
    }
    setError(null);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Inloggning misslyckades.');
    }
  };

  return (
    <LinearGradient
      colors={['rgb(255, 244, 255)', 'rgba(230,204,255,1)']}
      start={{ x: 0.1, y: 0.2 }}
      end={{ x: 0.9, y: 0.8 }}
      style={styles.root}
    >
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.content}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {/* Logo */}
          <View style={styles.logoWrapper}>
            <Image
              source={require('../../assets/brf-loggan.png')}
              resizeMode="contain"
              style={styles.logo}
            />
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* E-post */}
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="E-postadress"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Lösenord */}
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.textSecondary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Lösenord"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.eyeButton}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* Felmeddelande */}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            {/* Logga in-knapp */}
            <Pressable
              onPress={handleSignIn}
              disabled={loading}
              style={({ pressed }) => [styles.primaryButtonOuter, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={['#66B6F0', '#4298DD']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryButtonInner}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Logga in</Text>
                )}
              </LinearGradient>
            </Pressable>

            {/* Demo-genvägar */}
            <Pressable onPress={() => setShowDemo((v) => !v)} style={styles.demoToggle}>
              <Ionicons name="flash-outline" size={13} color={colors.textSecondary} />
              <Text style={styles.demoToggleText}>Demo-konton</Text>
              <Ionicons
                name={showDemo ? 'chevron-up' : 'chevron-down'}
                size={13}
                color={colors.textSecondary}
              />
            </Pressable>

            {showDemo && (
              <View style={styles.demoPanel}>
                {DEMO_USERS.map((u) => (
                  <Pressable
                    key={u.email}
                    onPress={() => handleDemoLogin(u.email, u.password)}
                    disabled={loading}
                    style={({ pressed }) => [styles.demoChip, pressed && styles.pressed]}
                  >
                    <Text style={styles.demoChipName}>{u.label}</Text>
                    <Text style={styles.demoChipSub}>{u.sub}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  content: { flex: 1, alignItems: 'center' },

  logoWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: height * 0.18,
  },
  logo: {
    width: width * 1.8,
    height: width * 0.6,
  },

  form: {
    position: 'absolute',
    bottom: height * 0.05,
    width: width * 0.82,
    gap: 12,
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  eyeButton: {
    padding: 4,
  },

  errorText: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
    marginTop: -4,
  },

  primaryButtonOuter: {
    height: 54,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 4,
  },
  primaryButtonInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  pressed: { opacity: 0.88 },

  demoToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 6,
    opacity: 0.6,
  },
  demoToggleText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  demoPanel: {
    gap: 8,
  },
  demoChip: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  demoChipName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  demoChipSub: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
