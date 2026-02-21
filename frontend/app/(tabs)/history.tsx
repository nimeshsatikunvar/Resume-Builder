import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useResumeStore } from '../../store/useResumeStore';
import { getAllResumes, deleteResume } from '../../services/databaseWrapper';

const { width } = Dimensions.get('window');

const TabButton = ({ title, active, onPress }: { title: string; active: boolean; onPress: () => void }) => (
  <TouchableOpacity
    style={[styles.tabButton, active && styles.activeTabButton]}
    onPress={onPress}
  >
    <Text style={[styles.tabButtonText, active && styles.activeTabButtonText]}>
      {title}
    </Text>
  </TouchableOpacity>
);

export default function HistoryScreen() {
  const router = useRouter();
  const { resumes, setResumes } = useResumeStore();
  const [activeTab, setActiveTab] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadResumes();
  }, []);

  const loadResumes = async () => {
    try {
      const data = await getAllResumes();
      setResumes(data as any[]);
    } catch (error) {
      console.error('Error loading resumes:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadResumes();
    setRefreshing(false);
  };

  const handleDeleteResume = async (id: number) => {
    try {
      await deleteResume(id);
      loadResumes();
    } catch (error) {
      console.error('Error deleting resume:', error);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => router.push(`/resume/${item.id}`)}
    >
      <View style={styles.historyIconContainer}>
        <Ionicons name="document-text" size={24} color="#4285F4" />
      </View>
      <View style={styles.historyContent}>
        <Text style={styles.historyTitle}>{item.title}</Text>
        <Text style={styles.historyDate}>
          Updated {new Date(item.updated_at).toLocaleDateString()}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.historyAction}
        onPress={() => handleDeleteResume(item.id)}
      >
        <Ionicons name="trash-outline" size={20} color="#FF5252" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const filteredData = resumes.filter((item) => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Resume') return true; // Assuming all are resumes for now
    if (activeTab === 'Cover Letter') return false; // Cover letters not implemented yet
    return true;
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My History</Text>
        <Text style={styles.headerSubtitle}>
          Access saved Resumes and Cover Letters anytime
        </Text>
      </View>

      <View style={styles.tabsContainer}>
        <TabButton title="All" active={activeTab === 'All'} onPress={() => setActiveTab('All')} />
        <TabButton title="Resume" active={activeTab === 'Resume'} onPress={() => setActiveTab('Resume')} />
        <TabButton title="Cover Letter" active={activeTab === 'Cover Letter'} onPress={() => setActiveTab('Cover Letter')} />
      </View>

      {filteredData.length === 0 ? (
        <View style={styles.emptyState}>
          <Image
            source={{ uri: 'https://cdn-icons-png.flaticon.com/512/7486/7486744.png' }} // Placeholder illustration
            style={styles.emptyImage}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>No History Yet</Text>
          <Text style={styles.emptySubtitle}>
            Not created any cover letter or resume yet, create one to see history
          </Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/create-resume-options')}
          >
            <Text style={styles.createButtonText}>Create Resume</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
  },
  activeTabButton: {
    backgroundColor: '#000',
  },
  tabButtonText: {
    fontSize: 14,
    color: '#666',
  },
  activeTabButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  listContent: {
    padding: 20,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  historyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
  },
  historyAction: {
    padding: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyImage: {
    width: 200,
    height: 200,
    marginBottom: 24,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  createButton: {
    backgroundColor: '#4285F4',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: '#4285F4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
