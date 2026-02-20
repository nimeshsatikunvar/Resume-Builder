import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResumeStore } from '../../store/useResumeStore';

export default function SettingsScreen() {
  const { isPremium, setPremium } = useResumeStore();
  const [autoBackup, setAutoBackup] = useState(false);

  const handleUpgradePremium = () => {
    Alert.alert(
      'Upgrade to Premium',
      'Premium features:\n\n• Export to Word (DOCX)\n• LinkedIn Job URL Auto-Fetch\n• Priority Support\n• Cloud Backup\n\nPrice: $4.99/month',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Upgrade',
          onPress: () => {
            // TODO: Implement IAP
            Alert.alert('Coming Soon', 'In-app purchase will be available soon!');
          },
        },
      ]
    );
  };

  const handleBackupToCloud = () => {
    Alert.alert(
      'Backup to Cloud',
      'Choose your backup destination:',
      [
        {
          text: 'Google Drive',
          onPress: () => Alert.alert('Coming Soon', 'Google Drive backup will be available soon!'),
        },
        {
          text: 'iCloud',
          onPress: () => Alert.alert('Coming Soon', 'iCloud backup will be available soon!'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleRestoreFromCloud = () => {
    Alert.alert(
      'Restore from Cloud',
      'Choose restore source:',
      [
        {
          text: 'Google Drive',
          onPress: () => Alert.alert('Coming Soon', 'Google Drive restore will be available soon!'),
        },
        {
          text: 'iCloud',
          onPress: () => Alert.alert('Coming Soon', 'iCloud restore will be available soon!'),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    onPress,
    showChevron = true,
    rightElement,
  }: any) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.settingLeft}>
        <View style={styles.iconContainer}>
          <Ionicons name={icon} size={24} color="#007AFF" />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || (showChevron && (
        <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
      ))}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.premiumBanner}>
          <Ionicons name="star" size={32} color="#FFD700" />
          <View style={styles.premiumText}>
            <Text style={styles.premiumTitle}>
              {isPremium ? 'Premium Member' : 'Upgrade to Premium'}
            </Text>
            <Text style={styles.premiumSubtitle}>
              {isPremium
                ? 'Enjoy all premium features'
                : 'Unlock advanced features'}
            </Text>
          </View>
          {!isPremium && (
            <TouchableOpacity
              style={styles.upgradeButton}
              onPress={handleUpgradePremium}
            >
              <Text style={styles.upgradeButtonText}>Upgrade</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>CLOUD BACKUP</Text>
        <View style={styles.settingGroup}>
          <SettingItem
            icon="cloud-upload-outline"
            title="Backup to Cloud"
            subtitle="Save your resumes to Google Drive or iCloud"
            onPress={handleBackupToCloud}
          />
          <SettingItem
            icon="cloud-download-outline"
            title="Restore from Cloud"
            subtitle="Restore your resumes from backup"
            onPress={handleRestoreFromCloud}
          />
          <SettingItem
            icon="sync-outline"
            title="Auto Backup"
            subtitle="Automatically backup changes"
            rightElement={
              <Switch
                value={autoBackup}
                onValueChange={setAutoBackup}
                trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              />
            }
            showChevron={false}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>PREMIUM FEATURES</Text>
        <View style={styles.settingGroup}>
          <SettingItem
            icon="document-text-outline"
            title="Export to Word"
            subtitle={isPremium ? 'Available' : 'Premium only'}
            onPress={isPremium ? undefined : handleUpgradePremium}
            rightElement={
              isPremium ? (
                <Ionicons name="checkmark-circle" size={24} color="#34C759" />
              ) : (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumBadgeText}>PRO</Text>
                </View>
              )
            }
            showChevron={false}
          />
          <SettingItem
            icon="link-outline"
            title="LinkedIn Auto-Fetch"
            subtitle={isPremium ? 'Available' : 'Premium only'}
            onPress={isPremium ? undefined : handleUpgradePremium}
            rightElement={
              isPremium ? (
                <Ionicons name="checkmark-circle" size={24} color="#34C759" />
              ) : (
                <View style={styles.premiumBadge}>
                  <Text style={styles.premiumBadgeText}>PRO</Text>
                </View>
              )
            }
            showChevron={false}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionHeader}>ABOUT</Text>
        <View style={styles.settingGroup}>
          <SettingItem
            icon="information-circle-outline"
            title="Version"
            subtitle="1.0.0"
            showChevron={false}
          />
          <SettingItem
            icon="shield-checkmark-outline"
            title="Privacy Policy"
            onPress={() => Alert.alert('Privacy', 'All data is stored locally on your device')}
          />
          <SettingItem
            icon="help-circle-outline"
            title="Help & Support"
            onPress={() => Alert.alert('Support', 'Contact us at support@resumebuilder.com')}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          All your data is stored locally on your device
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 16,
    marginBottom: 8,
    marginTop: 16,
  },
  premiumBanner: {
    flexDirection: 'row',
    backgroundColor: '#000',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  premiumText: {
    flex: 1,
    marginLeft: 16,
  },
  premiumTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  premiumSubtitle: {
    fontSize: 14,
    color: '#C7C7CC',
  },
  upgradeButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  upgradeButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
  },
  settingGroup: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    color: '#000',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
  },
  premiumBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  premiumBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#000',
  },
  footer: {
    padding: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});
