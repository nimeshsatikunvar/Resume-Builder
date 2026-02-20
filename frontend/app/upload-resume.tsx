import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import Constants from 'expo-constants';
import { createResume, addExperience, addEducation, addSkills } from '../services/databaseWrapper';

const BACKEND_URL = Platform.OS === 'web' 
  ? '/api' 
  : Constants.expoConfig?.extra?.backendUrl || 'http://localhost:8001/api';

export default function UploadResumeScreen() {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
        setAnalysisResult(null);
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const analyzeResume = async () => {
    if (!selectedFile) {
      Alert.alert('Error', 'Please select a resume file first');
      return;
    }

    setAnalyzing(true);
    try {
      const formData = new FormData();
      
      if (Platform.OS === 'web') {
        // Web: Use the file directly
        const response = await fetch(selectedFile.uri);
        const blob = await response.blob();
        formData.append('file', blob, selectedFile.name);
      } else {
        // Native: Use file URI
        formData.append('file', {
          uri: selectedFile.uri,
          type: selectedFile.mimeType,
          name: selectedFile.name,
        } as any);
      }

      const uploadResponse = await fetch(`${BACKEND_URL}/analyze-resume`, {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to analyze resume');
      }

      const result = await uploadResponse.json();
      setAnalysisResult(result.data);
    } catch (error) {
      console.error('Analysis error:', error);
      Alert.alert('Error', 'Failed to analyze resume. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const createResumeFromAnalysis = async () => {
    if (!analysisResult) return;

    setUploading(true);
    try {
      // Create resume
      const resumeTitle = analysisResult.personal_info?.name 
        ? `${analysisResult.personal_info.name}'s Resume`
        : 'Imported Resume';
      
      const resumeId = await createResume({ title: resumeTitle });

      // Add experiences
      if (analysisResult.experiences && analysisResult.experiences.length > 0) {
        for (const exp of analysisResult.experiences) {
          await addExperience({
            resume_id: resumeId,
            title: exp.title || '',
            company: exp.company || '',
            location: exp.location || '',
            start_date: exp.start_date || '',
            end_date: exp.end_date || '',
            current: exp.current || false,
            description: exp.description || '',
          });
        }
      }

      // Add education
      if (analysisResult.education && analysisResult.education.length > 0) {
        for (const edu of analysisResult.education) {
          await addEducation({
            resume_id: resumeId,
            degree: edu.degree || '',
            institution: edu.institution || '',
            location: edu.location || '',
            start_date: edu.start_date || '',
            end_date: edu.end_date || '',
            description: edu.description || '',
          });
        }
      }

      // Add skills
      if (analysisResult.skills && analysisResult.skills.length > 0) {
        for (const skill of analysisResult.skills) {
          await addSkills({
            resume_id: resumeId,
            category: skill.category || 'Skills',
            skills_list: skill.skills_list || '',
          });
        }
      }

      Alert.alert(
        'Success',
        `Resume created successfully!\nATS Score: ${analysisResult.ats_score || 'N/A'}`,
        [
          { text: 'View Resume', onPress: () => router.replace(`/resume/${resumeId}`) },
          { text: 'Dashboard', onPress: () => router.replace('/(tabs)') },
        ]
      );
    } catch (error) {
      console.error('Create resume error:', error);
      Alert.alert('Error', 'Failed to create resume');
    } finally {
      setUploading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#34C759';
    if (score >= 60) return '#FF9500';
    return '#FF3B30';
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Upload Resume',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#007AFF" />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.uploadSection}>
          <View style={styles.iconContainer}>
            <Ionicons name="cloud-upload" size={60} color="#007AFF" />
          </View>
          
          <Text style={styles.title}>Import Your Resume</Text>
          <Text style={styles.subtitle}>
            Upload a PDF or Word document to analyze and auto-populate your resume
          </Text>

          {selectedFile && (
            <View style={styles.fileInfo}>
              <Ionicons name="document" size={24} color="#007AFF" />
              <Text style={styles.fileName}>{selectedFile.name}</Text>
            </View>
          )}

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={pickDocument}
            activeOpacity={0.8}
          >
            <Ionicons name="folder-open" size={20} color="#fff" />
            <Text style={styles.uploadButtonText}>
              {selectedFile ? 'Choose Different File' : 'Choose File'}
            </Text>
          </TouchableOpacity>

          {selectedFile && !analysisResult && (
            <TouchableOpacity
              style={[styles.analyzeButton, analyzing && styles.buttonDisabled]}
              onPress={analyzeResume}
              disabled={analyzing}
              activeOpacity={0.8}
            >
              {analyzing ? (
                <>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.buttonText}>Analyzing with AI...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="sparkles" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Analyze Resume</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        {analysisResult && (
          <View style={styles.resultsSection}>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>ATS Optimization Score</Text>
              <Text style={[styles.scoreValue, { color: getScoreColor(analysisResult.ats_score || 0) }]}>
                {analysisResult.ats_score || 0}%
              </Text>
              <Text style={styles.scoreDescription}>
                {analysisResult.ats_score >= 80 
                  ? 'Excellent! Your resume is well-optimized.'
                  : analysisResult.ats_score >= 60
                  ? 'Good start! Some improvements recommended.'
                  : 'Needs improvement for ATS systems.'}
              </Text>
            </View>

            {analysisResult.ats_analysis && (
              <View style={styles.analysisSection}>
                {analysisResult.ats_analysis.strengths?.length > 0 && (
                  <View style={styles.analysisCard}>
                    <Text style={styles.analysisTitle}>
                      <Ionicons name="checkmark-circle" size={20} color="#34C759" /> Strengths
                    </Text>
                    {analysisResult.ats_analysis.strengths.map((item: string, index: number) => (
                      <Text key={index} style={styles.analysisItem}>• {item}</Text>
                    ))}
                  </View>
                )}

                {analysisResult.ats_analysis.improvements?.length > 0 && (
                  <View style={styles.analysisCard}>
                    <Text style={styles.analysisTitle}>
                      <Ionicons name="bulb" size={20} color="#FF9500" /> Improvements
                    </Text>
                    {analysisResult.ats_analysis.improvements.map((item: string, index: number) => (
                      <Text key={index} style={styles.analysisItem}>• {item}</Text>
                    ))}
                  </View>
                )}

                {analysisResult.ats_analysis.missing_keywords?.length > 0 && (
                  <View style={styles.analysisCard}>
                    <Text style={styles.analysisTitle}>
                      <Ionicons name="alert-circle" size={20} color="#FF3B30" /> Missing Keywords
                    </Text>
                    <View style={styles.keywordContainer}>
                      {analysisResult.ats_analysis.missing_keywords.map((keyword: string, index: number) => (
                        <View key={index} style={styles.keywordBadge}>
                          <Text style={styles.keywordText}>{keyword}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            )}

            <TouchableOpacity
              style={[styles.createButton, uploading && styles.buttonDisabled]}
              onPress={createResumeFromAnalysis}
              disabled={uploading}
              activeOpacity={0.8}
            >
              {uploading ? (
                <>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={styles.buttonText}>Creating Resume...</Text>
                </>
              ) : (
                <>
                  <Ionicons name="add-circle" size={20} color="#fff" />
                  <Text style={styles.buttonText}>Create Resume from Analysis</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Supported formats: PDF, DOCX
          </Text>
          <Text style={styles.footerText}>
            Your file is analyzed securely and not stored on our servers
          </Text>
        </View>
      </ScrollView>
    </View>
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
    paddingBottom: 40,
  },
  uploadSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  fileName: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  uploadButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  analyzeButton: {
    flexDirection: 'row',
    backgroundColor: '#34C759',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsSection: {
    marginTop: 8,
  },
  scoreCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  scoreValue: {
    fontSize: 56,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreDescription: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  analysisSection: {
    gap: 16,
  },
  analysisCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  analysisTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  analysisItem: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
    marginBottom: 8,
  },
  keywordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  keywordBadge: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  keywordText: {
    fontSize: 12,
    color: '#C62828',
    fontWeight: '500',
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 4,
  },
});
