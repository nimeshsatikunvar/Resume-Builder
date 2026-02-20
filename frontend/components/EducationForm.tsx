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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface EducationFormProps {
  visible: boolean;
  education?: any;
  onSubmit: (education: any) => void;
  onCancel: () => void;
}

export default function EducationForm({
  visible,
  education,
  onSubmit,
  onCancel,
}: EducationFormProps) {
  const [formData, setFormData] = useState({
    degree: education?.degree || '',
    institution: education?.institution || '',
    location: education?.location || '',
    start_date: education?.start_date || '',
    end_date: education?.end_date || '',
    description: education?.description || '',
  });

  const handleSubmit = () => {
    if (!formData.degree.trim() || !formData.institution.trim()) {
      alert('Please fill in degree and institution');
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
            {education ? 'Edit Education' : 'Add Education'}
          </Text>
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Degree *</Text>
            <TextInput
              style={styles.input}
              value={formData.degree}
              onChangeText={(text) => setFormData({ ...formData, degree: text })}
              placeholder="Bachelor of Science in Computer Science"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Institution *</Text>
            <TextInput
              style={styles.input}
              value={formData.institution}
              onChangeText={(text) => setFormData({ ...formData, institution: text })}
              placeholder="University of California"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
              placeholder="Berkeley, CA"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Start Date</Text>
            <TextInput
              style={styles.input}
              value={formData.start_date}
              onChangeText={(text) => setFormData({ ...formData, start_date: text })}
              placeholder="2019"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>End Date</Text>
            <TextInput
              style={styles.input}
              value={formData.end_date}
              onChangeText={(text) => setFormData({ ...formData, end_date: text })}
              placeholder="2023"
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Description / Achievements</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              placeholder="GPA, honors, relevant coursework..."
              placeholderTextColor="#C7C7CC"
              multiline
              numberOfLines={4}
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
    minHeight: 100,
  },
});
