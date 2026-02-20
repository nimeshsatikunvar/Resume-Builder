import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ExperienceFormProps {
  visible: boolean;
  experience?: any;
  onSubmit: (experience: any) => void;
  onCancel: () => void;
}

export default function ExperienceForm({
  visible,
  experience,
  onSubmit,
  onCancel,
}: ExperienceFormProps) {
  const [formData, setFormData] = useState({
    title: experience?.title || '',
    company: experience?.company || '',
    location: experience?.location || '',
    start_date: experience?.start_date || '',
    end_date: experience?.end_date || '',
    current: experience?.current || false,
    description: experience?.description || '',
  });

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.company.trim()) {
      alert('Please fill in job title and company');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onCancel}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel}>
            <Ionicons name="close" size={28} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {experience ? 'Edit Experience' : 'Add Experience'}
          </Text>
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Job Title *</Text>
            <TextInput
              style={styles.input}
              value={formData.title}
              onChangeText={(text) => setFormData({ ...formData, title: text })}
              placeholder="Software Engineer"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Company *</Text>
            <TextInput
              style={styles.input}
              value={formData.company}
              onChangeText={(text) => setFormData({ ...formData, company: text })}
              placeholder="Tech Corp"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
              placeholder="San Francisco, CA"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Start Date</Text>
            <TextInput
              style={styles.input}
              value={formData.start_date}
              onChangeText={(text) => setFormData({ ...formData, start_date: text })}
              placeholder="Jan 2023"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <View style={styles.switchRow}>
              <Text style={styles.label}>Currently Working Here</Text>
              <Switch
                value={formData.current}
                onValueChange={(value) => setFormData({ ...formData, current: value, end_date: value ? '' : formData.end_date })}
                trackColor={{ false: '#E5E5EA', true: '#007AFF' }}
              />
            </View>
          </View>

          {!formData.current && (
            <View style={styles.field}>
              <Text style={styles.label}>End Date</Text>
              <TextInput
                style={styles.input}
                value={formData.end_date}
                onChangeText={(text) => setFormData({ ...formData, end_date: text })}
                placeholder="Dec 2024"
                placeholderTextColor="#C7C7CC"
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="Describe your responsibilities and achievements..."
              placeholderTextColor="#C7C7CC"
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  form: {
    flex: 1,
    padding: 16,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  textArea: {
    minHeight: 120,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
