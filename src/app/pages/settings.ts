import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LearningService } from '../core/learning.service';
import { normalizeState, localDate } from '../core/state';
import { Icon } from '../shared/icon';
@Component({
  selector: 'page-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Icon],
  template: `
    <div class="page-heading">
      <div>
        <span class="eyebrow">{{
          s.text('UN ESPACIO A TU MEDIDA', 'A SPACE THAT FEELS LIKE YOU')
        }}</span>
        <h1>{{ s.text('Tu forma de aprender.', 'Your way to learn.') }}</h1>
        <p>
          {{
            s.text(
              'Personaliza tu espacio y conserva tu progreso contigo.',
              'Personalize your space and keep your progress with you.'
            )
          }}
        </p>
      </div>
    </div>
    <div class="settings-grid">
      <section class="panel settings-panel">
        <h2><ui-icon name="settings" [size]="22" />{{ s.text('Tu espacio', 'Your space') }}</h2>
        <form (ngSubmit)="saveProfile()">
          <label class="field"
            ><span>{{ s.text('¿Cómo te llamamos?', 'What should we call you?') }}</span
            ><input
              name="displayName"
              [(ngModel)]="displayName"
              maxlength="40"
              [placeholder]="s.text('Tu nombre (opcional)', 'Your name (optional)')" /></label
          ><label class="field"
            ><span>{{ s.text('Mi meta de contenido por semana', 'My weekly content goal') }}</span
            ><select name="goal" [(ngModel)]="weeklyGoal">
              @for (goal of goals; track goal) {
                <option [ngValue]="goal">{{ goal }} {{ s.text('minutos', 'minutes') }}</option>
              }</select
            ><small>{{
              s.text(
                'Es una referencia personal basada en las duraciones orientativas de las lecciones completadas, no un registro del tiempo real de reproducción.',
                'A personal reference based on estimated durations of completed lessons, not a log of actual playback time.'
              )
            }}</small></label
          ><button class="button button-primary" type="submit">
            <ui-icon name="check" [size]="16" />{{
              s.text('Guardar preferencias', 'Save preferences')
            }}
          </button>
          @if (saved()) {
            <span class="settings-saved" role="status">{{
              s.text('Preferencias guardadas.', 'Preferences saved.')
            }}</span>
          }
        </form>
      </section>
      <section class="panel settings-panel">
        <h2><ui-icon name="sun" [size]="22" />{{ s.text('Dale tu tono', 'Set your tone') }}</h2>
        <div class="setting-row">
          <div>
            <strong>{{ s.text('Apariencia', 'Appearance') }}</strong>
            <p>
              {{
                s.text(
                  'Luz para las ideas o calma para el enfoque.',
                  'Light for ideas or calm for focus.'
                )
              }}
            </p>
          </div>
          <div class="segmented">
            <button
              [class.selected]="s.state().theme === 'light'"
              [attr.aria-pressed]="s.state().theme === 'light'"
              (click)="s.preferences({ theme: 'light' })"
            >
              <ui-icon name="sun" [size]="15" />{{ s.text('Día', 'Day') }}</button
            ><button
              [class.selected]="s.state().theme === 'dark'"
              [attr.aria-pressed]="s.state().theme === 'dark'"
              (click)="s.preferences({ theme: 'dark' })"
            >
              <ui-icon name="moon" [size]="15" />{{ s.text('Noche', 'Night') }}
            </button>
          </div>
        </div>
        <div class="setting-row">
          <div>
            <strong>{{ s.text('Idioma', 'Language') }}</strong>
            <p>
              {{
                s.text(
                  'Los videos conservan el idioma de sus autores.',
                  'Videos keep their authors’ original language.'
                )
              }}
            </p>
          </div>
          <select
            [ngModel]="s.lang()"
            (ngModelChange)="s.setLang($event)"
            [attr.aria-label]="s.text('Idioma', 'Language')"
          >
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </section>
      <section class="panel settings-panel backup-panel">
        <h2>
          <ui-icon name="download" [size]="22" />{{
            s.text('Tu conocimiento viaja contigo.', 'Your knowledge travels with you.')
          }}
        </h2>
        <p>
          {{
            s.text(
              'Los cursos guardados, apuntes y avances viven en este navegador. Exporta un respaldo antes de cambiar de dispositivo o borrar los datos del navegador. No se necesita cuenta.',
              'Saved courses, notes, and progress live in this browser. Export a backup before changing devices or clearing browser data. No account is needed.'
            )
          }}
        </p>
        <div class="backup-stats">
          <span
            ><strong>{{ s.enrolledCourses().length }}</strong
            >{{ s.text('cursos', 'courses') }}</span
          ><span
            ><strong>{{ s.completedCount() }}</strong
            >{{ s.text('lecciones', 'lessons') }}</span
          ><span
            ><strong>{{ s.notes().length }}</strong
            >{{ s.text('apuntes', 'notes') }}</span
          >
        </div>
        <div class="backup-actions">
          <button class="button button-primary" (click)="exportBackup()">
            <ui-icon name="download" [size]="16" />{{
              s.text('Exportar respaldo', 'Export backup')
            }}</button
          ><button class="button button-plain" (click)="backupFile.click()">
            <ui-icon name="upload" [size]="16" />{{
              s.text('Importar respaldo', 'Import backup')
            }}</button
          ><input
            #backupFile
            type="file"
            accept=".json,application/json"
            hidden
            (change)="readBackup($event)"
          />
        </div>
        @if (message()) {
          <p class="error-message" role="alert">{{ message() }}</p>
        }
        @if (pendingImport()) {
          <div class="import-confirm">
            <h3>{{ s.text('¿Reemplazar tu espacio actual?', 'Replace your current space?') }}</h3>
            <p>
              {{
                s.text(
                  'Este respaldo reemplazará tus cursos, notas, progreso y preferencias. Puedes exportar primero tus datos actuales.',
                  'This backup replaces your courses, notes, progress, and preferences. You can export your current data first.'
                )
              }}
            </p>
            <div>
              <button class="button button-plain" (click)="pendingImport.set(null)">
                {{ s.text('Cancelar', 'Cancel') }}</button
              ><button class="button button-primary" (click)="applyImport()">
                {{ s.text('Restaurar respaldo', 'Restore backup') }}
              </button>
            </div>
          </div>
        }
      </section>
      <section class="panel ownership-panel">
        <span class="eyebrow">{{ s.text('HECHO CON INTENCIÓN', 'MADE WITH INTENTION') }}</span>
        <h2>EduSphere</h2>
        <p>
          {{
            s.text(
              'Un proyecto de Josmer Bertel Calle para acercar el conocimiento a quienes quieren construir.',
              'A project by Josmer Bertel Calle to bring knowledge closer to people who want to build.'
            )
          }}
        </p>
        <a
          href="https://github.com/JOSY12"
          target="_blank"
          rel="noopener noreferrer"
          class="text-link"
          ><ui-icon name="github" [size]="17" />Josmer Bertel Calle<ui-icon
            name="diagonal"
            [size]="14"
        /></a>
      </section>
    </div>
  `,
})
export class SettingsPage {
  readonly s = inject(LearningService);
  displayName = this.s.state().displayName;
  weeklyGoal = this.s.state().weeklyGoal;
  readonly goals = [15, 30, 60, 90, 120, 180, 300, 600];
  readonly saved = signal(false);
  readonly message = signal('');
  readonly pendingImport = signal<unknown | null>(null);
  saveProfile() {
    this.s.preferences({ displayName: this.displayName, weeklyGoal: Number(this.weeklyGoal) });
    this.saved.set(true);
  }
  exportBackup() {
    const url = URL.createObjectURL(new Blob([this.s.export()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'edusphere-' + localDate() + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async readBackup(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.message.set('');
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('size');
      const value: unknown = JSON.parse(await file.text());
      normalizeState(value, this.s.courses());
      this.pendingImport.set(value);
    } catch {
      this.message.set(
        this.s.text(
          'Ese respaldo no es válido. Usa un archivo JSON de EduSphere de hasta 2 MB.',
          'This backup is not valid. Use an EduSphere JSON file up to 2 MB.',
        ),
      );
    } finally {
      input.value = '';
    }
  }
  applyImport() {
    const value = this.pendingImport();
    if (!value) return;
    this.s.dispatch({ type: 'IMPORT', value });
    this.pendingImport.set(null);
    this.displayName = this.s.state().displayName;
    this.weeklyGoal = this.s.state().weeklyGoal;
    this.saved.set(true);
  }
}
