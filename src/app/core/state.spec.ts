import { describe, it, expect } from 'vitest';
import { COURSES } from '../data/courses';
import {
  initialState,
  reduceState,
  loadState,
  normalizeState,
  lessonsOf,
  percentOf,
  filterCourses,
  weeklySeconds,
  STORAGE_KEY,
} from './state';
const course = COURSES[0],
  lesson = lessonsOf(course)[0];
describe('learning persistence and progress', () => {
  it('migrates existing enrollments, completions and notes without inventing dates', () => {
    const values: Record<string, string> = {
      es_enrolled: JSON.stringify([course.id, 'missing']),
      es_lang: 'en',
      ['es_prog_' + course.id]: JSON.stringify({
        completedLessons: [lesson.id, lesson.id, 'missing'],
        lastWatchedLesson: lesson.id,
        notes: { [lesson.id]: 'Una idea' },
      }),
    };
    const result = loadState({ getItem: (key) => values[key] || null, setItem: () => {} });
    expect(result.error).toBe(false);
    expect(result.state.enrolled).toEqual([course.id]);
    expect(result.state.lang).toBe('en');
    expect(result.state.progress[course.id].completedLessons).toEqual([lesson.id]);
    expect(result.state.progress[course.id].completedAt).toEqual({});
    expect(result.state.progress[course.id].notes[lesson.id]).toBe('Una idea');
  });
  it('makes completion idempotent and supports undo', () => {
    const action = { type: 'COMPLETE' as const, courseId: course.id, lessonId: lesson.id };
    const done = reduceState(initialState(), action, 1000000);
    expect(reduceState(done, action)).toBe(done);
    expect(done.progress[course.id].completedAt[lesson.id]).toBe(new Date(1000000).toISOString());
    expect(percentOf(done, course)).toBe(25);
    const undone = reduceState(done, { ...action, done: false });
    expect(undone.progress[course.id].completedAt).toEqual({});
    expect(percentOf(undone, course)).toBe(0);
  });
  it('keeps notes attached to their explicit course and lesson', () => {
    const second = lessonsOf(course)[1];
    let state = reduceState(initialState(), {
      type: 'NOTE',
      courseId: course.id,
      lessonId: lesson.id,
      value: 'Primera',
    });
    state = reduceState(state, { type: 'OPEN', courseId: course.id, lessonId: second.id });
    state = reduceState(state, {
      type: 'NOTE',
      courseId: course.id,
      lessonId: second.id,
      value: 'Segunda',
    });
    expect(state.progress[course.id].notes).toEqual({
      [lesson.id]: 'Primera',
      [second.id]: 'Segunda',
    });
  });
  it('restores expanded courses and preserves them when preferences change', () => {
    const extra = { ...course, id: 'new-course', slug: 'new-course' };
    const catalog = [...COURSES, extra];
    const saved = {
      ...initialState(),
      enrolled: [extra.id],
      favorites: [extra.id],
      progress: {
        [extra.id]: { completedLessons: [lesson.id], notes: { [lesson.id]: 'Keep me' } },
      },
    };
    const loaded = loadState(
      { getItem: (key) => (key === STORAGE_KEY ? JSON.stringify(saved) : null), setItem: () => {} },
      catalog,
    );
    const next = reduceState(
      loaded.state,
      { type: 'PREFERENCES', value: { theme: 'dark' } },
      Date.now(),
      catalog,
    );
    expect(next.enrolled).toContain(extra.id);
    expect(next.favorites).toContain(extra.id);
    expect(next.progress[extra.id].notes[lesson.id]).toBe('Keep me');
  });
  it('rejects incompatible backups and handles inaccessible storage', () => {
    expect(() => normalizeState({ foo: 'bar' })).toThrow();
    expect(loadState(null).error).toBe(true);
    expect(loadState({ getItem: () => '{broken', setItem: () => {} }).error).toBe(true);
  });
  it('searches accents and applies area and level together', () => {
    const values = filterCourses(
      COURSES,
      { query: 'fundamentos', category: 'Frontend', level: 'Intermedio', sort: 'title' },
      initialState(),
    );
    expect(values.some((c) => c.id === 'angular')).toBe(true);
    expect(
      filterCourses(
        COURSES,
        { query: 'NODE.JS', category: 'Frontend', level: 'all', sort: 'title' },
        initialState(),
      ),
    ).toEqual([]);
  });
  it('counts only this week’s known completed content duration', () => {
    const now = new Date(2026, 10, 11, 12).getTime();
    const state = reduceState(
      initialState(),
      { type: 'COMPLETE', courseId: course.id, lessonId: lesson.id },
      now,
    );
    expect(weeklySeconds(state, now)).toBe(lesson.duration);
    expect(weeklySeconds(state, new Date(2026, 10, 18, 12).getTime())).toBe(0);
  });
});
