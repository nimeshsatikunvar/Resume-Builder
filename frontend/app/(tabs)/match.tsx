import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useResumeStore } from '../../store/useResumeStore';
import LocalAIService from '../../services/LocalAIService';
import { getResume, getExperiences, getEducation, getSkills } from '../../services/databaseWrapper';

export default function MatchScreen() {
  const { resumes } = useResumeStore();
  const [selectedResumeId, setSelectedResumeId] = useState<number | null>(null);
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleMatch = async () => {
    if (!selectedResumeId) {
      Alert.alert('Error', 'Please select a resume first');
      return;
    }

    if (!jobDescription.trim()) {
      Alert.alert('Error', 'Please enter a job description');
      return;
    }

    setLoading(true);
    try {
      // Get resume data
      const resume = await getResume(selectedResumeId);
      const experiences = await getExperiences(selectedResumeId);
      const education = await getEducation(selectedResumeId);
      const skills = await getSkills(selectedResumeId);

      // Build resume text
      let resumeText = `Resume: ${(resume as any)?.title || ''}\n\n`;
      
      // Add experiences
      resumeText += 'Experience:\n';
      (experiences as any[]).forEach(exp => {
        resumeText += `${exp.title} at ${exp.company}\n${exp.description || ''}\n\n`;
      });
      
      // Add education
      resumeText += 'Education:\n';
      (education as any[]).forEach(edu => {
        resumeText += `${edu.degree} from ${edu.institution}\n${edu.description || ''}\n\n`;
      });
      
      // Add skills
      resumeText += 'Skills:\n';
      (skills as any[]).forEach(skill => {
        resumeText += `${skill.category}: ${skill.skills_list}\n`;
      });

      // Perform matching
      const matchResult = await LocalAIService.matchResumeToJD(
        resumeText,
        jobDescription
      );

      setResult(matchResult);
    } catch (error) {
      console.error('Matching error:', error);
      Alert.alert('Error', 'Failed to analyze match');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#34C759';
    if (score >= 60) return '#FF9500';
    return '#FF3B30';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Select Resume</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {resumes.map((resume) => (
            <TouchableOpacity
              key={resume.id}
              style={[
                styles.resumeChip,
                selectedResumeId === resume.id && styles.resumeChipSelected,
              ]}
              onPress={() => setSelectedResumeId(resume.id)}
            >
              <Text
                style={[
                  styles.resumeChipText,
                  selectedResumeId === resume.id && styles.resumeChipTextSelected,
                ]}
              >
                {resume.title}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Job Description</Text>
        <TextInput
          style={styles.textInput}
          multiline
          numberOfLines={10}
          placeholder="Paste the job description here..."
          placeholderTextColor="#C7C7CC"
          value={jobDescription}
          onChangeText={setJobDescription}
          textAlignVertical="top"
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleMatch}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="analytics" size={20} color="#fff" />
            <Text style={styles.buttonText}>Analyze Match</Text>
          </>
        )}
      </TouchableOpacity>

      {result && (
        <View style={styles.resultsContainer}>
          <View style={styles.scoreContainer}>
            <Text style={styles.scoreLabel}>Match Score</Text>
            <Text style={[styles.scoreValue, { color: getScoreColor(result.score) }]}>
              {result.score}%
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Matched Keywords</Text>
            <View style={styles.keywordContainer}>
              {result.matchedKeywords.map((keyword: string, index: number) => (
                <View key={index} style={[styles.keyword, styles.keywordMatched]}>
                  <Text style={styles.keywordTextMatched}>{keyword}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Missing Keywords</Text>
            <View style={styles.keywordContainer}>
              {result.missingKeywords.map((keyword: string, index: number) => (
                <View key={index} style={[styles.keyword, styles.keywordMissing]}>
                  <Text style={styles.keywordTextMissing}>{keyword}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Suggestions</Text>
            {result.suggestions.map((suggestion: string, index: number) => (
              <View key={index} style={styles.suggestionItem}>
                <Ionicons name="bulb" size={20} color="#FF9500" />
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  resumeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  resumeChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  resumeChipText: {
    fontSize: 14,
    color: '#000',
  },
  resumeChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  textInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000',
    minHeight: 200,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  button: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsContainer: {
    marginTop: 8,
  },
  scoreContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 8,
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  keywordContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  keyword: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  keywordMatched: {
    backgroundColor: '#E8F5E9',
  },
  keywordMissing: {
    backgroundColor: '#FFEBEE',
  },
  keywordTextMatched: {
    color: '#2E7D32',
    fontSize: 14,
  },
  keywordTextMissing: {
    color: '#C62828',
    fontSize: 14,
  },
  suggestionItem: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  suggestionText: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    marginLeft: 12,
    lineHeight: 20,
  },
});
