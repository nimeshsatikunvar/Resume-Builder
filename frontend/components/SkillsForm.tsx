import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SkillsFormProps {
  visible: boolean;
  skills?: any;
  onSubmit: (skills: any) => void;
  onCancel: () => void;
}

export default function SkillsForm({
  visible,
  skills,
  onSubmit,
  onCancel,
}: SkillsFormProps) {
  const [formData, setFormData] = useState({
    category: skills?.category || '',
    skills_list: skills?.skills_list || '',
  });

  const handleSubmit = () => {
    if (!formData.category.trim() || !formData.skills_list.trim()) {
      alert('Please fill in category and skills');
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
            {skills ? 'Edit Skills' : 'Add Skills'}
          </Text>
          <TouchableOpacity onPress={handleSubmit}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Category *</Text>
            <TextInput
              style={styles.input}
              value={formData.category}
              onChangeText={(text) => setFormData({ ...formData, category: text })}
              placeholder="e.g., Programming Languages, Tools, etc."
              placeholderTextColor="#C7C7CC"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Skills (comma-separated) *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.skills_list}
              onChangeText={(text) => setFormData({ ...formData, skills_list: text })}
              placeholder="JavaScript, React, Node.js, Python"
              placeholderTextColor="#C7C7CC"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <Text style={styles.hint}>Separate skills with commas</Text>
          </View>
        </View>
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
  hint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 8,
  },
});
