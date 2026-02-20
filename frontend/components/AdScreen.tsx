import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface AdScreenProps {
  visible: boolean;
  type: 'ats' | 'download';
  onComplete: () => void;
  duration?: number; // Duration in seconds, default 10
}

const AD_CONTENT = {
  ats: {
    title: 'Analyzing Your Resume',
    subtitle: 'AI-Powered ATS Score',
    description: 'Our advanced AI is scanning your resume for ATS compatibility...',
    icon: 'sparkles',
    gradient: ['#667eea', '#764ba2'],
    steps: [
      'Parsing document structure...',
      'Extracting keywords...',
      'Analyzing formatting...',
      'Calculating ATS compatibility...',
      'Generating recommendations...',
    ],
  },
  download: {
    title: 'Preparing Your PDF',
    subtitle: 'Professional Export',
    description: 'Creating your professionally formatted resume...',
    icon: 'document-text',
    gradient: ['#11998e', '#38ef7d'],
    steps: [
      'Compiling resume data...',
      'Applying professional template...',
      'Optimizing layout...',
      'Generating PDF document...',
      'Finalizing export...',
    ],
  },
};

export default function AdScreen({ visible, type, onComplete, duration = 10 }: AdScreenProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [stepFade] = useState(new Animated.Value(1));

  const content = AD_CONTENT[type];

  useEffect(() => {
    if (visible) {
      setTimeLeft(duration);
      setCurrentStep(0);
      progress.setValue(0);
      fadeAnim.setValue(0);

      // Fade in animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      // Progress bar animation
      Animated.timing(progress, {
        toValue: 1,
        duration: duration * 1000,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, duration]);

  useEffect(() => {
    if (!visible) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [visible, onComplete]);

  useEffect(() => {
    if (!visible) return;

    // Change step every 2 seconds
    const stepTimer = setInterval(() => {
      setCurrentStep((prev) => {
        const next = (prev + 1) % content.steps.length;
        // Fade animation for step change
        Animated.sequence([
          Animated.timing(stepFade, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(stepFade, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();
        return next;
      });
    }, 2000);

    return () => clearInterval(stepTimer);
  }, [visible]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      statusBarTranslucent
    >
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <LinearGradient
          colors={content.gradient as [string, string]}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.content}>
            {/* Icon with pulse animation */}
            <View style={styles.iconContainer}>
              <Ionicons name={content.icon as any} size={80} color="#fff" />
            </View>

            {/* Title */}
            <Text style={styles.title}>{content.title}</Text>
            <Text style={styles.subtitle}>{content.subtitle}</Text>

            {/* Current Step */}
            <Animated.View style={[styles.stepContainer, { opacity: stepFade }]}>
              <Ionicons name="checkmark-circle" size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.stepText}>{content.steps[currentStep]}</Text>
            </Animated.View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
              <View style={styles.progressBackground}>
                <Animated.View
                  style={[
                    styles.progressBar,
                    { width: progressWidth },
                  ]}
                />
              </View>
              <Text style={styles.timeText}>{timeLeft}s</Text>
            </View>

            {/* Ad placeholder */}
            <View style={styles.adPlaceholder}>
              <Text style={styles.adLabel}>ADVERTISEMENT</Text>
              <View style={styles.adContent}>
                <Ionicons name="megaphone" size={40} color="rgba(255,255,255,0.3)" />
                <Text style={styles.adText}>Premium: Remove Ads</Text>
                <Text style={styles.adSubtext}>Upgrade for instant exports</Text>
              </View>
            </View>

            {/* Description */}
            <Text style={styles.description}>{content.description}</Text>
          </View>
        </LinearGradient>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  gradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: width * 0.9,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 24,
    textAlign: 'center',
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 32,
    gap: 8,
  },
  stepText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  progressContainer: {
    width: '100%',
    marginBottom: 32,
    alignItems: 'center',
  },
  progressBackground: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  timeText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  adPlaceholder: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
  },
  adLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 2,
    marginBottom: 12,
  },
  adContent: {
    alignItems: 'center',
  },
  adText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 12,
  },
  adSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    lineHeight: 20,
  },
});
