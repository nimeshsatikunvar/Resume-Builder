import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllResumes, deleteResume, createResume } from '../../services/databaseWrapper';
import { useResumeStore } from '../../store/useResumeStore';
import InputModal from '../../components/InputModal';

export default function DashboardScreen() {
  const router = useRouter();
  const { resumes, setResumes } = useResumeStore();
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const data = await getAllResumes();
      setResumes(data as any[]);
    } catch (error) {
      console.error('Error loading resumes:', error);
      Alert.alert('Error', 'Failed to load resumes');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadResumes();
    setRefreshing(false);
  };

  const handleCreateResume = async (title: string) => {
    try {
      const id = await createResume({ title });
      await loadResumes();
      setShowCreateModal(false);
      router.push(`/resume/${id}`);
    } catch (error) {
      console.error('Error creating resume:', error);
      Alert.alert('Error', 'Failed to create resume');
    }
  };

  const handleDeleteResume = (id: number, title: string) => {
    Alert.alert(
      'Delete Resume',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteResume(id);
              await loadResumes();
            } catch (error) {
              console.error('Error deleting resume:', error);
              Alert.alert('Error', 'Failed to delete resume');
            }
          },
        },
      ]
    );
  };

  const renderResumeItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.resumeCard}
      onPress={() => router.push(`/resume/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.resumeHeader}>
        <Ionicons name="document-text" size={32} color="#007AFF" />
        <View style={styles.resumeInfo}>
          <Text style={styles.resumeTitle}>{item.title}</Text>
          <Text style={styles.resumeDate}>
            Updated {new Date(item.updated_at).toLocaleDateString()}
          </Text>
        </View>
      </View>
      
      <View style={styles.resumeActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/resume/${item.id}`)}
        >
          <Ionicons name="pencil" size={20} color="#007AFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeleteResume(item.id, item.title)}
        >
          <Ionicons name="trash" size={20} color="#FF3B30" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.uploadLink}
          onPress={() => router.push('/upload-resume')}
        >
          <Ionicons name="cloud-upload" size={20} color="#007AFF" />
          <Text style={styles.uploadLinkText}>Upload Resume</Text>
        </TouchableOpacity>
      </View>

      {resumes.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="documents-outline" size={80} color="#C7C7CC" />
          <Text style={styles.emptyTitle}>No Resumes Yet</Text>
          <Text style={styles.emptySubtitle}>
            Create your first resume or upload an existing one
          </Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => router.push('/upload-resume')}
          >
            <Ionicons name="cloud-upload" size={20} color="#007AFF" />
            <Text style={styles.uploadButtonText}>Upload Resume</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={resumes}
          renderItem={renderResumeItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setShowCreateModal(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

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
    backgroundColor: '#F2F2F7',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
    alignItems: 'flex-end',
  },
  uploadLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  uploadLinkText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  resumeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resumeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  resumeInfo: {
    marginLeft: 12,
    flex: 1,
  },
  resumeTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  resumeDate: {
    fontSize: 14,
    color: '#8E8E93',
  },
  resumeActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  uploadButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
