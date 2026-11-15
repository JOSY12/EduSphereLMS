import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LearningService } from '../core/learning.service';
import { normalizeText, localDate, shiftDay, lessonsOf, completedSeconds } from '../core/state';
import { CourseCard } from '../shared/course-card';
import { Icon } from '../shared/icon';
import type { Course } from '../models';
@Component({
  selector: 'page-saved',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CourseCard, Icon],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{
          s.text('HAZLE ESPACIO A LA CURIOSIDAD', 'MAKE ROOM FOR CURIOSITY')
        }}</span>
        <h1>{{ s.text('Ideas para el próximo paso.', 'Ideas for the next step.') }}</h1>
        <p>
          {{
            s.text(
              'Los cursos que guardaste para descubrir a tu ritmo.',
              'The courses you saved to discover at your own pace.'
            )
          }}
        </p>
      </div>
      <span class="workspace-tag"
        >{{ s.favoriteCourses().length }} {{ s.text('guardados', 'saved') }}</span
      >
    </div>
    @if (s.favoriteCourses().length) {
      <div class="course-grid">
        @for (course of s.favoriteCourses(); track course.id) {
          <course-card [course]="course" />
        }
      </div>
    } @else {
      <div class="empty-state">
        <span class="empty-icon"><ui-icon name="bookmark" [size]="30" /></span>
        <h2>{{ s.text('Lo que te inspira merece quedarse.', 'Keep what inspires you.') }}</h2>
        <p>
          {{
            s.text(
              'Toca el marcador de un curso para guardarlo aquí.',
              'Tap a course bookmark to save it here.'
            )
          }}
        </p>
        <a routerLink="/catalog" class="button button-primary"
          >{{ s.text('Encontrar inspiración', 'Find inspiration')
          }}<ui-icon name="arrow" [size]="16"
        /></a>
      </div>
    }
  `,
})
export class SavedPage {
  readonly s = inject(LearningService);
}
@Component({
  selector: 'page-notes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, Icon],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{
          s.text('DEL CONTENIDO A TUS PROPIAS IDEAS', 'FROM CONTENT TO YOUR OWN IDEAS')
        }}</span>
        <h1>{{ s.text('Tu cuaderno de aprendizaje.', 'Your learning notebook.') }}</h1>
        <p>
          {{
            s.text(
              'Un lugar para conectar lo que descubres. Tus notas están organizadas por lección.',
              'A place to connect what you discover. Your notes are organized by lesson.'
            )
          }}
        </p>
      </div>
      <button class="button button-plain" [disabled]="!s.notes().length" (click)="exportNotes()">
        <ui-icon name="download" [size]="16" />{{ s.text('Exportar apuntes', 'Export notes') }}
      </button>
    </div>
    <label class="search-field notebook-search"
      ><ui-icon name="search" [size]="18" /><input
        [ngModel]="query()"
        (ngModelChange)="query.set($event)"
        [attr.aria-label]="s.text('Buscar apuntes', 'Search notes')"
        [placeholder]="
          s.text(
            'Busca entre tus ideas, cursos y lecciones…',
            'Search your ideas, courses, and lessons…'
          )
        "
    /></label>
    @if (filtered().length) {
      <div class="notebook-grid">
        @for (note of filtered(); track note.course.id + '-' + note.lessonId) {
          <article class="note-card">
            <div>
              <span class="eyebrow">{{ note.course.category }}</span
              ><ui-icon name="note" [size]="18" />
            </div>
            <h2>{{ s.title(note.course) }}</h2>
            <span class="note-lesson">{{
              s.lang() === 'es' ? note.lesson.title : note.lesson.titleEn
            }}</span>
            <p>{{ note.text }}</p>
            <a
              [routerLink]="['/course', note.course.slug]"
              [queryParams]="{ lesson: note.lessonId }"
              class="text-link"
              >{{ s.text('Volver a la lección', 'Back to the lesson')
              }}<ui-icon name="arrow" [size]="14"
            /></a>
          </article>
        }
      </div>
    } @else {
      <div class="empty-state">
        <span class="empty-icon"><ui-icon name="note" [size]="30" /></span>
        <h2>
          {{
            query()
              ? s.text('Esa idea todavía no aparece.', 'That idea is not here yet.')
              : s.text('Las buenas ideas empiezan con una nota.', 'Good ideas start with a note.')
          }}
        </h2>
        <p>
          {{
            query()
              ? s.text('Prueba otra búsqueda.', 'Try another search.')
              : s.text(
                  'Abre un curso y usa «Mis apuntes» para guardar lo que quieres recordar.',
                  'Open a course and use “My notes” to save what you want to remember.'
                )
          }}
        </p>
        <a class="button button-primary" routerLink="/catalog"
          >{{ s.text('Explorar cursos', 'Explore courses') }}<ui-icon name="arrow" [size]="16"
        /></a>
      </div>
    }
  `,
})
export class NotesPage {
  readonly s = inject(LearningService);
  readonly query = signal('');
  readonly filtered = computed(() => {
    const q = normalizeText(this.query());
    return this.s
      .notes()
      .filter(
        (n) =>
          !q ||
          normalizeText(
            n.text + ' ' + n.course.title + ' ' + n.course.titleEn + ' ' + n.lesson.title,
          ).includes(q),
      );
  });
  exportNotes() {
    const text = this.s
      .notes()
      .map(
        (n) =>
          '# ' +
          this.s.title(n.course) +
          '\n## ' +
          (this.s.lang() === 'es' ? n.lesson.title : n.lesson.titleEn) +
          '\n\n' +
          n.text,
      )
      .join('\n\n---\n\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'edusphere-apuntes.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
@Component({
  selector: 'page-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{
          s.text('EL CONOCIMIENTO DEJA HUELLA', 'KNOWLEDGE LEAVES A MARK')
        }}</span>
        <h1>
          {{ s.text('Mira todo lo que estás construyendo.', 'Look at what you are building.') }}
        </h1>
        <p>
          {{
            s.text(
              'Tu progreso se calcula con las lecciones que marcas como completadas.',
              'Your progress is based on the lessons you mark complete.'
            )
          }}
        </p>
      </div>
    </div>
    <div class="progress-summary">
      <div class="panel">
        <ui-icon name="book" /><strong>{{ s.enrolledCourses().length }}</strong
        ><span>{{ s.text('Cursos iniciados', 'Courses started') }}</span>
      </div>
      <div class="panel">
        <ui-icon name="check" /><strong>{{ s.completedCount() }}</strong
        ><span>{{ s.text('Lecciones completadas', 'Completed lessons') }}</span>
      </div>
      <div class="panel">
        <ui-icon name="clock" /><strong>{{ s.completedMinutes() }}<small>min</small></strong
        ><span>{{ s.text('De contenido completado', 'Of completed content') }}</span>
      </div>
      <div class="panel">
        <ui-icon name="award" /><strong>{{ finished().length }}</strong
        ><span>{{ s.text('Rutas completadas', 'Completed paths') }}</span>
      </div>
    </div>
    <section class="panel activity-panel">
      <div class="section-heading">
        <div>
          <span class="eyebrow">{{
            s.text('PASO A PASO TAMBIÉN ES AVANZAR', 'STEP BY STEP IS STILL PROGRESS')
          }}</span>
          <h2>{{ s.text('Tu actividad reciente', 'Your recent activity') }}</h2>
        </div>
        <span class="tag">{{ s.text('Últimos 28 días', 'Last 28 days') }}</span>
      </div>
      <div class="activity-grid">
        @for (day of days(); track day.key) {
          <span
            [class]="'activity-cell activity-' + day.level"
            [title]="
              day.key +
              ': ' +
              day.count +
              ' ' +
              s.text('lecciones completadas', 'completed lessons')
            "
          ></span>
        }
      </div>
      <div class="activity-legend">
        <span>{{
          s.text('Cada marca es una lección completada.', 'Each mark is a completed lesson.')
        }}</span
        ><span
          >{{ s.text('Menos', 'Less') }}<i class="activity-0"></i><i class="activity-1"></i
          ><i class="activity-2"></i><i class="activity-3"></i>{{ s.text('Más', 'More') }}</span
        >
      </div>
      <p class="data-note">
        {{
          s.text(
            'El progreso de la versión anterior se conserva; las fechas de esas completaciones no se inventan.',
            'Progress from the previous version is preserved; completion dates for that progress are not invented.'
          )
        }}
      </p>
    </section>
    <section class="panel course-progress-list">
      <div class="section-heading">
        <h2>{{ s.text('Cada ruta tiene su ritmo.', 'Every path has its own pace.') }}</h2>
        <a routerLink="/catalog" class="text-link"
          >{{ s.text('Explorar más', 'Explore more') }}<ui-icon name="arrow" [size]="14"
        /></a>
      </div>
      @for (course of s.enrolledCourses(); track course.id) {
        <a
          class="course-progress-row"
          [routerLink]="['/course', course.slug]"
          [queryParams]="{ lesson: s.resume(course).id }"
          ><img [src]="s.cover(course)" alt="" />
          <div>
            <h3>{{ s.title(course) }}</h3>
            <span
              >{{ s.progress(course).completedLessons.length }} / {{ lessons(course).length }}
              {{ s.text('lecciones', 'lessons') }} · {{ minutes(course) }} min
              {{ s.text('de contenido completado', 'of content completed') }}</span
            >
            <div
              class="progress-track"
              role="progressbar"
              [attr.aria-label]="s.title(course)"
              [attr.aria-valuenow]="s.percent(course)"
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <span [style.width.%]="s.percent(course)"></span>
            </div>
          </div>
          <strong>{{ s.percent(course) }}%</strong><ui-icon name="chevron" [size]="18"
        /></a>
      } @empty {
        <div class="empty-inline">
          <p>
            {{
              s.text(
                'Tu progreso comenzará con el primer curso.',
                'Your progress begins with the first course.'
              )
            }}
          </p>
          <a routerLink="/catalog" class="text-link"
            >{{ s.text('Ir al catálogo', 'Go to the catalog') }}<ui-icon name="arrow" [size]="14"
          /></a>
        </div>
      }
    </section>
  `,
})
export class ProgressPage {
  readonly s = inject(LearningService);
  readonly lessons = lessonsOf;
  readonly finished = computed(() =>
    this.s.enrolledCourses().filter((c) => this.s.percent(c) === 100),
  );
  readonly days = computed(() => {
    const today = localDate(this.s.today());
    return Array.from({ length: 28 }, (_, i) => {
      const key = shiftDay(today, i - 27);
      const count = this.s
        .enrolledCourses()
        .reduce(
          (sum, c) =>
            sum +
            Object.values(this.s.progress(c).completedAt).filter((date) => localDate(date) === key)
              .length,
          0,
        );
      return { key, count, level: Math.min(3, count) };
    });
  });
  minutes(course: Course) {
    return Math.round(completedSeconds(this.s.state(), course) / 60);
  }
}
