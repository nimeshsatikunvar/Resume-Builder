// Local AI Service for Resume-JD Matching
// Uses rule-based algorithms for completely offline processing

export interface MatchResult {
  score: number; // 0-100
  missingKeywords: string[];
  matchedKeywords: string[];
  suggestions: string[];
}

// Common tech skills and keywords database
const TECH_KEYWORDS = [
  'javascript', 'typescript', 'python', 'java', 'react', 'angular', 'vue',
  'node', 'express', 'django', 'flask', 'spring', 'sql', 'mongodb', 'postgresql',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'ci/cd', 'git', 'agile', 'scrum',
  'api', 'rest', 'graphql', 'microservices', 'testing', 'jest', 'cypress',
  'html', 'css', 'sass', 'tailwind', 'bootstrap', 'webpack', 'vite', 'redux',
  'machine learning', 'ai', 'data science', 'analytics', 'tensorflow', 'pytorch'
];

const SOFT_SKILLS = [
  'leadership', 'communication', 'teamwork', 'problem solving', 'analytical',
  'project management', 'collaboration', 'mentoring', 'strategic thinking'
];

class LocalAIService {
  // Extract keywords from text
  private extractKeywords(text: string): string[] {
    const cleanText = text.toLowerCase()
      .replace(/[^a-z0-9\s+#.-]/g, ' ')
      .replace(/\s+/g, ' ');
    
    const words = cleanText.split(' ');
    const keywords: Set<string> = new Set();
    
    // Extract single words and common phrases
    for (let i = 0; i < words.length; i++) {
      const word = words[i].trim();
      if (word.length > 2) {
        keywords.add(word);
      }
      
      // Extract 2-word phrases
      if (i < words.length - 1) {
        const phrase = `${word} ${words[i + 1]}`;
        if (this.isValidPhrase(phrase)) {
          keywords.add(phrase);
        }
      }
      
      // Extract 3-word phrases
      if (i < words.length - 2) {
        const phrase = `${word} ${words[i + 1]} ${words[i + 2]}`;
        if (this.isValidPhrase(phrase)) {
          keywords.add(phrase);
        }
      }
    }
    
    return Array.from(keywords);
  }
  
  private isValidPhrase(phrase: string): boolean {
    // Check if phrase is in our known keywords
    return TECH_KEYWORDS.some(kw => phrase.includes(kw)) ||
           SOFT_SKILLS.some(kw => phrase.includes(kw));
  }
  
  // Calculate TF-IDF style importance score
  private calculateKeywordImportance(keyword: string, text: string): number {
    const occurrences = (text.toLowerCase().match(new RegExp(keyword, 'g')) || []).length;
    const position = text.toLowerCase().indexOf(keyword);
    
    // Keywords appearing earlier and more frequently are more important
    const frequencyScore = Math.min(occurrences / 5, 1) * 0.6;
    const positionScore = position === -1 ? 0 : (1 - position / text.length) * 0.4;
    
    return frequencyScore + positionScore;
  }
  
  // Main matching function
  public async matchResumeToJD(
    resumeText: string,
    jobDescription: string
  ): Promise<MatchResult> {
    // Extract keywords from both texts
    const resumeKeywords = this.extractKeywords(resumeText);
    const jdKeywords = this.extractKeywords(jobDescription);
    
    // Find technical and soft skills in JD
    const jdTechSkills = jdKeywords.filter(kw => 
      TECH_KEYWORDS.some(tech => kw.includes(tech))
    );
    const jdSoftSkills = jdKeywords.filter(kw => 
      SOFT_SKILLS.some(soft => kw.includes(soft))
    );
    
    // Calculate matches
    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];
    
    // Check technical skills (higher weight)
    jdTechSkills.forEach(skill => {
      const isMatched = resumeKeywords.some(rk => 
        rk.includes(skill) || skill.includes(rk)
      );
      
      if (isMatched) {
        matchedKeywords.push(skill);
      } else {
        missingKeywords.push(skill);
      }
    });
    
    // Check soft skills (lower weight)
    jdSoftSkills.forEach(skill => {
      const isMatched = resumeKeywords.some(rk => 
        rk.includes(skill) || skill.includes(rk)
      );
      
      if (isMatched && !matchedKeywords.includes(skill)) {
        matchedKeywords.push(skill);
      } else if (!isMatched && !missingKeywords.includes(skill)) {
        missingKeywords.push(skill);
      }
    });
    
    // Calculate score
    const totalKeywords = jdTechSkills.length + jdSoftSkills.length;
    const techMatchPercent = jdTechSkills.length > 0 
      ? (matchedKeywords.filter(mk => jdTechSkills.includes(mk)).length / jdTechSkills.length) 
      : 0;
    const softMatchPercent = jdSoftSkills.length > 0
      ? (matchedKeywords.filter(mk => jdSoftSkills.includes(mk)).length / jdSoftSkills.length)
      : 0;
    
    // Weighted score (tech skills = 70%, soft skills = 30%)
    const score = Math.round(
      (techMatchPercent * 0.7 + softMatchPercent * 0.3) * 100
    );
    
    // Generate suggestions
    const suggestions = this.generateSuggestions(
      missingKeywords,
      matchedKeywords,
      score
    );
    
    return {
      score: Math.min(score, 100),
      missingKeywords: missingKeywords.slice(0, 10), // Top 10 missing
      matchedKeywords: matchedKeywords.slice(0, 15), // Top 15 matched
      suggestions
    };
  }
  
  private generateSuggestions(
    missing: string[],
    matched: string[],
    score: number
  ): string[] {
    const suggestions: string[] = [];
    
    if (score < 50) {
      suggestions.push('Your resume needs significant improvements to match this job description.');
    } else if (score < 70) {
      suggestions.push('Good start! Add more relevant keywords to improve your match.');
    } else if (score < 85) {
      suggestions.push('Strong match! A few additions could make it even better.');
    } else {
      suggestions.push('Excellent match! Your resume aligns well with this job.');
    }
    
    if (missing.length > 0) {
      suggestions.push(`Consider adding these skills: ${missing.slice(0, 5).join(', ')}`);
    }
    
    if (matched.length > 0) {
      suggestions.push(`Highlight these matched skills: ${matched.slice(0, 5).join(', ')}`);
    }
    
    return suggestions;
  }
  
  // Parse LinkedIn profile text into structured data
  public parseLinkedInText(text: string): {
    experiences: any[];
    education: any[];
    skills: string[];
  } {
    const experiences: any[] = [];
    const education: any[] = [];
    const skills: string[] = [];
    
    // Simple parsing logic - look for common patterns
    const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    let currentSection = '';
    let currentItem: any = {};
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      
      // Detect sections
      if (line.includes('experience')) {
        currentSection = 'experience';
        continue;
      } else if (line.includes('education')) {
        currentSection = 'education';
        continue;
      } else if (line.includes('skill')) {
        currentSection = 'skills';
        continue;
      }
      
      // Parse experience
      if (currentSection === 'experience') {
        if (line.includes('·') || line.includes('-') || line.includes('present')) {
          // Likely a date range
          if (currentItem.title) {
            experiences.push(currentItem);
          }
          currentItem = { description: lines[i] };
        } else if (!currentItem.title) {
          currentItem.title = lines[i];
        } else if (!currentItem.company) {
          currentItem.company = lines[i];
        }
      }
      
      // Parse education
      if (currentSection === 'education') {
        if (!currentItem.institution) {
          currentItem.institution = lines[i];
        } else if (!currentItem.degree) {
          currentItem.degree = lines[i];
        } else if (line.includes('-') || line.includes('·')) {
          education.push(currentItem);
          currentItem = {};
        }
      }
      
      // Parse skills
      if (currentSection === 'skills') {
        const lineSkills = lines[i].split(/[,·•]/).map(s => s.trim()).filter(s => s.length > 0);
        skills.push(...lineSkills);
      }
    }
    
    // Push last item
    if (currentSection === 'experience' && currentItem.title) {
      experiences.push(currentItem);
    }
    if (currentSection === 'education' && currentItem.institution) {
      education.push(currentItem);
    }
    
    return { experiences, education, skills };
  }
}

export default new LocalAIService();
