import { Routes } from '@angular/router';
import { DashboardPage } from './pages/dashboard';
import { CatalogPage } from './pages/catalog';
import { PlayerPage } from './pages/player';
import { SavedPage, NotesPage, ProgressPage } from './pages/library';
import { SettingsPage } from './pages/settings';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardPage, title: 'Mi aprendizaje — EduSphere' },
  { path: 'catalog', component: CatalogPage, title: 'Explorar cursos — EduSphere' },
  { path: 'course/:slug', component: PlayerPage, title: 'Aula — EduSphere' },
  { path: 'saved', component: SavedPage, title: 'Cursos guardados — EduSphere' },
  { path: 'progress', component: ProgressPage, title: 'Mi progreso — EduSphere' },
  { path: 'notes', component: NotesPage, title: 'Mi cuaderno — EduSphere' },
  { path: 'settings', component: SettingsPage, title: 'Mi espacio — EduSphere' },
  { path: '**', redirectTo: 'dashboard' },
];
