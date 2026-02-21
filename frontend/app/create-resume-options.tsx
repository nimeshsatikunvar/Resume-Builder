import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import InputModal from '../components/InputModal';
import { createResume } from '../services/databaseWrapper';

export default function CreateResumeOptionsScreen() {
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);

  const handleStartFresh = () => {
    setShowCreateModal(true);
  };

  const handleCreateResume = async (title: string) => {
    try {
      const id = await createResume({ title });
      setShowCreateModal(false);
      router.push(`/resume/${id}`);
    } catch (error) {
      console.error('Error creating resume:', error);
    }
  };

  const handleUploadResume = () => {
    router.push('/upload-resume');
  };

  const handleCreateForSomeone = () => {
    // For now, same as start fresh but maybe different title prompt
    setShowCreateModal(true);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}></Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.title}>Create resume</Text>
        <Text style={styles.subtitle}>
          Start building your resume from scratch or upload an existing one to customize
        </Text>

        <TouchableOpacity
          style={styles.card}
          onPress={handleStartFresh}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="add" size={24} color="#666" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Create Resume</Text>
            <Text style={styles.cardSubtitle}>
              Start fresh or continue from where you left off
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={handleUploadResume}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="cloud-upload-outline" size={24} color="#666" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Upload a resume</Text>
            <Text style={styles.cardSubtitle}>
              Upload your resume and make it even better
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={handleCreateForSomeone}
        >
          <View style={styles.iconContainer}>
            <Ionicons name="people-outline" size={24} color="#666" />
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Create for Someone</Text>
            <Text style={styles.cardSubtitle}>
              Craft a resume for a friend or family member
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

      </ScrollView>

      <InputModal
        visible={showCreateModal}
        title="New Resume"
        message="Enter a title for your resume"
        placeholder="e.g., Software Engineer Resume"
        onSubmit={handleCreateResume}
        onCancel={() => setShowCreateModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
  },
  backButton: {
    padding: 8,
  },
  content: {
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    lineHeight: 22,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderStyle: 'dashed', // Approximation for dashed border from screenshot if needed
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#999',
    lineHeight: 16,
  },
});
