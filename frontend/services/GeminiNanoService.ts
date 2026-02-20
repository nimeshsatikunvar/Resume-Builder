import { NativeModules, Platform } from 'react-native';

const { GeminiNano } = NativeModules;

interface AnalysisResult {
  personal_info: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  experiences: Array<{
    title: string;
    company: string;
    description: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
  }>;
  skills: string[];
}

interface ATSResult {
  ats_score: number;
  strengths: string[];
  improvements: string[];
  missing_keywords: string[];
}

class GeminiNanoService {
  private initialized = false;

  async initialize(): Promise<void> {
    if (Platform.OS !== 'android') {
      throw new Error('Gemini Nano is only available on Android');
    }

    if (!GeminiNano) {
      throw new Error('Gemini Nano native module not found');
    }

    try {
      await GeminiNano.initialize();
      this.initialized = true;
      console.log('Gemini Nano initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Gemini Nano:', error);
      throw error;
    }
  }

  async generateContent(prompt: string): Promise<string> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const response = await GeminiNano.generateContent(prompt);
      return response;
    } catch (error) {
      console.error('Content generation failed:', error);
      throw error;
    }
  }

  async analyzeResume(resumeText: string): Promise<AnalysisResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const response = await GeminiNano.analyzeResume(resumeText);
      // Parse JSON response
      const cleaned = response.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error('Resume analysis failed:', error);
      throw error;
    }
  }

  async calculateATSScore(
    resumeData: string,
    jobDescription: string
  ): Promise<ATSResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const response = await GeminiNano.calculateATSScore(resumeData, jobDescription);
      const cleaned = response.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error('ATS score calculation failed:', error);
      throw error;
    }
  }

  isAvailable(): boolean {
    return Platform.OS === 'android' && GeminiNano !== null;
  }
}

export default new GeminiNanoService();
