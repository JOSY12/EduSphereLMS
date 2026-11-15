import type { Course, LearningState, Progress, StorageLike } from '../models';
import { COURSES } from '../data/courses';
export const STORAGE_KEY = 'edusphere:v2';
export const lessonsOf = (course: Course) => course.modules.flatMap((module) => module.lessons);
export const totalSeconds = (course: Course) =>
  lessonsOf(course).reduce((sum, lesson) => sum + lesson.duration, 0);
export const emptyProgress = (): Progress => ({
  completedLessons: [],
  lastWatchedLesson: null,
  notes: {},
  completedAt: {},
  lastOpenedAt: 0,
});
export const initialState = (): LearningState => ({
  version: 2,
  enrolled: [],
  favorites: [],
  progress: {},
  lang: 'es',
  theme: 'light',
  weeklyGoal: 60,
  displayName: '',
});
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const uniqueCourses = (value: unknown, catalog: Course[] = COURSES): string[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.filter(
            (id): id is string => typeof id === 'string' && catalog.some((c) => c.id === id),
          ),
        ),
      ]
    : [];
export const normalizeProgress = (input: unknown, course: Course): Progress => {
  const data = record(input);
  const ids = new Set(lessonsOf(course).map((lesson) => lesson.id));
  const completedLessons = Array.isArray(data['completedLessons'])
    ? [
        ...new Set(
          data['completedLessons'].filter(
            (id): id is string => typeof id === 'string' && ids.has(id),
          ),
        ),
      ]
    : [];
  const notes = Object.fromEntries(
    Object.entries(record(data['notes']))
      .filter(([id, text]) => ids.has(id) && typeof text === 'string')
      .map(([id, text]) => [id, (text as string).slice(0, 20000)]),
  );
  const completedAt = Object.fromEntries(
    Object.entries(record(data['completedAt'])).filter(
      ([id, value]) =>
        completedLessons.includes(id) &&
        typeof value === 'string' &&
        Number.isFinite(Date.parse(value)),
    ),
  );
  return {
    completedLessons,
    notes,
    completedAt: completedAt as Record<string, string>,
    lastWatchedLesson:
      typeof data['lastWatchedLesson'] === 'string' && ids.has(data['lastWatchedLesson'])
        ? data['lastWatchedLesson']
        : null,
    lastOpenedAt:
      typeof data['lastOpenedAt'] === 'number' && Number.isFinite(data['lastOpenedAt'])
        ? data['lastOpenedAt']
        : 0,
  };
};
export const normalizeState = (input: unknown, catalog: Course[] = COURSES): LearningState => {
  const data = record(input);
  if (
    data['version'] !== 2 ||
    !Array.isArray(data['enrolled']) ||
    !data['progress'] ||
    typeof data['progress'] !== 'object' ||
    Array.isArray(data['progress'])
  )
    throw new Error('invalid-backup');
  const progress: Record<string, Progress> = {};
  for (const course of catalog)
    if (Object.hasOwn(data['progress'], course.id))
      progress[course.id] = normalizeProgress(record(data['progress'])[course.id], course);
  return {
    version: 2,
    enrolled: uniqueCourses(data['enrolled'], catalog),
    favorites: uniqueCourses(data['favorites'], catalog),
    progress,
    lang: data['lang'] === 'en' ? 'en' : 'es',
    theme: data['theme'] === 'dark' ? 'dark' : 'light',
    weeklyGoal:
      typeof data['weeklyGoal'] === 'number'
        ? Math.max(15, Math.min(600, Math.round(data['weeklyGoal'])))
        : 60,
    displayName:
      typeof data['displayName'] === 'string' ? data['displayName'].trim().slice(0, 40) : '',
  };
};
export function loadState(
  storage: StorageLike | null,
  catalog: Course[] = COURSES,
): { state: LearningState; error: boolean } {
  if (!storage) return { state: initialState(), error: true };
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) return { state: normalizeState(JSON.parse(raw), catalog), error: false };
    const legacy = initialState();
    const enrolled = storage.getItem('es_enrolled');
    legacy.enrolled = enrolled ? uniqueCourses(JSON.parse(enrolled), catalog) : [];
    legacy.lang = storage.getItem('es_lang') === 'en' ? 'en' : 'es';
    for (const course of catalog) {
      const progress = storage.getItem('es_prog_' + course.id);
      if (progress) legacy.progress[course.id] = normalizeProgress(JSON.parse(progress), course);
    }
    return { state: legacy, error: false };
  } catch {
    return { state: initialState(), error: true };
  }
}
export const courseProgress = (state: LearningState, course: Course): Progress =>
  state.progress[course.id] || emptyProgress();
export const percentOf = (state: LearningState, course: Course) =>
  Math.round(
    (courseProgress(state, course).completedLessons.length /
      Math.max(1, lessonsOf(course).length)) *
      100,
  );
export const completedSeconds = (state: LearningState, course: Course) =>
  lessonsOf(course)
    .filter((lesson) => courseProgress(state, course).completedLessons.includes(lesson.id))
    .reduce((sum, lesson) => sum + lesson.duration, 0);
export const resumeLesson = (state: LearningState, course: Course) => {
  const progress = courseProgress(state, course);
  return (
    lessonsOf(course).find((lesson) => lesson.id === progress.lastWatchedLesson) ||
    lessonsOf(course).find((lesson) => !progress.completedLessons.includes(lesson.id)) ||
    lessonsOf(course)[0]
  );
};
export const localDate = (timestamp: number | string = Date.now()) => {
  const date = new Date(timestamp);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};
export const shiftDay = (day: string, count: number) => {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + count);
  return localDate(date.getTime());
};
export const weekStart = (day: string) =>
  shiftDay(day, -((new Date(day + 'T12:00:00').getDay() + 6) % 7));
export const weeklySeconds = (
  state: LearningState,
  now = Date.now(),
  catalog: Course[] = COURSES,
) => {
  const first = weekStart(localDate(now));
  return catalog.reduce(
    (sum, course) =>
      sum +
      lessonsOf(course)
        .filter((lesson) => {
          const date = courseProgress(state, course).completedAt[lesson.id];
          return date && localDate(date) >= first && localDate(date) <= localDate(now);
        })
        .reduce((seconds, lesson) => seconds + lesson.duration, 0),
    0,
  );
};
export const normalizeText = (value: string) =>
  value
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
export interface CourseFilters {
  query: string;
  category: string;
  level: string;
  sort: string;
}
export const filterCourses = (
  courses: Course[],
  filters: CourseFilters,
  state: LearningState,
): Course[] => {
  const query = normalizeText(filters.query);
  return courses
    .filter(
      (course) =>
        (!query ||
          normalizeText(
            [
              course.title,
              course.titleEn,
              course.description,
              course.descriptionEn,
              course.instructor,
              course.category,
            ].join(' '),
          ).includes(query)) &&
        (filters.category === 'all' || course.category === filters.category) &&
        (filters.level === 'all' || course.level === filters.level),
    )
    .sort((a, b) =>
      filters.sort === 'duration'
        ? totalSeconds(a) - totalSeconds(b)
        : filters.sort === 'title'
          ? a.title.localeCompare(b.title)
          : filters.sort === 'progress'
            ? percentOf(state, b) - percentOf(state, a)
            : 0,
    );
};
export type LearningAction =
  | { type: 'ENROLL'; courseId: string }
  | { type: 'FAVORITE'; courseId: string }
  | { type: 'COMPLETE'; courseId: string; lessonId: string; done?: boolean }
  | { type: 'OPEN'; courseId: string; lessonId: string }
  | { type: 'NOTE'; courseId: string; lessonId: string; value: string }
  | {
      type: 'PREFERENCES';
      value: Partial<Pick<LearningState, 'lang' | 'theme' | 'weeklyGoal' | 'displayName'>>;
    }
  | { type: 'IMPORT'; value: unknown };
export const reduceState = (
  state: LearningState,
  action: LearningAction,
  now = Date.now(),
  catalog: Course[] = COURSES,
): LearningState => {
  if (action.type === 'IMPORT') return normalizeState(action.value, catalog);
  if (action.type === 'PREFERENCES')
    return normalizeState({ ...state, ...action.value, version: 2 }, catalog);
  const course = catalog.find((entry) => entry.id === action.courseId);
  if (!course) return state;
  if (action.type === 'ENROLL')
    return state.enrolled.includes(course.id)
      ? state
      : { ...state, enrolled: [...state.enrolled, course.id] };
  if (action.type === 'FAVORITE')
    return {
      ...state,
      favorites: state.favorites.includes(course.id)
        ? state.favorites.filter((id) => id !== course.id)
        : [...state.favorites, course.id],
    };
  const lesson = lessonsOf(course).find((entry) => entry.id === action.lessonId);
  if (!lesson) return state;
  const current = courseProgress(state, course);
  let next: Progress;
  if (action.type === 'NOTE')
    next = { ...current, notes: { ...current.notes, [lesson.id]: action.value.slice(0, 20000) } };
  else if (action.type === 'OPEN')
    next = { ...current, lastWatchedLesson: lesson.id, lastOpenedAt: now };
  else {
    const done = action.done ?? true;
    if (current.completedLessons.includes(lesson.id) === done) return state;
    const completedAt = { ...current.completedAt };
    if (done) completedAt[lesson.id] = new Date(now).toISOString();
    else delete completedAt[lesson.id];
    next = {
      ...current,
      completedLessons: done
        ? [...current.completedLessons, lesson.id]
        : current.completedLessons.filter((id) => id !== lesson.id),
      completedAt,
    };
  }
  return {
    ...state,
    enrolled: state.enrolled.includes(course.id) ? state.enrolled : [...state.enrolled, course.id],
    progress: { ...state.progress, [course.id]: next },
  };
};
