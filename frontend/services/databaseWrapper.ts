// Database wrapper that loads the correct platform-specific implementation
import { Platform } from 'react-native';

let databaseModule: any;

if (Platform.OS === 'web') {
  databaseModule = require('./database.web');
} else {
  databaseModule = require('./database');
}

export const initDatabase = databaseModule.initDatabase;
export const getDatabase = databaseModule.getDatabase;
export const createResume = databaseModule.createResume;
export const getAllResumes = databaseModule.getAllResumes;
export const getResume = databaseModule.getResume;
export const updateResume = databaseModule.updateResume;
export const deleteResume = databaseModule.deleteResume;
export const addExperience = databaseModule.addExperience;
export const getExperiences = databaseModule.getExperiences;
export const updateExperience = databaseModule.updateExperience;
export const deleteExperience = databaseModule.deleteExperience;
export const addEducation = databaseModule.addEducation;
export const getEducation = databaseModule.getEducation;
export const updateEducation = databaseModule.updateEducation;
export const deleteEducation = databaseModule.deleteEducation;
export const addSkills = databaseModule.addSkills;
export const getSkills = databaseModule.getSkills;
export const updateSkills = databaseModule.updateSkills;
export const deleteSkills = databaseModule.deleteSkills;
export const createProfile = databaseModule.createProfile;
export const getProfile = databaseModule.getProfile;
export const updateProfile = databaseModule.updateProfile;
