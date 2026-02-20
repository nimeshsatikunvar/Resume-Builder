import { Platform } from 'react-native';

// Lazy-load SQLite only when needed on native platforms
let SQLite: any = null;

const getSQLite = () => {
  if (Platform.OS === 'web') {
    return null;
  }
  if (!SQLite) {
    try {
      // Use require with a dynamic variable to prevent Metro from bundling for web
      const moduleName = 'expo' + '-' + 'sqlite';
      SQLite = require(moduleName);
    } catch (e) {
      console.warn('SQLite not available:', e);
    }
  }
  return SQLite;
};

// Database instance
let db: any = null;

// Web fallback - in-memory storage with AsyncStorage-like interface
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
  if (Platform.OS === 'web') {
    console.log('Running on web - using in-memory storage');
    return null;
  }
  
  const SQLiteModule = getSQLite();
  if (!SQLiteModule) {
    console.log('SQLite not available - using in-memory storage');
    return null;
  }
  
  try {
    db = await SQLiteModule.openDatabaseAsync('resumeBuilder.db');
    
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
  if (Platform.OS === 'web' || !SQLite) {
    return null; // Use web storage functions instead
  }
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase first.');
  }
  return db;
};

// Resume operations
export const createResume = async (resume: { profile_id?: number; title: string }) => {
  if (Platform.OS === 'web' || !db) {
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
  }

  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO resumes (profile_id, title) VALUES (?, ?)',
    [resume.profile_id || null, resume.title]
  );
  return result.lastInsertRowId;
};

export const getAllResumes = async () => {
  if (Platform.OS === 'web' || !db) {
    return [...webStorage.resumes].sort((a, b) => 
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  }

  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM resumes ORDER BY updated_at DESC');
};

export const getResume = async (id: number) => {
  if (Platform.OS === 'web' || !db) {
    return webStorage.resumes.find((r: any) => r.id === id);
  }

  const database = getDatabase();
  return await database.getFirstAsync('SELECT * FROM resumes WHERE id = ?', [id]);
};

export const updateResume = async (id: number, title: string) => {
  if (Platform.OS === 'web' || !db) {
    const resume = webStorage.resumes.find((r: any) => r.id === id);
    if (resume) {
      resume.title = title;
      resume.updated_at = new Date().toISOString();
    }
    return;
  }

  const database = getDatabase();
  await database.runAsync(
    'UPDATE resumes SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [title, id]
  );
};

export const deleteResume = async (id: number) => {
  if (Platform.OS === 'web' || !db) {
    webStorage.resumes = webStorage.resumes.filter((r: any) => r.id !== id);
    webStorage.experiences = webStorage.experiences.filter((e: any) => e.resume_id !== id);
    webStorage.education = webStorage.education.filter((e: any) => e.resume_id !== id);
    webStorage.skills = webStorage.skills.filter((s: any) => s.resume_id !== id);
    return;
  }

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
  if (Platform.OS === 'web' || !db) {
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
  }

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
  if (Platform.OS === 'web' || !db) {
    return webStorage.experiences
      .filter((e: any) => e.resume_id === resumeId)
      .sort((a: any, b: any) => (b.start_date || '').localeCompare(a.start_date || ''));
  }

  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM experiences WHERE resume_id = ? ORDER BY start_date DESC', [resumeId]);
};

export const updateExperience = async (id: number, experience: any) => {
  if (Platform.OS === 'web' || !db) {
    const exp = webStorage.experiences.find((e: any) => e.id === id);
    if (exp) {
      Object.assign(exp, experience);
    }
    return;
  }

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
  if (Platform.OS === 'web' || !db) {
    webStorage.experiences = webStorage.experiences.filter((e: any) => e.id !== id);
    return;
  }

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
  if (Platform.OS === 'web' || !db) {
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
  }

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
  if (Platform.OS === 'web' || !db) {
    return webStorage.education
      .filter((e: any) => e.resume_id === resumeId)
      .sort((a: any, b: any) => (b.start_date || '').localeCompare(a.start_date || ''));
  }

  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM education WHERE resume_id = ? ORDER BY start_date DESC', [resumeId]);
};

export const updateEducation = async (id: number, education: any) => {
  if (Platform.OS === 'web' || !db) {
    const edu = webStorage.education.find((e: any) => e.id === id);
    if (edu) {
      Object.assign(edu, education);
    }
    return;
  }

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
  if (Platform.OS === 'web' || !db) {
    webStorage.education = webStorage.education.filter((e: any) => e.id !== id);
    return;
  }

  const database = getDatabase();
  await database.runAsync('DELETE FROM education WHERE id = ?', [id]);
};

// Skills operations
export const addSkills = async (skills: {
  resume_id: number;
  category: string;
  skills_list: string;
}) => {
  if (Platform.OS === 'web' || !db) {
    const id = webStorage.nextIds.skills++;
    const newSkills = {
      id,
      ...skills,
      created_at: new Date().toISOString(),
    };
    webStorage.skills.push(newSkills);
    return id;
  }

  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO skills (resume_id, category, skills_list) VALUES (?, ?, ?)',
    [skills.resume_id, skills.category, skills.skills_list]
  );
  return result.lastInsertRowId;
};

export const getSkills = async (resumeId: number) => {
  if (Platform.OS === 'web' || !db) {
    return webStorage.skills.filter((s: any) => s.resume_id === resumeId);
  }

  const database = getDatabase();
  return await database.getAllAsync('SELECT * FROM skills WHERE resume_id = ?', [resumeId]);
};

export const updateSkills = async (id: number, category: string, skillsList: string) => {
  if (Platform.OS === 'web' || !db) {
    const skill = webStorage.skills.find((s: any) => s.id === id);
    if (skill) {
      skill.category = category;
      skill.skills_list = skillsList;
    }
    return;
  }

  const database = getDatabase();
  await database.runAsync(
    'UPDATE skills SET category = ?, skills_list = ? WHERE id = ?',
    [category, skillsList, id]
  );
};

export const deleteSkills = async (id: number) => {
  if (Platform.OS === 'web' || !db) {
    webStorage.skills = webStorage.skills.filter((s: any) => s.id !== id);
    return;
  }

  const database = getDatabase();
  await database.runAsync('DELETE FROM skills WHERE id = ?', [id]);
};

// Profile operations (for future use)
export const createProfile = async (profile: {
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  summary?: string;
}) => {
  if (Platform.OS === 'web' || !db) {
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
  }

  const database = getDatabase();
  const result = await database.runAsync(
    'INSERT INTO profiles (name, email, phone, location, summary) VALUES (?, ?, ?, ?, ?)',
    [profile.name, profile.email || '', profile.phone || '', profile.location || '', profile.summary || '']
  );
  return result.lastInsertRowId;
};

export const getProfile = async (id: number) => {
  if (Platform.OS === 'web' || !db) {
    return webStorage.profiles.find((p: any) => p.id === id);
  }

  const database = getDatabase();
  return await database.getFirstAsync('SELECT * FROM profiles WHERE id = ?', [id]);
};

export const updateProfile = async (id: number, profile: any) => {
  if (Platform.OS === 'web' || !db) {
    const prof = webStorage.profiles.find((p: any) => p.id === id);
    if (prof) {
      Object.assign(prof, profile);
      prof.updated_at = new Date().toISOString();
    }
    return;
  }

  const database = getDatabase();
  await database.runAsync(
    'UPDATE profiles SET name = ?, email = ?, phone = ?, location = ?, summary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [profile.name, profile.email, profile.phone, profile.location, profile.summary, id]
  );
};
