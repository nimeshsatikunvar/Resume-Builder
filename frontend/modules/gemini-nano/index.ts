import { requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

// It loads the native module object from the JSI or falls back to
// the bridge module (from NativeModulesProxy) if the remote debugger is on.
const GeminiNano = Platform.OS === 'android' ? requireNativeModule('GeminiNano') : null;

export async function initialize(): Promise<string> {
  if (!GeminiNano) return Promise.reject("GeminiNano not available");
  return await GeminiNano.initialize();
}

export async function generateContent(prompt: string): Promise<string> {
  if (!GeminiNano) return Promise.reject("GeminiNano not available");
  return await GeminiNano.generateContent(prompt);
}

export async function analyzeResume(resumeText: string): Promise<string> {
  if (!GeminiNano) return Promise.reject("GeminiNano not available");
  return await GeminiNano.analyzeResume(resumeText);
}

export async function calculateATSScore(resumeData: string, jobDescription: string): Promise<string> {
  if (!GeminiNano) return Promise.reject("GeminiNano not available");
  return await GeminiNano.calculateATSScore(resumeData, jobDescription);
}

export default GeminiNano;
