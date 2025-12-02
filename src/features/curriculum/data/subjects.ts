export interface SubjectInfo {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface CurriculumSubjects {
  elementary: SubjectInfo[];
  middle: SubjectInfo[];
  high: SubjectInfo[];
}

export const subjects: CurriculumSubjects = {
  elementary: [
    { id: 'korean', name: '국어', icon: '📚', color: '#ef4444' },
    { id: 'math', name: '수학', icon: '🔢', color: '#3b82f6' },
    { id: 'social', name: '사회', icon: '🌍', color: '#22c55e' },
    { id: 'science', name: '과학', icon: '🔬', color: '#a855f7' },
    { id: 'english', name: '영어', icon: '🔤', color: '#f97316' },
    { id: 'moral', name: '도덕', icon: '💝', color: '#ec4899' },
    { id: 'practical', name: '실과', icon: '🛠️', color: '#14b8a6' },
    { id: 'pe', name: '체육', icon: '⚽', color: '#84cc16' },
    { id: 'music', name: '음악', icon: '🎵', color: '#06b6d4' },
    { id: 'art', name: '미술', icon: '🎨', color: '#f43f5e' },
  ],
  middle: [
    { id: 'korean', name: '국어', icon: '📚', color: '#ef4444' },
    { id: 'math', name: '수학', icon: '🔢', color: '#3b82f6' },
    { id: 'social', name: '사회', icon: '🌍', color: '#22c55e' },
    { id: 'history', name: '역사', icon: '🏛️', color: '#eab308' },
    { id: 'science', name: '과학', icon: '🔬', color: '#a855f7' },
    { id: 'english', name: '영어', icon: '🔤', color: '#f97316' },
    { id: 'moral', name: '도덕', icon: '💝', color: '#ec4899' },
    { id: 'tech-home', name: '기술·가정', icon: '🏠', color: '#14b8a6' },
    { id: 'info', name: '정보', icon: '💻', color: '#6366f1' },
    { id: 'pe', name: '체육', icon: '⚽', color: '#84cc16' },
    { id: 'music', name: '음악', icon: '🎵', color: '#06b6d4' },
    { id: 'art', name: '미술', icon: '🎨', color: '#f43f5e' },
    { id: 'chinese', name: '한문', icon: '🀄', color: '#78716c' },
  ],
  high: [
    { id: 'korean', name: '국어', icon: '📚', color: '#ef4444' },
    { id: 'math', name: '수학', icon: '🔢', color: '#3b82f6' },
    { id: 'english', name: '영어', icon: '🔤', color: '#f97316' },
    { id: 'korean-history', name: '한국사', icon: '🏛️', color: '#eab308' },
    { id: 'integrated-social', name: '통합사회', icon: '🌍', color: '#22c55e' },
    { id: 'integrated-science', name: '통합과학', icon: '🔬', color: '#a855f7' },
    { id: 'physics', name: '물리학', icon: '⚛️', color: '#0ea5e9' },
    { id: 'chemistry', name: '화학', icon: '🧪', color: '#d946ef' },
    { id: 'biology', name: '생명과학', icon: '🧬', color: '#10b981' },
    { id: 'earth-science', name: '지구과학', icon: '🌏', color: '#06b6d4' },
    { id: 'politics', name: '정치와 법', icon: '⚖️', color: '#78716c' },
    { id: 'economics', name: '경제', icon: '💰', color: '#f59e0b' },
    { id: 'society-culture', name: '사회·문화', icon: '👥', color: '#ec4899' },
    { id: 'world-history', name: '세계사', icon: '🌐', color: '#8b5cf6' },
    { id: 'east-asian-history', name: '동아시아사', icon: '🗾', color: '#f43f5e' },
    { id: 'world-geography', name: '세계지리', icon: '🗺️', color: '#14b8a6' },
    { id: 'korean-geography', name: '한국지리', icon: '🏔️', color: '#84cc16' },
    { id: 'ethics', name: '생활과 윤리', icon: '💝', color: '#fb923c' },
    { id: 'info', name: '정보', icon: '💻', color: '#6366f1' },
  ],
};

export function getSubjectsByLevel(
  level: 'elementary' | 'middle' | 'high'
): SubjectInfo[] {
  return subjects[level];
}

export function getSubjectInfo(
  level: 'elementary' | 'middle' | 'high',
  subjectId: string
): SubjectInfo | undefined {
  return subjects[level].find((s) => s.id === subjectId);
}

export const grades = {
  elementary: [1, 2, 3, 4, 5, 6],
  middle: [1, 2, 3],
  high: [1, 2, 3],
};

export function getGradesByLevel(
  level: 'elementary' | 'middle' | 'high'
): number[] {
  return grades[level];
}

export const schoolLevels = [
  { id: 'elementary', name: '초등학교', grades: 6 },
  { id: 'middle', name: '중학교', grades: 3 },
  { id: 'high', name: '고등학교', grades: 3 },
];
