import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { useAppStore } from '@/store/useAppStore';

const { height: screenHeight } = Dimensions.get('window');

const LOGO_WIDTH = 241;
const LOGO_HEIGHT = 58;
const PRIMARY_BUTTON_WIDTH = 207;
const PRIMARY_BUTTON_HEIGHT = 25;

type ActionLinkProps = {
  iconName: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
};

const ActionLink = ({ iconName, label, onPress }: ActionLinkProps) => {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.actionLinkRow, pressed && styles.pressed]}>
      <Ionicons name={iconName} size={12} color='#66ADEE' />
      <Text style={styles.secondaryLinkText}>{label}</Text>
    </Pressable>
  );
};

export const LoginStartScreen = () => {
  const signIn = useAppStore((state) => state.signIn);
  const profiles = useAppStore((state) => state.profiles);

  const handleResidentIdLogin = () => {
    const annaProfile =
      profiles.find((profile) => profile.id == 'profile_anna') ??
      profiles.find((profile) => profile.fullName == 'Anna Svensson') ??
      profiles[0];

    if (annaProfile) {
      signIn(annaProfile.id);
      console.log('handleResidentIdLogin', annaProfile.id);
      return;
    }

    console.log('handleResidentIdLogin: no demo profile found');
  };

  const handleCredentialsLogin = () => {
    console.log('handleCredentialsLogin');
  };

  const handleAboutApp = () => {
    console.log('handleAboutApp');
  };

  const logoTopOffset = Math.max(92, Math.min(170, Math.round(screenHeight * 0.24)));
  const logoToActionsGap = Math.max(210, Math.min(340, Math.round(screenHeight * 0.30)));

  return (
    <LinearGradient
      colors={['#F8FAFD', '#EEF2F8', '#ECEBFA']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.screen}>
          <View style={[styles.logoSection, { marginTop: logoTopOffset }]}>
            <Image
              source={require('../../assets/brf-loggan.png')}
              style={styles.logo}
              resizeMode='contain'
            />
          </View>

          <View style={[styles.primaryActionSection, { marginTop: logoToActionsGap }]}>
            <Pressable
              onPress={handleResidentIdLogin}
              style={({ pressed }) => [styles.primaryButtonShell, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={['#67B4ED', '#4198D7']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Logga in med Boende ID</Text>
              </LinearGradient>
            </Pressable>
          </View>

          <View style={styles.secondaryLinksSection}>
            <ActionLink
              iconName='key'
              label='Logga in med användaruppgifter'
              onPress={handleCredentialsLogin}
            />
            <ActionLink iconName='information-circle' label='Om appen' onPress={handleAboutApp} />
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1
  },
  safeArea: {
    flex: 1
  },
  screen: {
    flex: 1,
    alignItems: 'center'
  },
  logoSection: {
    width: '100%',
    alignItems: 'center'
  },
  logo: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT
  },
  primaryActionSection: {
    width: '100%',
    alignItems: 'center'
  },
  primaryButtonShell: {
    width: PRIMARY_BUTTON_WIDTH,
    height: PRIMARY_BUTTON_HEIGHT,
    borderRadius: 10,
    overflow: 'hidden'
  },
  primaryButton: {
    width: PRIMARY_BUTTON_WIDTH,
    height: PRIMARY_BUTTON_HEIGHT,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 14
  },
  secondaryLinksSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 16
  },
  actionLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10
  },
  secondaryLinkText: {
    color: '#1A36C1',
    fontSize: 8,
    fontWeight: '500',
    lineHeight: 10
  },
  pressed: {
    opacity: 0.75
  }
});
