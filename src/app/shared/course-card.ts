import { Component, ChangeDetectionStrategy, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Course } from '../models';
import { LearningService } from '../core/learning.service';
import { lessonsOf, totalSeconds } from '../core/state';
import { Icon } from './icon';
@Component({
  selector: 'course-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon],
  template: ` <article class="course-card" [class.enrolled]="s.isEnrolled(course().id)">
    <div class="course-cover">
      <a [routerLink]="['/course', course().slug]" [attr.aria-label]="s.title(course())"
        ><img [src]="s.cover(course())" [alt]="s.title(course())" loading="lazy" /></a
      ><span class="cover-category">{{ s.area(course().category) }}</span
      ><button
        class="bookmark-button"
        [class.saved]="s.isFavorite(course().id)"
        [attr.aria-pressed]="s.isFavorite(course().id)"
        [attr.aria-label]="
          s.isFavorite(course().id)
            ? s.text('Quitar de guardados', 'Remove from saved')
            : s.text('Guardar curso', 'Save course')
        "
        (click)="s.favorite(course().id)"
      >
        <ui-icon name="bookmark" [size]="17" />
      </button>
    </div>
    <div class="course-card-body">
      <div class="course-level">
        <span>{{ s.lang() === 'es' ? course().level : course().levelEn }}</span
        ><span>{{ lessons().length }} {{ s.text('lecciones', 'lessons') }}</span>
      </div>
      <a [routerLink]="['/course', course().slug]"
        ><h3>{{ s.title(course()) }}</h3></a
      >
      <p class="course-description">{{ s.description(course()) }}</p>
      <div class="course-instructor">
        <span class="instructor-avatar">{{ course().instructor.slice(0, 1) }}</span
        ><span>{{ course().instructor }}</span
        ><span class="course-time"
          ><ui-icon name="clock" [size]="13" />{{
            minutes() ? minutes() + ' min' : s.text('Práctica', 'Practice')
          }}</span
        >
      </div>
      @if (s.isEnrolled(course().id)) {
        <div class="course-progress">
          <div>
            <span>{{ s.text('Tu progreso', 'Your progress') }}</span
            ><strong>{{ s.percent(course()) }}%</strong>
          </div>
          <div
            class="progress-track"
            role="progressbar"
            [attr.aria-label]="s.text('Progreso del curso', 'Course progress')"
            [attr.aria-valuenow]="s.percent(course())"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <span [style.width.%]="s.percent(course())"></span>
          </div>
        </div>
      }
      <div class="course-card-footer">
        @if (s.isEnrolled(course().id)) {
          <span class="enrolled-label"
            ><ui-icon name="check" [size]="12" />{{
              s.percent(course()) === 100
                ? s.text('Completado', 'Completed')
                : s.text('En tu aprendizaje', 'In your learning')
            }}</span
          ><a
            class="course-action"
            [routerLink]="['/course', course().slug]"
            [queryParams]="{ lesson: s.resume(course()).id }"
            >{{
              s.percent(course()) > 0
                ? s.text('Continuar', 'Continue')
                : s.text('Comenzar', 'Start')
            }}<ui-icon name="arrow" [size]="16"
          /></a>
        } @else {
          <span class="free-label">{{ s.text('Acceso libre', 'Open access') }}</span><button
            class="course-action"
            (click)="s.enroll(course().id)"
          >
            {{ s.text('Añadir a mi aprendizaje', 'Add to my learning')
            }}<ui-icon name="plus" [size]="16" />
          </button>
        }
      </div>
    </div>
  </article>`,
})
export class CourseCard {
  readonly s = inject(LearningService);
  readonly course = input.required<Course>();
  readonly lessons = computed(() => lessonsOf(this.course()));
  readonly minutes = computed(() => Math.round(totalSeconds(this.course()) / 60));
}
