import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  getResume,
  updateResume,
  getExperiences,
  getEducation,
  getSkills,
  addExperience,
  addEducation,
  addSkills,
  updateExperience,
  updateEducation,
  deleteExperience,
  deleteEducation,
  deleteSkills,
} from '../../services/databaseWrapper';
import { generatePDF as generatePDFFile } from '../../services/pdfServiceWrapper';
import { useResumeStore } from '../../store/useResumeStore';
import LocalAIService from '../../services/LocalAIService';

export default function ResumeEditorScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { isPremium } = useResumeStore();
  
  const [resume, setResume] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [experiences, setExperiences] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResumeData();
  }, [id]);

  const loadResumeData = async () => {
    try {
      const resumeData = await getResume(Number(id));
      const expData = await getExperiences(Number(id));
      const eduData = await getEducation(Number(id));
      const skillData = await getSkills(Number(id));

      setResume(resumeData);
      setTitle((resumeData as any)?.title || '');
      setExperiences(expData as any[]);
      setEducation(eduData as any[]);
      setSkills(skillData as any[]);
    } catch (error) {
      console.error('Error loading resume:', error);
      Alert.alert('Error', 'Failed to load resume');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTitle = async () => {
    if (title.trim()) {
      try {
        await updateResume(Number(id), title.trim());
        Alert.alert('Success', 'Title updated');
      } catch (error) {
        Alert.alert('Error', 'Failed to update title');
      }
    }
  };

  const handleAddExperience = () => {
    Alert.alert(
      'Add Experience',
      'Enter job title',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Add',
          onPress: async () => {
            try {
              await addExperience({
                resume_id: Number(id),
                title: 'New Position',
                company: 'Company Name',
                description: 'Job description...',
              });
              await loadResumeData();
            } catch (error) {
              Alert.alert('Error', 'Failed to add experience');
            }
          },
        },
      ]
    );
  };

  const handleAddEducation = () => {
    Alert.alert(
      'Add Education',
      '',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Add',
          onPress: async () => {
            try {
              await addEducation({
                resume_id: Number(id),
                degree: 'Degree',
                institution: 'Institution Name',
                description: 'Details...',
              });
              await loadResumeData();
            } catch (error) {
              Alert.alert('Error', 'Failed to add education');
            }
          },
        },
      ]
    );
  };

  const handleAddSkills = () => {
    Alert.prompt(
      'Add Skills Category',
      'Enter category name (e.g., Technical Skills)',
      async (category) => {
        if (category && category.trim()) {
          Alert.prompt(
            'Add Skills',
            'Enter skills separated by commas',
            async (skillsList) => {
              if (skillsList && skillsList.trim()) {
                try {
                  await addSkills({
                    resume_id: Number(id),
                    category: category.trim(),
                    skills_list: skillsList.trim(),
                  });
                  await loadResumeData();
                } catch (error) {
                  Alert.alert('Error', 'Failed to add skills');
                }
              }
            }
          );
        }
      }
    );
  };

  const handleDeleteExperience = (expId: number) => {
    Alert.alert(
      'Delete Experience',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteExperience(expId);
              await loadResumeData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  const handleDeleteEducation = (eduId: number) => {
    Alert.alert(
      'Delete Education',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteEducation(eduId);
              await loadResumeData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  const handleDeleteSkills = (skillId: number) => {
    Alert.alert(
      'Delete Skills',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSkills(skillId);
              await loadResumeData();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  const generatePDF = async () => {
    try {
      // Build HTML for PDF
      let html = `
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; }
              h1 { color: #333; border-bottom: 2px solid #007AFF; padding-bottom: 10px; }
              h2 { color: #007AFF; margin-top: 20px; }
              .section { margin-bottom: 20px; }
              .item { margin-bottom: 15px; }
              .item-title { font-weight: bold; font-size: 16px; }
              .item-subtitle { color: #666; font-size: 14px; }
              .item-description { margin-top: 5px; font-size: 14px; line-height: 1.5; }
            </style>
          </head>
          <body>
            <h1>${title}</h1>
      `;

      // Add experiences
      if (experiences.length > 0) {
        html += '<div class="section"><h2>Experience</h2>';
        experiences.forEach(exp => {
          html += `
            <div class="item">
              <div class="item-title">${exp.title}</div>
              <div class="item-subtitle">${exp.company} ${exp.location ? '• ' + exp.location : ''}</div>
              <div class="item-subtitle">${exp.start_date || ''} ${exp.end_date ? '- ' + exp.end_date : exp.current ? '- Present' : ''}</div>
              <div class="item-description">${exp.description || ''}</div>
            </div>
          `;
        });
        html += '</div>';
      }

      // Add education
      if (education.length > 0) {
        html += '<div class="section"><h2>Education</h2>';
        education.forEach(edu => {
          html += `
            <div class="item">
              <div class="item-title">${edu.degree}</div>
              <div class="item-subtitle">${edu.institution} ${edu.location ? '• ' + edu.location : ''}</div>
              <div class="item-subtitle">${edu.start_date || ''} ${edu.end_date ? '- ' + edu.end_date : ''}</div>
              <div class="item-description">${edu.description || ''}</div>
            </div>
          `;
        });
        html += '</div>';
      }

      // Add skills
      if (skills.length > 0) {
        html += '<div class="section"><h2>Skills</h2>';
        skills.forEach(skill => {
          html += `
            <div class="item">
              <div class="item-title">${skill.category}</div>
              <div class="item-description">${skill.skills_list}</div>
            </div>
          `;
        });
        html += '</div>';
      }

      html += '</body></html>';

      // Generate PDF
      const options = {
        html,
        fileName: `resume_${title.replace(/\s+/g, '_')}`,
        directory: 'Documents',
      };

      const file = await RNHTMLtoPDF.convert(options);
      Alert.alert('Success', `PDF saved to: ${file.filePath}`);
    } catch (error) {
      console.error('PDF generation error:', error);
      Alert.alert('Error', 'Failed to generate PDF');
    }
  };

  const handleExportDOCX = () => {
    if (!isPremium) {
      Alert.alert(
        'Premium Feature',
        'Export to Word is a premium feature. Upgrade to unlock!',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Upgrade', onPress: () => router.push('/(tabs)/settings') },
        ]
      );
      return;
    }
    Alert.alert('Coming Soon', 'DOCX export will be available soon!');
  };

  const handleImportLinkedIn = () => {
    Alert.prompt(
      'Import from LinkedIn',
      'Paste your LinkedIn profile text below:',
      async (text) => {
        if (text && text.trim()) {
          try {
            const parsed = LocalAIService.parseLinkedInText(text);
            
            // Add parsed experiences
            for (const exp of parsed.experiences) {
              await addExperience({
                resume_id: Number(id),
                title: exp.title || 'Position',
                company: exp.company || 'Company',
                description: exp.description || '',
              });
            }
            
            // Add parsed education
            for (const edu of parsed.education) {
              await addEducation({
                resume_id: Number(id),
                degree: edu.degree || 'Degree',
                institution: edu.institution || 'Institution',
              });
            }
            
            // Add parsed skills
            if (parsed.skills.length > 0) {
              await addSkills({
                resume_id: Number(id),
                category: 'Skills',
                skills_list: parsed.skills.join(', '),
              });
            }
            
            await loadResumeData();
            Alert.alert('Success', 'LinkedIn data imported successfully!');
          } catch (error) {
            console.error('Import error:', error);
            Alert.alert('Error', 'Failed to import LinkedIn data');
          }
        }
      }
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Edit Resume',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#007AFF" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <TouchableOpacity onPress={generatePDF}>
                <Ionicons name="download-outline" size={24} color="#007AFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleExportDOCX}>
                <Ionicons name="document-text-outline" size={24} color="#007AFF" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {/* Title Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resume Title</Text>
          <TextInput
            style={styles.titleInput}
            value={title}
            onChangeText={setTitle}
            onBlur={handleSaveTitle}
            placeholder="Resume Title"
            placeholderTextColor="#C7C7CC"
          />
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={handleImportLinkedIn}
          >
            <Ionicons name="logo-linkedin" size={20} color="#007AFF" />
            <Text style={styles.quickActionText}>Import LinkedIn</Text>
          </TouchableOpacity>
        </View>

        {/* Experience Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Experience</Text>
            <TouchableOpacity onPress={handleAddExperience}>
              <Ionicons name="add-circle" size={28} color="#007AFF" />
            </TouchableOpacity>
          </View>
          {experiences.map((exp) => (
            <View key={exp.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{exp.title}</Text>
                <TouchableOpacity onPress={() => handleDeleteExperience(exp.id)}>
                  <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardSubtitle}>{exp.company}</Text>
              {exp.location && (
                <Text style={styles.cardDetail}>{exp.location}</Text>
              )}
              <Text style={styles.cardDetail}>
                {exp.start_date || 'Start'} - {exp.current ? 'Present' : exp.end_date || 'End'}
              </Text>
              {exp.description && (
                <Text style={styles.cardDescription}>{exp.description}</Text>
              )}
            </View>
          ))}
        </View>

        {/* Education Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Education</Text>
            <TouchableOpacity onPress={handleAddEducation}>
              <Ionicons name="add-circle" size={28} color="#007AFF" />
            </TouchableOpacity>
          </View>
          {education.map((edu) => (
            <View key={edu.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{edu.degree}</Text>
                <TouchableOpacity onPress={() => handleDeleteEducation(edu.id)}>
                  <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardSubtitle}>{edu.institution}</Text>
              {edu.location && (
                <Text style={styles.cardDetail}>{edu.location}</Text>
              )}
              <Text style={styles.cardDetail}>
                {edu.start_date || 'Start'} - {edu.end_date || 'End'}
              </Text>
              {edu.description && (
                <Text style={styles.cardDescription}>{edu.description}</Text>
              )}
            </View>
          ))}
        </View>

        {/* Skills Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <TouchableOpacity onPress={handleAddSkills}>
              <Ionicons name="add-circle" size={28} color="#007AFF" />
            </TouchableOpacity>
          </View>
          {skills.map((skill) => (
            <View key={skill.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{skill.category}</Text>
                <TouchableOpacity onPress={() => handleDeleteSkills(skill.id)}>
                  <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardDescription}>{skill.skills_list}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000',
  },
  titleInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 18,
    color: '#000',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  quickActionText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  cardDetail: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 2,
  },
  cardDescription: {
    fontSize: 14,
    color: '#333',
    marginTop: 8,
    lineHeight: 20,
  },
});
