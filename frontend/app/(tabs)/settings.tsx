import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useResumeStore } from '../../store/useResumeStore';

const SettingItem = ({ icon, title, value, onPress, isSwitch }: { icon: any; title: string; value?: string | boolean; onPress?: () => void; isSwitch?: boolean }) => (
  <TouchableOpacity
    style={styles.item}
    onPress={onPress}
    disabled={isSwitch || !onPress}
  >
    <View style={styles.iconContainer}>
      <Ionicons name={icon} size={22} color="#666" />
    </View>
    <Text style={styles.itemTitle}>{title}</Text>
    {value && !isSwitch && <Text style={styles.itemValue}>{value}</Text>}
    {isSwitch && (
      <Switch
        value={value as boolean}
        onValueChange={onPress}
        trackColor={{ false: '#767577', true: '#4CD964' }}
        thumbColor={'#fff'}
      />
    )}
    {!isSwitch && <Ionicons name="chevron-forward" size={20} color="#999" />}
  </TouchableOpacity>
);

const SectionHeader = ({ title }: { title: string }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

export default function SettingsScreen() {
  const router = useRouter();
  const { isPremium, setPremium } = useResumeStore();
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [theme, setTheme] = useState('Light');

  const handleToggleHaptics = () => setHapticsEnabled(!hapticsEnabled);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <TouchableOpacity style={styles.proBadge}>
          <Ionicons name="diamond" size={16} color="#B8860B" />
          <Text style={styles.proBadgeText}>PRO</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.signInCard}>
        <View style={styles.signInIcon}>
          <Ionicons name="person-add" size={24} color="#999" />
        </View>
        <Text style={styles.signInText}>Sign In or Create an Account</Text>
        <Ionicons name="chevron-forward" size={20} color="#999" />
      </TouchableOpacity>

      <SectionHeader title="Profile details" />
      <View style={styles.section}>
        <SettingItem
          icon="person-outline"
          title="Personal Info"
          value="Name, Email, etc..."
          onPress={() => Alert.alert('Coming Soon')}
        />
        <SettingItem
          icon="briefcase-outline"
          title="Work Info"
          value="Exp, Role, etc..."
          onPress={() => Alert.alert('Coming Soon')}
        />
      </View>

      <SectionHeader title="Referral Code" />
      <View style={styles.section}>
        <SettingItem
          icon="ticket-outline"
          title="Referral Code"
          value="Earn Premium"
          onPress={() => Alert.alert('Coming Soon')}
        />
      </View>

      <SectionHeader title="App preferences" />
      <View style={styles.section}>
        <SettingItem
          icon="contrast-outline"
          title="Choose theme"
          value={theme}
          onPress={() => setTheme(theme === 'Light' ? 'Dark' : 'Light')}
        />
        <SettingItem
          icon="phone-portrait-outline"
          title="Haptics"
          isSwitch
          value={hapticsEnabled}
          onPress={handleToggleHaptics}
        />
      </View>

      <SectionHeader title="Rate and Feedback" />
      <View style={styles.section}>
        <SettingItem
          icon="star-outline"
          title="Rate Us"
          onPress={() => Alert.alert('Thank you!', 'We appreciate your feedback.')}
        />
        <SettingItem
          icon="mail-outline"
          title="Feedback"
          onPress={() => Alert.alert('Contact Support', 'support@resumebuilder.com')}
        />
        <SettingItem
          icon="share-social-outline"
          title="Share app"
          onPress={() => Alert.alert('Share', 'Share functionality coming soon')}
        />
      </View>

      <SectionHeader title="Legal notice" />
      <View style={styles.section}>
        <SettingItem
          icon="shield-checkmark-outline"
          title="Privacy policy"
          onPress={() => {}}
        />
        <SettingItem
          icon="document-text-outline"
          title="Terms of use"
          onPress={() => {}}
        />
        <SettingItem
          icon="card-outline"
          title="Premium Terms"
          onPress={() => {}}
        />
      </View>

      <SectionHeader title="Delete Account" />
      <View style={[styles.section, { marginBottom: 24 }]}>
         {/* Custom delete item if needed */}
      </View>

      <View style={styles.footer}>
        <Ionicons name="phone-portrait-outline" size={24} color="#999" />
        <Text style={styles.versionText}>App version</Text>
        <Text style={styles.versionNumber}>v1.2.3</Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  proBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFE082',
    gap: 4,
  },
  proBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#B8860B',
  },
  signInCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  signInIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  signInText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  sectionHeader: {
    fontSize: 14,
    color: '#666',
    marginLeft: 20,
    marginBottom: 8,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEEEEE',
    marginBottom: 24,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
    marginRight: 12,
  },
  itemTitle: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  itemValue: {
    fontSize: 14,
    color: '#999',
    marginRight: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    gap: 12,
  },
  versionText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  versionNumber: {
    fontSize: 14,
    color: '#999',
  },
});
