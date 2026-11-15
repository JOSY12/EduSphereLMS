export interface Lesson {
  id: string;
  title: string;
  titleEn: string;
  youtubeId: string;
  duration: number;
  url?: string;
  kind?: 'reading' | 'practice';
}
export interface CourseModule {
  id: string;
  title: string;
  titleEn: string;
  lessons: Lesson[];
}
export interface Course {
  id: string;
  title: string;
  titleEn: string;
  slug: string;
  category: string;
  thumbnail: string;
  description: string;
  descriptionEn: string;
  level: 'Principiante' | 'Intermedio' | 'Avanzado';
  levelEn: 'Beginner' | 'Intermediate' | 'Advanced';
  totalDuration: number;
  modules: CourseModule[];
  instructor: string;
  rating: number;
  students: number;
  cover?: string;
  provider?: string;
  sourceUrl?: string;
  contentLanguage?: string;
}
export interface Progress {
  completedLessons: string[];
  lastWatchedLesson: string | null;
  notes: Record<string, string>;
  completedAt: Record<string, string>;
  lastOpenedAt: number;
}
export type Lang = 'es' | 'en';
export interface LearningState {
  version: 2;
  enrolled: string[];
  favorites: string[];
  progress: Record<string, Progress>;
  lang: Lang;
  theme: 'light' | 'dark';
  weeklyGoal: number;
  displayName: string;
}
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
