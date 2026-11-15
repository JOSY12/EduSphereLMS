import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  OnDestroy,
  ViewChild,
  effect,
  inject,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LearningService } from './core/learning.service';
import { STORAGE_KEY } from './core/state';
import { Navigation } from './shared/navigation';
import { Icon } from './shared/icon';
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, FormsModule, Navigation, Icon],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnDestroy {
  readonly s = inject(LearningService);
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  @ViewChild('mobileMenu') private mobileMenu?: ElementRef<HTMLDialogElement>;
  query = '';
  private readonly storageListener = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) this.s.sync();
  };
  private readonly focusListener = () => this.s.today.set(Date.now());
  constructor() {
    effect(() => {
      this.document.documentElement.dataset['theme'] = this.s.state().theme;
      this.document.documentElement.lang = this.s.lang();
    });
    window.addEventListener('storage', this.storageListener);
    window.addEventListener('focus', this.focusListener);
  }
  ngOnDestroy() {
    window.removeEventListener('storage', this.storageListener);
    window.removeEventListener('focus', this.focusListener);
  }
  openMenu() {
    this.mobileMenu?.nativeElement.showModal();
  }
  closeMenu() {
    this.mobileMenu?.nativeElement.close();
  }
  search() {
    this.router.navigate(['/catalog'], {
      queryParams: this.query.trim() ? { q: this.query.trim() } : undefined,
    });
  }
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
