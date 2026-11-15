import { Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import type { Course, Lang, LearningState, StorageLike } from '../models';
import { COURSES } from '../data/courses';
import {
  STORAGE_KEY,
  loadState,
  reduceState,
  courseProgress,
  completedSeconds,
  percentOf,
  resumeLesson,
  weeklySeconds,
  type LearningAction,
} from './state';
export const LEARNING_STORAGE = new InjectionToken<StorageLike | null>('learning-storage', {
  providedIn: 'root',
  factory: () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  },
});
@Injectable({ providedIn: 'root' })
export class LearningService {
  private readonly storage = inject(LEARNING_STORAGE);
  private readonly loaded = loadState(this.storage);
  private readonly value = signal(this.loaded.state);
  readonly state = this.value.asReadonly();
  readonly courses = signal<Course[]>(COURSES);
  readonly catalogError = signal(false);
  readonly catalogDate = signal('');
  readonly catalogReady = signal(false);
  readonly storageError = signal(this.loaded.error);
  readonly today = signal(Date.now());
  readonly lang = computed(() => this.state().lang);
  readonly enrolledCourses = computed(() =>
    this.courses().filter((course) => this.state().enrolled.includes(course.id)),
  );
  readonly favoriteCourses = computed(() =>
    this.courses().filter((course) => this.state().favorites.includes(course.id)),
  );
  readonly completedCount = computed(() =>
    this.enrolledCourses().reduce(
      (sum, course) => sum + this.progress(course).completedLessons.length,
      0,
    ),
  );
  readonly completedMinutes = computed(() =>
    Math.round(
      this.enrolledCourses().reduce(
        (sum, course) => sum + completedSeconds(this.state(), course),
        0,
      ) / 60,
    ),
  );
  readonly averageProgress = computed(() =>
    this.enrolledCourses().length
      ? Math.round(
          this.enrolledCourses().reduce((sum, course) => sum + this.percent(course), 0) /
            this.enrolledCourses().length,
        )
      : 0,
  );
  readonly weeklyMinutes = computed(() =>
    Math.round(weeklySeconds(this.state(), this.today(), this.courses()) / 60),
  );
  readonly notes = computed(() =>
    this.courses().flatMap((course) =>
      Object.entries(this.progress(course).notes)
        .filter(([, text]) => text.trim())
        .map(([lessonId, text]) => ({
          course,
          lessonId,
          text,
          lesson: course.modules
            .flatMap((m) => m.lessons)
            .find((lesson) => lesson.id === lessonId)!,
        })),
    ),
  );
  async initialize(): Promise<void> {
    try {
      const response = await fetch('/catalog/catalog.json', { signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('catalog unavailable');
      const data = await response.json();
      if (
        !Array.isArray(data.courses) ||
        data.courses.length < 6 ||
        data.courses.some(
          (c: Course) =>
            !c.id ||
            !c.slug ||
            !Array.isArray(c.modules) ||
            !c.modules.length ||
            c.modules.some((m) => !Array.isArray(m.lessons) || !m.lessons.length),
        )
      )
        throw new Error('invalid catalog');
      this.courses.set(data.courses);
      const loaded = loadState(this.storage, data.courses);
      this.value.set(loaded.state);
      this.storageError.set(loaded.error);
      this.catalogDate.set(data.generatedAt);
      this.catalogError.set(false);
    } catch {
      this.catalogError.set(true);
    } finally {
      this.catalogReady.set(true);
    }
  }
  cover(course: Course): string {
    return '/covers/' + (course.cover || course.id) + '.svg';
  }
  text(es: string, en: string): string {
    return this.lang() === 'es' ? es : en;
  }
  title(course: Course): string {
    return this.lang() === 'es' ? course.title : course.titleEn;
  }
  area(name: string): string {
    const names: Record<string, string> = {
      Lenguajes: 'Languages',
      Datos: 'Data',
      'Inteligencia artificial': 'Artificial intelligence',
      Seguridad: 'Security',
    };
    return this.lang() === 'en' ? names[name] || name : name;
  }
  description(course: Course): string {
    return this.lang() === 'es' ? course.description : course.descriptionEn;
  }
  progress(course: Course) {
    return courseProgress(this.state(), course);
  }
  percent(course: Course) {
    return percentOf(this.state(), course);
  }
  resume(course: Course) {
    return resumeLesson(this.state(), course);
  }
  isEnrolled(id: string) {
    return this.state().enrolled.includes(id);
  }
  isFavorite(id: string) {
    return this.state().favorites.includes(id);
  }
  dispatch(action: LearningAction): void {
    if (this.catalogError()) return;
    const next = reduceState(this.state(), action, Date.now(), this.courses());
    if (next === this.state()) return;
    this.value.set(next);
    try {
      if (!this.storage) throw new Error('unavailable');
      this.storage.setItem(STORAGE_KEY, JSON.stringify(next));
      this.storageError.set(false);
    } catch {
      this.storageError.set(true);
    }
  }
  enroll(id: string) {
    this.dispatch({ type: 'ENROLL', courseId: id });
  }
  favorite(id: string) {
    this.dispatch({ type: 'FAVORITE', courseId: id });
  }
  preferences(
    value: Partial<Pick<LearningState, 'lang' | 'theme' | 'weeklyGoal' | 'displayName'>>,
  ) {
    this.dispatch({ type: 'PREFERENCES', value });
  }
  setLang(lang: Lang) {
    this.preferences({ lang });
  }
  sync() {
    const next = loadState(this.storage, this.courses());
    if (!next.error) {
      this.value.set(next.state);
      this.storageError.set(false);
    }
  }
  export() {
    return JSON.stringify({ ...this.state(), exportedAt: new Date().toISOString() }, null, 2);
  }
}
