import { create } from 'zustand';

interface Resume {
  id: number;
  profile_id?: number;
  title: string;
  created_at: string;
  updated_at: string;
}

interface Experience {
  id?: number;
  resume_id: number;
  title: string;
  company: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  current?: boolean;
  description?: string;
}

interface Education {
  id?: number;
  resume_id: number;
  degree: string;
  institution: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  description?: string;
}

interface Skills {
  id?: number;
  resume_id: number;
  category: string;
  skills_list: string;
}

interface ResumeStore {
  resumes: Resume[];
  currentResume: Resume | null;
  experiences: Experience[];
  education: Education[];
  skills: Skills[];
  isPremium: boolean;
  
  setResumes: (resumes: Resume[]) => void;
  setCurrentResume: (resume: Resume | null) => void;
  setExperiences: (experiences: Experience[]) => void;
  setEducation: (education: Education[]) => void;
  setSkills: (skills: Skills[]) => void;
  setPremium: (isPremium: boolean) => void;
  
  addResume: (resume: Resume) => void;
  updateResume: (id: number, resume: Partial<Resume>) => void;
  deleteResume: (id: number) => void;
}

export const useResumeStore = create<ResumeStore>((set) => ({
  resumes: [],
  currentResume: null,
  experiences: [],
  education: [],
  skills: [],
  isPremium: false,
  
  setResumes: (resumes) => set({ resumes }),
  setCurrentResume: (resume) => set({ currentResume: resume }),
  setExperiences: (experiences) => set({ experiences }),
  setEducation: (education) => set({ education }),
  setSkills: (skills) => set({ skills }),
  setPremium: (isPremium) => set({ isPremium }),
  
  addResume: (resume) => set((state) => ({ 
    resumes: [resume, ...state.resumes] 
  })),
  
  updateResume: (id, updatedResume) => set((state) => ({
    resumes: state.resumes.map(r => r.id === id ? { ...r, ...updatedResume } : r)
  })),
  
  deleteResume: (id) => set((state) => ({
    resumes: state.resumes.filter(r => r.id !== id)
  })),
}));
