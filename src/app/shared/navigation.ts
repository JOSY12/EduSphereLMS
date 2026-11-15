import { Component, ChangeDetectionStrategy, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LearningService } from '../core/learning.service';
import { Icon } from './icon';
@Component({
  selector: 'app-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, Icon],
  template: `
    <div class="navigation-shell">
      <a routerLink="/dashboard" class="brand" (click)="navigate.emit()"
        ><span class="brand-mark">ES</span
        ><span class="brand-copy"
          ><strong>Edu<span>Sphere</span></strong
          ><small>THE LEARNING SPACE</small></span
        ></a
      >
      <span class="nav-caption">{{
        s.text('TU ESPACIO PARA APRENDER', 'YOUR SPACE TO LEARN')
      }}</span>
      <nav
        class="navigation-links"
        [attr.aria-label]="s.text('Navegación principal', 'Main navigation')"
      >
        @for (item of items; track item.route) {
          <a
            class="nav-link"
            [routerLink]="item.route"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
            (click)="navigate.emit()"
            ><ui-icon [name]="item.icon" [size]="18" /><span>{{ s.text(item.es, item.en) }}</span>
            @if (item.route === '/saved' && s.favoriteCourses().length) {
              <small class="nav-count">{{ s.favoriteCourses().length }}</small>
            }
          </a>
        }
      </nav>
      <div class="sidebar-divider"></div>
      <a class="nav-link" routerLink="/settings" routerLinkActive="active" (click)="navigate.emit()"
        ><ui-icon name="settings" [size]="18" />{{
          s.text('Ajustes de mi espacio', 'My space settings')
        }}</a
      >
      <div class="sidebar-discover">
        <ui-icon name="globe" [size]="28" />
        <h3>{{ s.text('Haz espacio para lo que viene.', 'Make room for what comes next.') }}</h3>
        <p>
          {{
            s.text(
              'Una nueva idea puede cambiar tu siguiente paso.',
              'A new idea can change your next step.'
            )
          }}
        </p>
        <a class="text-link" routerLink="/catalog" (click)="navigate.emit()"
          >{{ s.text('Descubrir cursos', 'Discover courses') }}<ui-icon name="arrow" [size]="14"
        /></a>
      </div>
      <a class="sidebar-profile" routerLink="/settings" (click)="navigate.emit()"
        ><span class="profile-avatar">{{ initials() }}</span>
        <div>
          <strong>{{
            s.state().displayName || s.text('Tu espacio personal', 'Your personal space')
          }}</strong
          ><small>{{
            s.storageError()
              ? s.text('Solo en memoria', 'In memory only')
              : s.text('Guardado en tu navegador', 'Saved in your browser')
          }}</small>
        </div>
        <ui-icon name="chevron" [size]="14"
      /></a>
    </div>
  `,
})
export class Navigation {
  readonly s = inject(LearningService);
  readonly navigate = output<void>();
  readonly items = [
    { route: '/dashboard', es: 'Mi aprendizaje', en: 'My learning', icon: 'home' },
    { route: '/catalog', es: 'Explorar cursos', en: 'Explore courses', icon: 'grid' },
    { route: '/saved', es: 'Cursos guardados', en: 'Saved courses', icon: 'bookmark' },
    { route: '/progress', es: 'Mi progreso', en: 'My progress', icon: 'chart' },
    { route: '/notes', es: 'Mi cuaderno', en: 'My notebook', icon: 'note' },
  ];
  initials() {
    return (
      this.s
        .state()
        .displayName.trim()
        .split(/\s+/)
        .map((word) => word[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'ES'
    );
  }
}
