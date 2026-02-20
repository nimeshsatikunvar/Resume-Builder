import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';

const BACKEND_URL = Platform.OS === 'web' 
  ? '' 
  : Constants.expoConfig?.extra?.backendUrl || 'http://localhost:8001';

export default function LoginScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLinkedInLogin = async () => {
    setLoading(true);
    try {
      if (Platform.OS === 'web') {
        // Web: Redirect to LinkedIn OAuth
        const redirectUri = encodeURIComponent(window.location.origin + '/auth/linkedin/callback');
        const clientId = process.env.EXPO_PUBLIC_LINKEDIN_CLIENT_ID || Constants.expoConfig?.extra?.linkedinClientId;
        
        if (!clientId) {
          Alert.alert('Error', 'LinkedIn client ID not configured');
          setLoading(false);
          return;
        }
        
        const scope = 'openid profile email';
        const state = Math.random().toString(36).substring(7);
        
        // Store state for verification
        sessionStorage.setItem('linkedin_oauth_state', state);
        
        const authUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;
        window.location.href = authUrl;
      } else {
        // Native: Show message or implement native OAuth
        Alert.alert(
          'LinkedIn Login',
          'LinkedIn OAuth is currently available on web only. Please use the web version or skip to continue.',
          [
            { text: 'OK' },
            { text: 'Skip', onPress: () => router.replace('/(tabs)') }
          ]
        );
        setLoading(false);
      }
    } catch (error) {
      console.error('LinkedIn login error:', error);
      Alert.alert('Error', 'Failed to initiate LinkedIn login');
      setLoading(false);
    }
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="briefcase" size={80} color="#007AFF" />
        </View>
        
        <Text style={styles.title}>Resume Builder</Text>
        <Text style={styles.subtitle}>
          Connect with LinkedIn to auto-import your profile
        </Text>
        
        <TouchableOpacity
          style={[styles.button, styles.linkedinButton, loading && styles.buttonDisabled]}
          onPress={handleLinkedInLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="logo-linkedin" size={24} color="#fff" />
              <Text style={styles.buttonText}>Continue with LinkedIn</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity
          style={[styles.button, styles.skipButton]}
          onPress={handleSkip}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-forward" size={20} color="#007AFF" />
          <Text style={styles.skipButtonText}>Continue without LinkedIn</Text>
        </TouchableOpacity>
        
        <Text style={styles.footer}>
          Your data is stored locally on your device
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 48,
    paddingHorizontal: 32,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
    minWidth: 280,
    gap: 12,
  },
  linkedinButton: {
    backgroundColor: '#0077B5',
  },
  skipButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#007AFF',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  skipButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E5EA',
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  footer: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 32,
    paddingHorizontal: 48,
    fontStyle: 'italic',
  },
});
