import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="bulb-outline" size={24} color="#fff" />
            <Text style={styles.headerButtonText}>Tips</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Resume It</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="diamond-outline" size={24} color="#fff" />
            <Text style={styles.headerButtonText}>PRO</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search templates or history"
            placeholderTextColor="#999"
          />
          <TouchableOpacity>
            <Ionicons name="mic-outline" size={20} color="#999" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Action Cards */}
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/create-resume-options')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="document-text" size={28} color="#42A5F5" />
            </View>
            <Text style={styles.actionText}>Create{'\n'}Resume</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.iconBox, { backgroundColor: '#E8EAF6' }]}>
              <Ionicons name="mail" size={28} color="#5C6BC0" />
            </View>
            <Text style={styles.actionText}>Create{'\n'}Cover Letter</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/upload-resume')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="sparkles" size={28} color="#42A5F5" />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>AI</Text>
              </View>
            </View>
            <Text style={styles.actionText}>Quick AI{'\n'}Resume</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard}>
            <View style={[styles.iconBox, { backgroundColor: '#E8EAF6' }]}>
              <Ionicons name="pencil" size={28} color="#5C6BC0" />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>AI</Text>
              </View>
            </View>
            <Text style={styles.actionText}>Quick AI{'\n'}Cover Letter</Text>
          </TouchableOpacity>
        </View>

        {/* Resume Templates */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Resume Templates</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>See all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.templateList}>
            <View style={styles.templateItem}>
              <View style={styles.templatePreviewPlaceholder}>
                 {/* Placeholder for template image */}
                 <View style={{height: 10, width: 40, backgroundColor: '#E0E0E0', marginBottom: 4}} />
                 <View style={{height: 4, width: '80%', backgroundColor: '#E0E0E0', marginBottom: 2}} />
                 <View style={{height: 4, width: '90%', backgroundColor: '#E0E0E0', marginBottom: 2}} />
                 <View style={{height: 4, width: '60%', backgroundColor: '#E0E0E0'}} />
              </View>
              <Text style={styles.templateName}>Original</Text>
            </View>

            <View style={styles.templateItem}>
              <View style={styles.templatePreviewPlaceholder}>
                 <View style={{alignSelf: 'center', height: 10, width: 40, backgroundColor: '#E0E0E0', marginBottom: 8}} />
                 <View style={{height: 4, width: '100%', backgroundColor: '#E0E0E0', marginBottom: 4}} />
                 <View style={{height: 4, width: '100%', backgroundColor: '#E0E0E0'}} />
              </View>
              <Text style={styles.templateName}>Linear</Text>
            </View>

            <View style={styles.templateItem}>
              <View style={styles.templatePreviewPlaceholder}>
                 <View style={{height: 20, width: '100%', backgroundColor: '#E0E0E0', marginBottom: 4}} />
                 <View style={{flexDirection: 'row', gap: 4}}>
                    <View style={{flex: 1, height: 40, backgroundColor: '#E0E0E0'}} />
                    <View style={{flex: 2, height: 40, backgroundColor: '#E0E0E0'}} />
                 </View>
              </View>
              <Text style={styles.templateName}>Bold</Text>
            </View>
          </ScrollView>
        </View>

        {/* Send Quick Mail */}
        <TouchableOpacity style={styles.quickMailCard}>
          <View style={styles.quickMailIcon}>
            <Ionicons name="mail-unread" size={24} color="#fff" />
          </View>
          <View style={styles.quickMailContent}>
            <Text style={styles.quickMailTitle}>Send Quick Mail</Text>
            <Text style={styles.quickMailSubtitle}>Just a click away to send your resume and cover letter</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        {/* Cover Letter Templates */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Cover Letter Templates</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.templateList}>
            <View style={styles.templateItem}>
              <View style={[styles.templatePreviewPlaceholder, { backgroundColor: '#E3F2FD' }]}>
                 <View style={{width: 4, height: '100%', backgroundColor: '#2196F3', position: 'absolute', left: 0}} />
              </View>
            </View>
            <View style={styles.templateItem}>
              <View style={styles.templatePreviewPlaceholder} />
            </View>
          </ScrollView>
        </View>

        {/* Bottom padding for FAB */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Floating Chat Bubble */}
      <TouchableOpacity
        style={styles.chatBubble}
        activeOpacity={0.9}
        onPress={() => router.push('/chatbot')}
      >
        <View style={styles.chatMessage}>
          <Text style={styles.chatMessageText}>Hey There! 👋{'\n'}I am your Resume Genie</Text>
        </View>
        <View style={styles.chatIconContainer}>
          <Ionicons name="happy" size={32} color="#fff" />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#4285F4', // Blue header
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  headerButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  actionCard: {
    width: (width - 60) / 4, // 4 items per row roughly
    alignItems: 'center',
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#FFD700',
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  actionText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
    lineHeight: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  seeAllText: {
    color: '#999',
    fontSize: 14,
  },
  templateList: {
    flexDirection: 'row',
    marginLeft: -4, // Adjust for padding
  },
  templateItem: {
    marginRight: 16,
    width: 120,
  },
  templatePreviewPlaceholder: {
    width: 120,
    height: 160,
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    padding: 12,
  },
  templateName: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  quickMailCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  quickMailIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  quickMailContent: {
    flex: 1,
  },
  quickMailTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  quickMailSubtitle: {
    fontSize: 12,
    color: '#999',
    lineHeight: 16,
  },
  chatBubble: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  chatMessage: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chatMessageText: {
    fontSize: 12,
    color: '#333',
  },
  chatIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4285F4',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});
