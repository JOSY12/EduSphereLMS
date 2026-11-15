import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router, RouterLink, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, startWith } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { lessonsOf } from '../core/state';
import { LearningService } from '../core/learning.service';
import { Icon } from '../shared/icon';
import type { Lesson, Course } from '../models';
const DOCS: Record<string, string> = {
  angular: 'https://angular.dev/tutorials/learn-angular',
  tailwind: 'https://tailwindcss.com/docs',
  typescript: 'https://www.typescriptlang.org/docs/',
  rxjs: 'https://rxjs.dev/guide/overview',
  nodejs: 'https://nodejs.org/en/learn',
  docker: 'https://docs.docker.com/get-started/',
};
@Component({
  selector: 'page-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormsModule, Icon],
  template: `
    @if (course(); as c) {
      <div class="classroom-breadcrumb">
        <a routerLink="/dashboard">{{ s.text('Mi aprendizaje', 'My learning') }}</a
        ><span>/</span><span>{{ s.title(c) }}</span
        ><span class="classroom-label"
          ><span></span>{{ s.text('TU AULA VIRTUAL', 'YOUR CLASSROOM') }}</span
        >
      </div>
      <div class="classroom-layout">
        <div class="classroom-main">
          @if (current(); as lesson) {
            @if (lesson.youtubeId) {
              <section class="video-panel">
                <iframe
                  [src]="videoUrl()"
                  [title]="s.lang() === 'es' ? lesson.title : lesson.titleEn"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowfullscreen
                  referrerpolicy="strict-origin-when-cross-origin"
                ></iframe>
              </section>
            } @else {
              <section class="reader-panel">
                <span class="eyebrow"
                  >{{ c.provider || c.instructor }} ·
                  {{
                    lesson.kind === 'practice'
                      ? s.text('PRÁCTICA GUIADA', 'GUIDED PRACTICE')
                      : s.text('TUTORIAL OFICIAL', 'OFFICIAL TUTORIAL')
                  }}</span
                ><ui-icon name="book" [size]="27" />
                <h2>{{ s.lang() === 'es' ? lesson.title : lesson.titleEn }}</h2>
                <p>
                  {{
                    s.text(
                      'Abre la lección en su plataforma oficial. Al volver, guarda tus ideas y marca lo que completaste.',
                      'Open the lesson on its official platform. When you return, save your ideas and mark what you completed.'
                    )
                  }}
                </p>
                <a
                  class="button button-primary"
                  [href]="source(lesson)"
                  target="_blank"
                  rel="noopener noreferrer"
                  >{{ s.text('Abrir lección', 'Open lesson') }}<ui-icon name="diagonal" [size]="16"
                /></a>
                <p>
                  {{
                    s.text(
                      'La fuente puede requerir una cuenta o recursos propios para algunos ejercicios. El contenido conserva su idioma original.',
                      'The source may require an account or your own resources for some exercises. Content keeps its original language.'
                    )
                  }}
                </p>
              </section>
            }
            <div class="lesson-heading">
              <div>
                <span class="eyebrow"
                  >{{ s.text('LECCIÓN', 'LESSON') }} {{ currentIndex() + 1 }} /
                  {{ lessons().length }} <span>·</span> {{ c.category }}</span
                >
                <h1>{{ s.lang() === 'es' ? lesson.title : lesson.titleEn }}</h1>
                <div class="lesson-credit">
                  <span class="instructor-avatar">{{ c.instructor.slice(0, 1) }}</span
                  >{{ c.instructor }}<span>·</span
                  >{{
                    lesson.duration
                      ? Math.round(lesson.duration / 60) + ' min'
                      : s.text('A tu ritmo', 'Self-paced')
                  }}
                </div>
              </div>
              <button
                class="button"
                [class.button-primary]="!isDone(lesson.id)"
                [class.button-complete]="isDone(lesson.id)"
                [attr.aria-pressed]="isDone(lesson.id)"
                (click)="toggleComplete()"
              >
                <ui-icon name="check" [size]="16" />{{
                  isDone(lesson.id)
                    ? s.text('Lección completada', 'Lesson completed')
                    : s.text('Marcar completada', 'Mark complete')
                }}
              </button>
            </div>
            <div
              class="lesson-tabs"
              role="tablist"
              [attr.aria-label]="s.text('Contenido de la lección', 'Lesson content')"
            >
              @for (item of tabs; track item.id; let i = $index) {
                <button
                  role="tab"
                  [id]="'lesson-tab-' + item.id"
                  [attr.aria-selected]="tab() === item.id"
                  [attr.aria-controls]="'lesson-panel-' + item.id"
                  [tabIndex]="tab() === item.id ? 0 : -1"
                  (click)="tab.set(item.id)"
                  (keydown.arrowright)="moveTab(i, 1, $event)"
                  (keydown.arrowleft)="moveTab(i, -1, $event)"
                >
                  <ui-icon [name]="item.icon" [size]="16" />{{ s.text(item.es, item.en) }}
                  @if (item.id === 'notes' && note().trim()) {
                    <span class="has-note"></span>
                  }
                </button>
              }
            </div>
            <div
              class="lesson-content"
              role="tabpanel"
              [id]="'lesson-panel-' + tab()"
              [attr.aria-labelledby]="'lesson-tab-' + tab()"
            >
              @if (tab() === 'overview') {
                <h2>
                  {{ s.text('De la curiosidad a la práctica.', 'From curiosity to practice.') }}
                </h2>
                <p>{{ s.description(c) }}</p>
                <div class="practice-callout">
                  <ui-icon name="target" [size]="24" />
                  <div>
                    <h3>{{ s.text('Hazlo tuyo', 'Make it yours') }}</h3>
                    <p>
                      {{
                        s.text(
                          'Escribe una idea clave y aplícala en un ejemplo propio antes de pasar a la siguiente lección.',
                          'Write down one key idea and apply it in your own example before moving to the next lesson.'
                        )
                      }}
                    </p>
                  </div>
                </div>
                <a
                  class="text-link external-link"
                  [href]="source(lesson)"
                  target="_blank"
                  rel="noopener noreferrer"
                  >{{
                    lesson.youtubeId
                      ? s.text('Abrir video original en YouTube', 'Open original video on YouTube')
                      : s.text('Abrir tutorial original', 'Open original tutorial')
                  }}<ui-icon name="diagonal" [size]="14"
                /></a>
                <p class="source-note">
                  {{
                    s.text(
                      'Contenido de sus respectivos autores. La disponibilidad depende de la plataforma de origen. Las duraciones son estimadas; las lecturas sin duración se realizan a tu ritmo.',
                      'Content by its respective authors. Availability depends on the source platform. Durations are estimates; readings without a duration are self-paced.'
                    )
                  }}
                </p>
              }
              @if (tab() === 'notes') {
                <div class="notes-heading">
                  <div>
                    <h2>
                      {{ s.text('Las ideas que te llevas.', 'The ideas you take with you.') }}
                    </h2>
                    <p>
                      {{
                        s.text(
                          'Este apunte pertenece a esta lección. Se guarda al escribir.',
                          'This note belongs to this lesson. It saves as you type.'
                        )
                      }}
                    </p>
                  </div>
                  <span class="save-indicator" [class.error]="s.storageError()"
                    ><ui-icon [name]="s.storageError() ? 'info' : 'check'" [size]="13" />{{
                      s.storageError()
                        ? s.text('Solo en memoria', 'In memory only')
                        : s.text('Guardado local', 'Saved locally')
                    }}</span
                  >
                </div>
                <label class="visually-hidden" for="lesson-notes">{{
                  s.text('Apuntes de la lección', 'Lesson notes')
                }}</label
                ><textarea
                  id="lesson-notes"
                  class="lesson-notes"
                  maxlength="20000"
                  [ngModel]="note()"
                  (ngModelChange)="saveNote($event)"
                  [placeholder]="
                    s.text(
                      'Una idea, una pregunta, algo que quieras construir…',
                      'An idea, a question, something you want to build…'
                    )
                  "
                ></textarea>
                <div class="notes-footer">
                  <span>{{ note().length }} / 20.000</span
                  ><a routerLink="/notes" class="text-link"
                    >{{ s.text('Ver mi cuaderno', 'View my notebook')
                    }}<ui-icon name="arrow" [size]="14"
                  /></a>
                </div>
              }
              @if (tab() === 'resources') {
                <h2>{{ s.text('Sigue el hilo.', 'Keep exploring.') }}</h2>
                <p>
                  {{
                    s.text(
                      'Referencias para profundizar y volver cuando las necesites.',
                      'References to go deeper and revisit when you need them.'
                    )
                  }}
                </p>
                <a class="resource-card" [href]="docs(c)" target="_blank" rel="noopener noreferrer"
                  ><span class="resource-icon"><ui-icon name="book" /></span>
                  <div>
                    <strong>{{ s.text('Documentación oficial', 'Official documentation') }}</strong
                    ><span
                      >{{ s.text('Guías y referencias de', 'Guides and references for') }}
                      {{ c.provider || c.instructor }}</span
                    >
                  </div>
                  <ui-icon name="diagonal" [size]="18" /></a
                ><a
                  class="resource-card"
                  [href]="source(lesson)"
                  target="_blank"
                  rel="noopener noreferrer"
                  ><span class="resource-icon coral"><ui-icon name="play" /></span>
                  <div>
                    <strong>{{
                      s.text('Fuente original de la lección', 'Original lesson source')
                    }}</strong
                    ><span
                      >{{ lesson.youtubeId ? 'YouTube' : c.provider }} · {{ c.instructor }}</span
                    >
                  </div>
                  <ui-icon name="diagonal" [size]="18"
                /></a>
              }
            </div>
            <div class="lesson-navigation">
              <button
                class="button button-plain"
                [disabled]="currentIndex() === 0"
                (click)="changeLesson(-1)"
              >
                <span>←</span>{{ s.text('Anterior', 'Previous') }}</button
              ><span>{{ currentIndex() + 1 }} {{ s.text('de', 'of') }} {{ lessons().length }}</span
              ><button
                class="button button-primary"
                [disabled]="currentIndex() >= lessons().length - 1"
                (click)="changeLesson(1)"
              >
                {{ s.text('Siguiente lección', 'Next lesson') }}<ui-icon name="arrow" [size]="16" />
              </button>
            </div>
          }
        </div>
        <aside class="course-outline">
          <div class="outline-heading">
            <span class="eyebrow">{{
              s.text('TU RUTA DE APRENDIZAJE', 'YOUR LEARNING PATH')
            }}</span>
            <h2>{{ s.title(c) }}</h2>
            <div class="outline-progress">
              <span
                >{{ s.progress(c).completedLessons.length }}/{{ lessons().length }}
                {{ s.text('lecciones', 'lessons') }}</span
              ><strong>{{ s.percent(c) }}%</strong>
            </div>
            <div
              class="progress-track"
              role="progressbar"
              [attr.aria-label]="s.text('Progreso del curso', 'Course progress')"
              [attr.aria-valuenow]="s.percent(c)"
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span [style.width.%]="s.percent(c)"></span>
            </div>
          </div>
          @for (module of c.modules; track module.id; let index = $index) {
            <section class="outline-module">
              <button
                class="module-toggle"
                (click)="toggleModule(module.id)"
                [attr.aria-expanded]="isModuleOpen(module.id)"
              >
                <span>{{ String(index + 1).padStart(2, '0') }}</span
                ><strong>{{ s.lang() === 'es' ? module.title : module.titleEn }}</strong
                ><ui-icon [name]="isModuleOpen(module.id) ? 'down' : 'chevron'" [size]="15" />
              </button>
              @if (isModuleOpen(module.id)) {
                <div class="module-lessons">
                  @for (lesson of module.lessons; track lesson.id) {
                    <button
                      class="outline-lesson"
                      [class.current]="current()?.id === lesson.id"
                      (click)="selectLesson(lesson)"
                      [attr.aria-current]="current()?.id === lesson.id ? 'step' : null"
                    >
                      <span class="lesson-status" [class.done]="isDone(lesson.id)"
                        ><ui-icon [name]="isDone(lesson.id) ? 'check' : 'play'" [size]="13" /></span
                      ><span class="outline-lesson-copy"
                        ><strong>{{ s.lang() === 'es' ? lesson.title : lesson.titleEn }}</strong
                        ><small>{{
                          lesson.duration
                            ? Math.round(lesson.duration / 60) + ' min'
                            : s.text('A tu ritmo', 'Self-paced')
                        }}</small></span
                      >
                    </button>
                  }
                </div>
              }
            </section>
          }
          <div class="outline-reminder">
            <ui-icon name="bookmark" [size]="23" />
            <h3>{{ s.text('Aprender no es una carrera.', 'Learning is not a race.') }}</h3>
            <p>
              {{
                s.text(
                  'Tu progreso queda guardado. Vuelve cuando tengas espacio para el siguiente paso.',
                  'Your progress is saved. Come back when you have room for the next step.'
                )
              }}
            </p>
            <button class="text-link" (click)="s.favorite(c.id)">
              {{
                s.isFavorite(c.id)
                  ? s.text('Quitar de guardados', 'Remove from saved')
                  : s.text('Guardar este curso', 'Save this course')
              }}<ui-icon name="arrow" [size]="13" />
            </button>
          </div>
        </aside>
      </div>
    } @else {
      <div class="empty-state not-found">
        <span class="eyebrow">404 / EDUSPHERE</span>
        <h1>{{ s.text('Ese camino no está en el mapa.', 'That path is not on the map.') }}</h1>
        <p>
          {{
            s.text(
              'El curso no existe o su enlace cambió. Hay otros temas por descubrir.',
              'This course does not exist or its link changed. There are other topics to discover.'
            )
          }}
        </p>
        <a routerLink="/catalog" class="button button-primary"
          >{{ s.text('Volver al catálogo', 'Back to the catalog') }}<ui-icon name="arrow"
        /></a>
      </div>
    }
  `,
})
export class PlayerPage {
  readonly s = inject(LearningService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  readonly slug = signal('');
  readonly lessonId = signal('');
  readonly tab = signal('overview');
  readonly openModules = signal(new Set<string>());
  readonly course = computed(() => this.s.courses().find((c) => c.slug === this.slug()) || null);
  readonly lessons = computed(() => (this.course() ? lessonsOf(this.course()!) : []));
  readonly current = computed<Lesson | null>(
    () => this.lessons().find((l) => l.id === this.lessonId()) || this.lessons()[0] || null,
  );
  readonly currentIndex = computed(() =>
    this.lessons().findIndex((l) => l.id === this.current()?.id),
  );
  readonly note = computed(() =>
    this.course() && this.current()
      ? this.s.progress(this.course()!).notes[this.current()!.id] || ''
      : '',
  );
  readonly videoUrl = computed(() => {
    const id = this.current()?.youtubeId;
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      id && /^[a-zA-Z0-9_-]{11}$/.test(id)
        ? 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0'
        : 'about:blank',
    );
  });
  readonly tabs = [
    { id: 'overview', es: 'La lección', en: 'The lesson', icon: 'book' },
    { id: 'notes', es: 'Mis apuntes', en: 'My notes', icon: 'note' },
    { id: 'resources', es: 'Recursos', en: 'Resources', icon: 'globe' },
  ];
  readonly Math = Math;
  readonly String = String;
  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        startWith(null),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.slug.set(this.route.snapshot.paramMap.get('slug') || '');
        const course = this.course();
        if (!course) return;
        const target =
          lessonsOf(course).find(
            (lesson) => lesson.id === this.route.snapshot.queryParamMap.get('lesson'),
          ) || this.s.resume(course);
        if (!target) return;
        this.lessonId.set(target.id);
        this.s.dispatch({ type: 'OPEN', courseId: course.id, lessonId: target.id });
        const module = course.modules.find((m) => m.lessons.some((l) => l.id === target.id));
        if (module) this.openModules.update((old) => new Set([...old, module.id]));
      });
  }
  docs(course: Course) {
    return course.sourceUrl || DOCS[course.id] || 'https://www.freecodecamp.org/learn/';
  }
  source(lesson: Lesson) {
    const url = lesson.youtubeId
      ? 'https://www.youtube.com/watch?v=' + lesson.youtubeId
      : lesson.url || this.docs(this.course()!);
    return this.s.lang() === 'es' && this.course()?.contentLanguage === 'es/en'
      ? url.replace('learn.microsoft.com/en-us/', 'learn.microsoft.com/es-es/')
      : url;
  }
  isDone(id: string) {
    const c = this.course();
    return c ? this.s.progress(c).completedLessons.includes(id) : false;
  }
  selectLesson(lesson: Lesson) {
    const c = this.course();
    if (c) this.router.navigate(['/course', c.slug], { queryParams: { lesson: lesson.id } });
  }
  changeLesson(offset: number) {
    const lesson = this.lessons()[this.currentIndex() + offset];
    if (lesson) this.selectLesson(lesson);
  }
  toggleComplete() {
    const c = this.course(),
      lesson = this.current();
    if (c && lesson)
      this.s.dispatch({
        type: 'COMPLETE',
        courseId: c.id,
        lessonId: lesson.id,
        done: !this.isDone(lesson.id),
      });
  }
  saveNote(value: string) {
    const c = this.course(),
      lesson = this.current();
    if (c && lesson) this.s.dispatch({ type: 'NOTE', courseId: c.id, lessonId: lesson.id, value });
  }
  toggleModule(id: string) {
    this.openModules.update((old) => {
      const next = new Set(old);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }
  isModuleOpen(id: string) {
    return this.openModules().has(id);
  }
  moveTab(index: number, offset: number, event: Event) {
    event.preventDefault();
    const next = (index + offset + this.tabs.length) % this.tabs.length;
    this.tab.set(this.tabs[next].id);
    const target = event.currentTarget as HTMLElement;
    (target.parentElement?.children[next] as HTMLElement)?.focus();
  }
}
