import { Platform } from 'react-native';

// Conditionally import SQLite only on native platforms
let SQLite: any = null;
if (Platform.OS !== 'web') {
  SQLite = require('expo-sqlite');
}

// Database instance
let db: any = null;

// Web fallback - in-memory storage
let webStorage: any = {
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
  if (Platform.OS === 'web') {
    console.log('Running on web - using in-memory storage');
    return null;
  }
  
  try {
    db = await SQLite.openDatabaseAsync('resumeBuilder.db');
    
    // Create tables
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        location TEXT,
        summary TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        profile_id INTEGER,
        title TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (profile_id) REFERENCES profiles (id)
      );
      
      CREATE TABLE IF NOT EXISTS experiences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resume_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT,
        start_date TEXT,
        end_date TEXT,
        current BOOLEAN DEFAULT 0,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
      );
      
      CREATE TABLE IF NOT EXISTS education (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resume_id INTEGER NOT NULL,
        degree TEXT NOT NULL,
        institution TEXT NOT NULL,
        location TEXT,
        start_date TEXT,
        end_date TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
      );
      
      CREATE TABLE IF NOT EXISTS skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        resume_id INTEGER NOT NULL,
        category TEXT NOT NULL,
        skills_list TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
      );
    `);
    
    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
};

export const getDatabase = () => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
};

// Profile operations
export const createProfile = async (profile: {
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
}) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO profiles (name, email, phone, location, summary) VALUES (?, ?, ?, ?, ?)',
    [profile.name, profile.email || '', profile.phone || '', profile.location || '', profile.summary || '']
  );
  return result.lastInsertRowId;
};

export const getProfile = async (id: number) => {
  const database = getDatabase();
  return await database.getFirstAsync('SELECT * FROM profiles WHERE id = ?', [id]);
};

export const updateProfile = async (id: number, profile: any) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE profiles SET name = ?, email = ?, phone = ?, location = ?, summary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [profile.name, profile.email, profile.phone, profile.location, profile.summary, id]
  );
};

// Resume operations
export const createResume = async (resume: { profile_id?: number; title: string }) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO resumes (profile_id, title) VALUES (?, ?)',
    [resume.profile_id || null, resume.title]
  );
  return result.lastInsertRowId;
};

export const getAllResumes = async () => {
  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM resumes ORDER BY updated_at DESC');
};

export const getResume = async (id: number) => {
  const database = getDatabase();
  return await database.getFirstAsync('SELECT * FROM resumes WHERE id = ?', [id]);
};

export const updateResume = async (id: number, title: string) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE resumes SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [title, id]
  );
};

export const deleteResume = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM resumes WHERE id = ?', [id]);
};

// Experience operations
export const addExperience = async (experience: {
  resume_id: number;
  title: string;
  company: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  current?: boolean;
  description?: string;
}) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO experiences (resume_id, title, company, location, start_date, end_date, current, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [
      experience.resume_id,
      experience.title,
      experience.company,
      experience.location || '',
      experience.start_date || '',
      experience.end_date || '',
      experience.current ? 1 : 0,
      experience.description || ''
    ]
  );
  return result.lastInsertRowId;
};

export const getExperiences = async (resumeId: number) => {
  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM experiences WHERE resume_id = ? ORDER BY start_date DESC', [resumeId]);
};

export const updateExperience = async (id: number, experience: any) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE experiences SET title = ?, company = ?, location = ?, start_date = ?, end_date = ?, current = ?, description = ? WHERE id = ?',
    [
      experience.title,
      experience.company,
      experience.location,
      experience.start_date,
      experience.end_date,
      experience.current ? 1 : 0,
      experience.description,
      id
    ]
  );
};

export const deleteExperience = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM experiences WHERE id = ?', [id]);
};

// Education operations
export const addEducation = async (education: {
  resume_id: number;
  degree: string;
  institution: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
}) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO education (resume_id, degree, institution, location, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [
      education.resume_id,
      education.degree,
      education.institution,
      education.location || '',
      education.start_date || '',
      education.end_date || '',
      education.description || ''
    ]
  );
  return result.lastInsertRowId;
};

export const getEducation = async (resumeId: number) => {
  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM education WHERE resume_id = ? ORDER BY start_date DESC', [resumeId]);
};

export const updateEducation = async (id: number, education: any) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE education SET degree = ?, institution = ?, location = ?, start_date = ?, end_date = ?, description = ? WHERE id = ?',
    [
      education.degree,
      education.institution,
      education.location,
      education.start_date,
      education.end_date,
      education.description,
      id
    ]
  );
};

export const deleteEducation = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM education WHERE id = ?', [id]);
};

// Skills operations
export const addSkills = async (skills: {
  resume_id: number;
  category: string;
  skills_list: string;
}) => {
  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO skills (resume_id, category, skills_list) VALUES (?, ?, ?)',
    [skills.resume_id, skills.category, skills.skills_list]
  );
  return result.lastInsertRowId;
};

export const getSkills = async (resumeId: number) => {
  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM skills WHERE resume_id = ?', [resumeId]);
};

export const updateSkills = async (id: number, category: string, skillsList: string) => {
  const database = getDatabase();
  await database.runAsync(
    'UPDATE skills SET category = ?, skills_list = ? WHERE id = ?',
    [category, skillsList, id]
  );
};

export const deleteSkills = async (id: number) => {
  const database = getDatabase();
  await database.runAsync('DELETE FROM skills WHERE id = ?', [id]);
};
