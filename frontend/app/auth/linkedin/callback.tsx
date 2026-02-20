import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKEND_URL = Platform.OS === 'web' 
  ? '/api' 
  : Constants.expoConfig?.extra?.backendUrl || 'http://localhost:8001/api';

export default function LinkedInCallback() {
  const router = useRouter();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processCallback = async () => {
      try {
        // Get authorization code from URL
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        const state = urlParams.get('state');
        const error = urlParams.get('error');

        if (error) {
          console.error('LinkedIn OAuth error:', error);
          router.replace('/auth/linkedin/login');
          return;
        }

        if (!code) {
          console.error('No authorization code received');
          router.replace('/auth/linkedin/login');
          return;
        }

        // Verify state
        const savedState = sessionStorage.getItem('linkedin_oauth_state');
        if (state !== savedState) {
          console.error('State mismatch - possible CSRF attack');
          router.replace('/auth/linkedin/login');
          return;
        }

        // Exchange code for access token via backend
        const response = await fetch(`${BACKEND_URL}/linkedin/callback`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            code,
            redirect_uri: window.location.origin + '/auth/linkedin/callback'
          }),
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to exchange authorization code');
        }

        const data = await response.json();
        
        // Store user data and navigate to upload screen
        sessionStorage.setItem('linkedin_user', JSON.stringify(data.user));
        router.replace('/upload-resume');
      } catch (error) {
        console.error('LinkedIn callback error:', error);
        router.replace('/auth/linkedin/login');
      }
    };

    processCallback();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#0077B5" />
      <Text style={styles.text}>Connecting to LinkedIn...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
