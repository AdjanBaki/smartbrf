import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Image, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAppStore } from '@/store/useAppStore';

const { width, height } = Dimensions.get('window');

export const DemoLoginScreen = () => {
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

  return (
    <LinearGradient
      colors={['rgb(255, 244, 255)', 'rgba(230,204,255,1)']}
      start={{ x: 0.1, y: 0.2 }}
      end={{ x: 0.9, y: 0.8 }}
      style={styles.root}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.logoWrapper}>
            <Image
              source={require('../../assets/brf-loggan.png')}
              resizeMode="contain"
              style={styles.logo}
            />
          </View>

          <View style={styles.bottomSection}>
            <Pressable
              onPress={handleResidentIdLogin}
              style={({ pressed }) => [
                styles.primaryButtonOuter,
                pressed && styles.primaryButtonPressed
              ]}
            >
              <LinearGradient
                colors={['#66B6F0', '#4298DD']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryButtonInner}
              >
                <Text style={styles.primaryButtonText}>Logga in med Boende ID</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={handleCredentialsLogin}
              style={({ pressed }) => [styles.linkButton, pressed && styles.linkPressed]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="person-outline" size={16} color="#2343CC" style={{ marginRight: 8 }} />
                <Text style={styles.secondaryText}>Logga in med användaruppgifter</Text>
              </View>
            </Pressable>

            <Pressable
              onPress={handleAboutApp}
              style={({ pressed }) => [styles.aboutButton, pressed && styles.linkPressed]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="information-circle-outline" size={16} color="#2343CC" style={{ marginRight: 8 }} />
                <Text style={styles.secondaryText}>Om appen</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1
  },

  safeArea: {
    flex: 1
  },

  content: {
    flex: 1,
    alignItems: 'center'
  },

  logoWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: height * 0.22
  },

  logo: {
    width: width * 1.8,
    height: width * 0.6
  },

  bottomSection: {
    position: 'absolute',
    bottom: height * 0.16,
    width: '100%',
    alignItems: 'center'
  },

  primaryButtonOuter: {
    width: width * 0.75,
    height: 54,
    borderRadius: 20,
    overflow: 'hidden'
  },

  primaryButtonInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20
  },

  primaryButtonPressed: {
    opacity: 0.9
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.1
  },

  linkButton: {
    marginTop: 34
  },

  aboutButton: {
    marginTop: 44
  },

  linkPressed: {
    opacity: 0.7
  },

  secondaryText: {
    color: '#2343CC',
    fontSize: 10,
    fontWeight: '400',
    textAlign: 'center'
  }
});
