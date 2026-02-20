// Web-compatible database (in-memory storage)
import { Platform } from 'react-native';

// Web fallback - in-memory storage
const webStorage: any = {
  profiles: [],
  resumes: [],
  experiences: [],
  education: [],
  skills: [],
  nextIds: {
    profiles: 1,
    resumes: 1,
    experiences: 1,
    education: 1,
    skills: 1,
  },
};

export const initDatabase = async () => {
  console.log('Using in-memory storage for web');
  return null;
};

export const getDatabase = () => null;

// Resume operations
export const createResume = async (resume: { profile_id?: number; title: string }) => {
  const id = webStorage.nextIds.resumes++;
  const now = new Date().toISOString();
  const newResume = {
    id,
    profile_id: resume.profile_id || null,
    title: resume.title,
    created_at: now,
    updated_at: now,
  };
  webStorage.resumes.push(newResume);
  return id;
};

export const getAllResumes = async () => {
  return [...webStorage.resumes].sort((a, b) => 
    new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
};

export const getResume = async (id: number) => {
  return webStorage.resumes.find((r: any) => r.id === id);
};

export const updateResume = async (id: number, title: string) => {
  const resume = webStorage.resumes.find((r: any) => r.id === id);
  if (resume) {
    resume.title = title;
    resume.updated_at = new Date().toISOString();
  }
};

export const deleteResume = async (id: number) => {
  webStorage.resumes = webStorage.resumes.filter((r: any) => r.id !== id);
  webStorage.experiences = webStorage.experiences.filter((e: any) => e.resume_id !== id);
  webStorage.education = webStorage.education.filter((e: any) => e.resume_id !== id);
  webStorage.skills = webStorage.skills.filter((s: any) => s.resume_id !== id);
};

// Experience operations
export const addExperience = async (experience: any) => {
  const id = webStorage.nextIds.experiences++;
  const newExp = {
    id,
    ...experience,
    location: experience.location || '',
    start_date: experience.start_date || '',
    end_date: experience.end_date || '',
    current: experience.current || false,
    description: experience.description || '',
    created_at: new Date().toISOString(),
  };
  webStorage.experiences.push(newExp);
  return id;
};

export const getExperiences = async (resumeId: number) => {
  return webStorage.experiences
    .filter((e: any) => e.resume_id === resumeId)
    .sort((a: any, b: any) => (b.start_date || '').localeCompare(a.start_date || ''));
};

export const updateExperience = async (id: number, experience: any) => {
  const exp = webStorage.experiences.find((e: any) => e.id === id);
  if (exp) {
    Object.assign(exp, experience);
  }
};

export const deleteExperience = async (id: number) => {
  webStorage.experiences = webStorage.experiences.filter((e: any) => e.id !== id);
};

// Education operations
export const addEducation = async (education: any) => {
  const id = webStorage.nextIds.education++;
  const newEdu = {
    id,
    ...education,
    location: education.location || '',
    start_date: education.start_date || '',
    end_date: education.end_date || '',
    description: education.description || '',
    created_at: new Date().toISOString(),
  };
  webStorage.education.push(newEdu);
  return id;
};

export const getEducation = async (resumeId: number) => {
  return webStorage.education
    .filter((e: any) => e.resume_id === resumeId)
    .sort((a: any, b: any) => (b.start_date || '').localeCompare(a.start_date || ''));
};

export const updateEducation = async (id: number, education: any) => {
  const edu = webStorage.education.find((e: any) => e.id === id);
  if (edu) {
    Object.assign(edu, education);
  }
};

export const deleteEducation = async (id: number) => {
  webStorage.education = webStorage.education.filter((e: any) => e.id !== id);
};

// Skills operations
export const addSkills = async (skills: any) => {
  const id = webStorage.nextIds.skills++;
  const newSkills = {
    id,
    ...skills,
    created_at: new Date().toISOString(),
  };
  webStorage.skills.push(newSkills);
  return id;
};

export const getSkills = async (resumeId: number) => {
  return webStorage.skills.filter((s: any) => s.resume_id === resumeId);
};

export const updateSkills = async (id: number, category: string, skillsList: string) => {
  const skill = webStorage.skills.find((s: any) => s.id === id);
  if (skill) {
    skill.category = category;
    skill.skills_list = skillsList;
  }
};

export const deleteSkills = async (id: number) => {
  webStorage.skills = webStorage.skills.filter((s: any) => s.id !== id);
};

// Profile operations
export const createProfile = async (profile: any) => {
  const id = webStorage.nextIds.profiles++;
  const now = new Date().toISOString();
  const newProfile = {
    id,
    ...profile,
    email: profile.email || '',
    phone: profile.phone || '',
    location: profile.location || '',
    summary: profile.summary || '',
    created_at: now,
    updated_at: now,
  };
  webStorage.profiles.push(newProfile);
  return id;
};

export const getProfile = async (id: number) => {
  return webStorage.profiles.find((p: any) => p.id === id);
};

export const updateProfile = async (id: number, profile: any) => {
  const prof = webStorage.profiles.find((p: any) => p.id === id);
  if (prof) {
    Object.assign(prof, profile);
    prof.updated_at = new Date().toISOString();
  }
};
