import {
  Component,
  ChangeDetectionStrategy,
  computed,
  inject,
  signal,
  effect,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { LearningService } from '../core/learning.service';
import { filterCourses } from '../core/state';
import { CourseCard } from '../shared/course-card';
import { Icon } from '../shared/icon';
@Component({
  selector: 'page-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, CourseCard, Icon],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{
          s.text('APRENDE ALGO QUE TE MUEVA', 'LEARN SOMETHING THAT MOVES YOU')
        }}</span>
        <h1>{{ s.text('Tu siguiente descubrimiento.', 'Your next discovery.') }}</h1>
        <p>
          {{
            s.text(
              'Contenido público seleccionado para explorar, practicar y construir.',
              'Selected public content to explore, practice, and build.'
            )
          }}
        </p>
      </div>
      <span class="catalog-count"
        >{{ filtered().length }}
        <small>{{ s.text('cursos para explorar', 'courses to explore') }}</small></span
      >
    </div>
    <div class="catalog-layout">
      <aside class="catalog-filters panel">
        <div class="filter-heading">
          <h2>{{ s.text('Encuentra tu ruta', 'Find your path') }}</h2>
          <button class="text-link" (click)="reset()">{{ s.text('Limpiar', 'Clear') }}</button>
        </div>
        <fieldset>
          <legend>{{ s.text('ÁREA DE CONOCIMIENTO', 'KNOWLEDGE AREA') }}</legend>
          @for (item of categories(); track item) {
            <label class="filter-radio"
              ><input
                type="radio"
                name="category"
                [value]="item"
                [checked]="category() === item"
                (change)="category.set(item)"
              /><span>{{
                item === 'all' ? s.text('Todas las áreas', 'All areas') : s.area(item)
              }}</span
              ><small>{{ countCategory(item) }}</small></label
            >
          }
        </fieldset>
        <fieldset>
          <legend>{{ s.text('PUNTO DE PARTIDA', 'STARTING POINT') }}</legend>
          @for (item of levels; track item.id) {
            <label class="filter-radio"
              ><input
                type="radio"
                name="level"
                [value]="item.id"
                [checked]="level() === item.id"
                (change)="level.set(item.id)"
              /><span>{{ s.text(item.es, item.en) }}</span></label
            >
          }
        </fieldset>
        <div class="filter-footnote">
          <ui-icon name="globe" [size]="21" />
          <p>{{ s.text('Sin barreras para la curiosidad.', 'No barriers to curiosity.') }}</p>
          <small>{{
            s.text(
              'Videos de acceso público, con crédito a sus autores.',
              'Official tutorials and practice, credited to their authors.'
            )
          }}</small>
        </div>
      </aside>
      <div class="catalog-results">
        <div class="catalog-toolbar">
          <label class="search-field"
            ><ui-icon name="search" [size]="18" /><input
              [ngModel]="query()"
              (ngModelChange)="query.set($event)"
              [placeholder]="
                s.text('¿Qué quieres aprender hoy?', 'What do you want to learn today?')
              "
              [attr.aria-label]="s.text('Buscar cursos', 'Search courses')" /></label
          ><select
            [ngModel]="sort()"
            (ngModelChange)="sort.set($event)"
            [attr.aria-label]="s.text('Ordenar cursos', 'Sort courses')"
          >
            <option value="recommended">
              {{ s.text('Selección original', 'Original selection') }}
            </option>
            <option value="duration">{{ s.text('Menor duración', 'Shorter duration') }}</option>
            <option value="title">{{ s.text('Nombre A–Z', 'Name A–Z') }}</option>
            <option value="progress">{{ s.text('Mi progreso', 'My progress') }}</option>
          </select>
        </div>
        <div class="catalog-result-info" aria-live="polite">
          <span>{{ filtered().length }} {{ s.text('resultados', 'results') }}</span
          ><span>{{
            s.text('A TU RITMO · DESDE CUALQUIER LUGAR', 'YOUR PACE · FROM ANYWHERE')
          }}</span>
        </div>
        @if (filtered().length) {
          <div class="course-grid catalog-grid">
            @for (course of paged(); track course.id) {
              <course-card [course]="course" />
            }
          </div>
          <nav
            class="pagination"
            [attr.aria-label]="s.text('Paginación del catálogo', 'Catalog pagination')"
          >
            <button
              class="button button-plain"
              [disabled]="page() === 1"
              (click)="setPage(page() - 1)"
            >
              {{ s.text('Anterior', 'Previous') }}</button
            ><span aria-live="polite">{{ page() }} / {{ pageCount() }}</span
            ><button
              class="button button-plain"
              [disabled]="page() >= pageCount()"
              (click)="setPage(page() + 1)"
            >
              {{ s.text('Siguiente', 'Next') }}
            </button>
          </nav>
        } @else {
          <div class="empty-state">
            <span class="empty-icon"><ui-icon name="search" [size]="30" /></span>
            <h3>{{ s.text('La curiosidad tiene más caminos.', 'Curiosity has more paths.') }}</h3>
            <p>
              {{
                s.text(
                  'Prueba otro tema, nivel o término de búsqueda.',
                  'Try another topic, level, or search term.'
                )
              }}
            </p>
            <button class="button button-primary" (click)="reset()">
              {{ s.text('Restablecer filtros', 'Reset filters') }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
})
export class CatalogPage {
  readonly s = inject(LearningService);
  private readonly route = inject(ActivatedRoute);
  readonly query = signal('');
  readonly category = signal('all');
  readonly level = signal('all');
  readonly sort = signal('recommended');
  readonly categories = computed(() => [
    'all',
    ...new Set(this.s.courses().map((c) => c.category)),
  ]);
  readonly levels = [
    { id: 'all', es: 'Todos los niveles', en: 'All levels' },
    { id: 'Principiante', es: 'Principiante', en: 'Beginner' },
    { id: 'Intermedio', es: 'Intermedio', en: 'Intermediate' },
    { id: 'Avanzado', es: 'Avanzado', en: 'Advanced' },
  ];
  readonly filtered = computed(() =>
    filterCourses(
      this.s.courses(),
      { query: this.query(), category: this.category(), level: this.level(), sort: this.sort() },
      this.s.state(),
    ),
  );
  readonly page = signal(1);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / 12)));
  readonly paged = computed(() => this.filtered().slice((this.page() - 1) * 12, this.page() * 12));
  constructor() {
    effect(() => {
      this.query();
      this.category();
      this.level();
      this.sort();
      this.page.set(1);
    });
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.query.set(params.get('q') || ''));
  }
  countCategory(category: string) {
    return category === 'all'
      ? this.s.courses().length
      : this.s.courses().filter((c) => c.category === category).length;
  }
  setPage(page: number) {
    this.page.set(Math.max(1, Math.min(this.pageCount(), page)));
    document.getElementById('main-content')?.scrollIntoView({ block: 'start' });
  }
  reset() {
    this.query.set('');
    this.category.set('all');
    this.level.set('all');
    this.sort.set('recommended');
  }
}
