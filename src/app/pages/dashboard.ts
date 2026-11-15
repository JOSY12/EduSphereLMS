import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LearningService } from '../core/learning.service';
import { lessonsOf, courseProgress } from '../core/state';
import { Icon } from '../shared/icon';
import { CourseCard } from '../shared/course-card';
@Component({
  selector: 'page-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, CourseCard],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{ s.text('TU CAMINO, A TU RITMO', 'YOUR PATH, YOUR PACE') }}</span>
        <h1>
          {{
            s.state().displayName
              ? s.text('Hola, ', 'Hello, ') + s.state().displayName + '.'
              : s.text('Es un buen día para aprender.', 'It is a good day to learn.')
          }}
        </h1>
      </div>
      <span class="workspace-tag"
        ><span></span>{{ s.text('MI ESPACIO PERSONAL', 'MY PERSONAL SPACE') }}</span
      >
    </div>
    <section class="learning-hero">
      <div class="hero-copy">
        <span class="eyebrow">{{
          s.text('LA CURIOSIDAD ABRE CAMINOS', 'CURIOSITY OPENS DOORS')
        }}</span>
        <h2>
          {{ s.text('Tu próxima gran idea', 'Your next big idea') }}<br /><span>{{
            s.text('empieza aquí.', 'starts here.')
          }}</span>
        </h2>
        <p>
          {{
            s.text(
              'Aprende algo nuevo, conecta lo que sabes y construye lo que imaginas. Un paso, una lección, una posibilidad.',
              'Learn something new, connect what you know, and build what you imagine. One step, one lesson, one possibility.'
            )
          }}
        </p>
        <a routerLink="/catalog" class="button button-primary"
          >{{ s.text('Explorar cursos', 'Explore courses') }}<ui-icon name="arrow" [size]="17" /></a
        ><span class="hero-footnote">{{
          s.courses().length +
            s.text(' CURSOS. MUCHAS FORMAS DE CRECER.', ' COURSES. MANY WAYS TO GROW.')
        }}</span>
      </div>
      <div class="hero-visual">
        <img src="/learning-hero.svg" alt="" /><span class="hero-sticker"
          >{{ s.text('INVIERTE EN', 'INVEST IN')
          }}<strong>{{ s.text('tu potencial.', 'your potential.') }}</strong></span
        >
      </div>
    </section>
    <div class="learning-stats">
      @for (stat of stats(); track stat.label) {
        <div class="learning-stat">
          <span class="stat-icon" [class]="stat.color"
            ><ui-icon [name]="stat.icon" [size]="21"
          /></span>
          <div>
            <strong
              >{{ stat.value }}<small>{{ stat.unit }}</small></strong
            ><span>{{ stat.label }}</span>
          </div>
        </div>
      }
    </div>
    <div class="dashboard-layout">
      <div class="dashboard-courses">
        <div class="section-heading">
          <div>
            <span class="eyebrow">{{ s.text('UN POCO MÁS CERCA', 'A LITTLE CLOSER') }}</span>
            <h2>{{ s.text('Continúa tu camino', 'Continue your journey') }}</h2>
          </div>
          <a routerLink="/catalog" class="text-link"
            >{{ s.text('Ver catálogo', 'View catalog') }}<ui-icon name="arrow" [size]="15"
          /></a>
        </div>
        @if (continuing().length) {
          <div class="course-grid dashboard-grid">
            @for (course of continuing(); track course.id) {
              <course-card [course]="course" />
            }
          </div>
        } @else {
          <div class="empty-state welcome-empty">
            <span class="empty-icon"><ui-icon name="book" [size]="28" /></span>
            <h3>{{ s.text('El primer paso es elegir.', 'The first step is choosing.') }}</h3>
            <p>
              {{
                s.text(
                  'Todavía no tienes cursos en tu espacio. Explora los temas y encuentra algo que despierte tu curiosidad.',
                  'There are no courses in your space yet. Explore the topics and find something that sparks your curiosity.'
                )
              }}
            </p>
            <a class="button button-primary" routerLink="/catalog"
              >{{ s.text('Encontrar mi primer curso', 'Find my first course')
              }}<ui-icon name="arrow" [size]="16"
            /></a>
          </div>
        }
      </div>
      <aside class="dashboard-widgets">
        <section class="weekly-goal panel">
          <div class="section-kicker">
            <span class="eyebrow">{{ s.text('LA CONSTANCIA SUMA', 'CONSISTENCY ADDS UP') }}</span
            ><ui-icon name="target" [size]="19" />
          </div>
          <h3>{{ s.text('Tu meta semanal', 'Your weekly goal') }}</h3>
          <div class="goal-ring" [style.--goal]="goalPercent() + '%'">
            <div>
              <strong
                >{{ s.weeklyMinutes() }}<small>/{{ s.state().weeklyGoal }}</small></strong
              ><span>{{ s.text('min de contenido', 'content minutes') }}</span>
            </div>
          </div>
          <p>
            {{
              s.weeklyMinutes() >= s.state().weeklyGoal
                ? s.text('Meta alcanzada. ¡Sigue descubriendo!', 'Goal reached. Keep discovering!')
                : s.text(
                    'Cada lección completada cuenta. Elige una meta que puedas sostener.',
                    'Every completed lesson counts. Choose a goal you can sustain.'
                  )
            }}
          </p>
          <a routerLink="/settings" class="text-link"
            >{{ s.text('Ajustar mi meta', 'Adjust my goal') }}<ui-icon name="arrow" [size]="14"
          /></a>
        </section>
        <section class="learning-tip">
          <span class="eyebrow">LEARN. BUILD. REPEAT.</span><ui-icon name="note" [size]="31" />
          <h3>
            {{ s.text('Las ideas merecen', 'Ideas deserve')
            }}<em>{{ s.text('un lugar propio.', 'a space of their own.') }}</em>
          </h3>
          <p>
            {{
              s.text(
                'Tus apuntes se guardan por lección y te acompañan en el próximo paso.',
                'Your notes are saved per lesson and stay with you for the next step.'
              )
            }}
          </p>
          <a routerLink="/notes" class="text-link"
            >{{ s.text('Abrir mi cuaderno', 'Open my notebook') }}<ui-icon name="arrow" [size]="14"
          /></a>
        </section>
      </aside>
    </div>
    <section class="recommended-section">
      <div class="section-heading">
        <div>
          <span class="eyebrow">{{
            s.text('TU CURIOSIDAD NO TIENE TECHO', 'YOUR CURIOSITY HAS NO LIMIT')
          }}</span>
          <h2>{{ s.text('Nuevos horizontes', 'New horizons') }}</h2>
        </div>
        <a routerLink="/catalog" class="text-link"
          >{{ s.text('Todos los cursos', 'All courses') }}<ui-icon name="arrow" [size]="15"
        /></a>
      </div>
      <div class="course-grid">
        @for (course of recommended(); track course.id) {
          <course-card [course]="course" />
        }
      </div>
    </section>
  `,
})
export class DashboardPage {
  readonly s = inject(LearningService);
  readonly continuing = computed(() =>
    [...this.s.enrolledCourses()]
      .sort(
        (a, b) =>
          courseProgress(this.s.state(), b).lastOpenedAt -
          courseProgress(this.s.state(), a).lastOpenedAt,
      )
      .slice(0, 4),
  );
  readonly recommended = computed(() => {
    const rest = this.s.courses().filter((c) => !this.s.isEnrolled(c.id));
    return (rest.length ? rest : this.s.courses()).slice(0, 3);
  });
  readonly goalPercent = computed(() =>
    Math.min(100, (this.s.weeklyMinutes() / this.s.state().weeklyGoal) * 100),
  );
  readonly stats = computed(() => [
    {
      value: String(this.s.enrolledCourses().length).padStart(2, '0'),
      label: this.s.text('Cursos en mi espacio', 'Courses in my space'),
      icon: 'book',
      color: 'blue',
      unit: '',
    },
    {
      value: String(this.s.completedCount()).padStart(2, '0'),
      label: this.s.text('Lecciones completadas', 'Completed lessons'),
      icon: 'check',
      color: 'mint',
      unit: '',
    },
    {
      value: this.s.averageProgress(),
      label: this.s.text('Progreso promedio', 'Average progress'),
      icon: 'chart',
      color: 'peach',
      unit: '%',
    },
    {
      value: this.s.completedMinutes(),
      label: this.s.text('Contenido completado', 'Completed content'),
      icon: 'clock',
      color: 'lilac',
      unit: 'min',
    },
  ]);
  readonly lessonCount = lessonsOf;
}
