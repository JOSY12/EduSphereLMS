import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { LearningService, LEARNING_STORAGE } from './core/learning.service';
import { COURSES } from './data/courses';
import { lessonsOf, initialState, STORAGE_KEY } from './core/state';
import { PlayerPage } from './pages/player';
import { CatalogPage } from './pages/catalog';
import type { Course } from './models';
describe('learning workspace', () => {
  let values: Map<string, string>;
  beforeEach(async () => {
    values = new Map();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        {
          provide: LEARNING_STORAGE,
          useValue: {
            getItem: (key: string) => values.get(key) || null,
            setItem: (key: string, value: string) => values.set(key, value),
          },
        },
      ],
    }).compileComponents();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });
  it('renders authorship and updates day/night preferences', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('footer')?.textContent).toContain('Josmer Bertel Calle');
    TestBed.inject(LearningService).preferences({ theme: 'dark' });
    await fixture.whenStable();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(JSON.parse(values.get(STORAGE_KEY)!).theme).toBe('dark');
  });
  it('paginates results and resets pagination after a filter changes', async () => {
    const s = TestBed.inject(LearningService);
    s.courses.set(
      Array.from({ length: 30 }, (_, i) => ({
        ...COURSES[0],
        id: 'course-' + i,
        slug: 'course-' + i,
        title: 'Curso ' + i,
      })),
    );
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/catalog', CatalogPage);
    expect(page.paged()).toHaveLength(12);
    page.page.set(3);
    await harness.fixture.whenStable();
    expect(page.paged()).toHaveLength(6);
    page.query.set('Curso 29');
    await harness.fixture.whenStable();
    expect(page.page()).toBe(1);
    expect(page.filtered()).toHaveLength(1);
  });
  it('saves notes immediately and reuses the player safely across courses', async () => {
    const harness = await RouterTestingHarness.create();
    const first = COURSES[0],
      second = COURSES[1];
    const a = lessonsOf(first)[0],
      b = lessonsOf(second)[0];
    const player = await harness.navigateByUrl(
      '/course/' + first.slug + '?lesson=' + a.id,
      PlayerPage,
    );
    player.saveNote('Idea Angular');
    const next = await harness.navigateByUrl(
      '/course/' + second.slug + '?lesson=' + b.id,
      PlayerPage,
    );
    next.saveNote('Idea Tailwind');
    next.toggleComplete();
    const s = TestBed.inject(LearningService);
    expect(s.progress(first).notes[a.id]).toBe('Idea Angular');
    expect(s.progress(second).notes[b.id]).toBe('Idea Tailwind');
    expect(s.progress(second).completedLessons).toContain(b.id);
    expect(next.course()?.id).toBe(second.id);
  });
  it('opens official reading lessons with attribution instead of an empty video', async () => {
    const s = TestBed.inject(LearningService);
    const external: Course = {
      ...COURSES[0],
      id: 'official',
      slug: 'official',
      provider: 'Microsoft Learn',
      sourceUrl: 'https://learn.microsoft.com/training/',
      modules: [
        {
          id: 'guide',
          title: 'Guía',
          titleEn: 'Guide',
          lessons: [
            {
              id: 'reading',
              title: 'Introducción',
              titleEn: 'Introduction',
              youtubeId: '',
              duration: 0,
              url: 'https://learn.microsoft.com/en-us/training/modules/test/1-introduction',
              kind: 'reading',
            },
          ],
        },
      ],
    };
    s.courses.set([...COURSES, external]);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/course/official', PlayerPage);
    expect(harness.routeNativeElement?.querySelector('iframe')).toBeNull();
    expect(
      harness.routeNativeElement?.querySelector<HTMLAnchorElement>('.reader-panel a')?.href,
    ).toContain('learn.microsoft.com');
    expect(harness.routeNativeElement?.textContent).toContain('Microsoft Learn');
  });
  it('keeps stored data untouched when the catalog fails, then restores it on retry', async () => {
    const extra = { ...COURSES[0], id: 'new-course', slug: 'new-course' };
    const saved = { ...initialState(), enrolled: [extra.id] };
    const raw = JSON.stringify(saved);
    values.set(STORAGE_KEY, raw);
    const s = TestBed.inject(LearningService);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await s.initialize();
    s.enroll(COURSES[0].id);
    expect(s.catalogError()).toBe(true);
    expect(values.get(STORAGE_KEY)).toBe(raw);
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue({
          ok: true,
          json: async () => ({ generatedAt: '2026-11-15', courses: [...COURSES, extra] }),
        }),
    );
    await s.initialize();
    expect(s.catalogError()).toBe(false);
    expect(s.enrolledCourses().map((c) => c.id)).toEqual([extra.id]);
  });
  it('renders each destination with existing saved state', async () => {
    const s = TestBed.inject(LearningService),
      course = COURSES[0],
      lesson = lessonsOf(course)[0];
    s.enroll(course.id);
    s.favorite(course.id);
    s.dispatch({
      type: 'NOTE',
      courseId: course.id,
      lessonId: lesson.id,
      value: 'Recordar esta idea',
    });
    s.dispatch({ type: 'COMPLETE', courseId: course.id, lessonId: lesson.id });
    const harness = await RouterTestingHarness.create();
    for (const path of ['/dashboard', '/saved', '/progress', '/notes', '/settings']) {
      await harness.navigateByUrl(path);
      expect(harness.routeNativeElement?.querySelector('h1')).toBeTruthy();
      expect(harness.routeNativeElement?.textContent).not.toContain('undefined');
    }
  });
});
