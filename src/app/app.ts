// ═══════════════════════════════════════════════════════════════
//  EduSphere LMS · Angular 21 · app.ts  (single-file app)
//  Creado por: Tu Nombre · Abril 2026
// ═══════════════════════════════════════════════════════════════
import {
  Component, Injectable, inject, signal, computed, linkedSignal,
  ChangeDetectionStrategy, OnInit, OnDestroy, input, output
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  RouterOutlet, RouterLink, RouterLinkActive,
  Routes, ActivatedRoute, Router
} from '@angular/router';
import { FormsModule } from '@angular/forms';

// ─────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────
interface Lesson { id: string; title: string; titleEn: string; youtubeId: string; duration: number; }
interface Module { id: string; title: string; titleEn: string; lessons: Lesson[]; }
interface Course {
  id: string; title: string; titleEn: string; slug: string; category: string;
  thumbnail: string; description: string; descriptionEn: string;
  level: 'Principiante' | 'Intermedio' | 'Avanzado';
  levelEn: 'Beginner' | 'Intermediate' | 'Advanced';
  totalDuration: number; modules: Module[];
  instructor: string; rating: number; students: number;
}
interface Progress { completedLessons: string[]; lastWatchedLesson: string | null; notes: Record<string, string>; }
type Lang = 'es' | 'en';

// ─────────────────────────────────────────────────────────────────
// TRANSLATIONS
// ─────────────────────────────────────────────────────────────────
const T = {
  es: {
    catalog: 'Catálogo', myLearning: 'Mi aprendizaje', progress: 'Progreso',
    enrollFree: 'Inscribirse gratis', continue: 'Continuar →', start: 'Empezar →',
    enrolled: 'Inscrito', lessons: 'lecciones', hours: 'h', minutes: 'm',
    enrolledCourses: 'Cursos inscritos', lessonsCompleted: 'Lecciones completadas',
    avgProgress: 'Progreso promedio', learningHours: 'Horas de aprendizaje',
    myCourses: 'Mis cursos', recommended: 'Recomendados para ti',
    noCourses: 'Aún no tienes cursos', noCoursesDesc: 'Explora el catálogo y empieza hoy.',
    viewCatalog: 'Ver catálogo →', searchPlaceholder: 'Buscar cursos por título o tema...',
    availableCourses: 'cursos disponibles', clearFilters: 'Limpiar filtros',
    noResults: 'Sin resultados', noResultsDesc: 'Intenta con otros términos o categoría.',
    all: 'Todos', description: 'Descripción', personalNotes: 'Notas personales',
    resources: 'Recursos', autoSave: 'Guardado automático en LocalStorage',
    saved: 'Guardado', saveNote: 'Guardar nota', markComplete: 'Marcar completada',
    completed: 'Completada ✓', previous: 'Anterior', next: 'Siguiente',
    communityComments: 'Comentarios de la comunidad', clickComments: 'Haz clic para cargar los comentarios',
    loadingComments: 'Cargando comentarios...', writeComment: 'Escribe un comentario...',
    writeNotes: 'Escribe tus apuntes, dudas o ideas clave aquí...',
    backToLearning: 'Mi aprendizaje', duration: 'de duración', videoYt: 'Video · YouTube',
    slides: 'Slides de la lección (PDF)', repo: 'Repositorio del curso en GitHub',
    docs: 'Documentación oficial', welcome: 'Bienvenido de vuelta 👋',
    welcomeDesc: 'Continúa donde lo dejaste o explora nuevos cursos.',
    rating: 'valoración', students: 'estudiantes', level: 'Nivel',
    footerDesc: 'Plataforma de aprendizaje online para desarrolladores. Aprende a tu ritmo con contenido de calidad.',
    footerLinks: 'Enlaces rápidos', footerContact: 'Contacto',
    footerRights: 'Todos los derechos reservados.',
    createdBy: 'Creado por', coursePlayer: 'Aula Virtual',
    notesFor: 'Notas para', instructor: 'Instructor', totalLessons: 'Total lecciones',
  },
  en: {
    catalog: 'Catalog', myLearning: 'My Learning', progress: 'Progress',
    enrollFree: 'Enroll for free', continue: 'Continue →', start: 'Start →',
    enrolled: 'Enrolled', lessons: 'lessons', hours: 'h', minutes: 'm',
    enrolledCourses: 'Enrolled courses', lessonsCompleted: 'Completed lessons',
    avgProgress: 'Average progress', learningHours: 'Learning hours',
    myCourses: 'My courses', recommended: 'Recommended for you',
    noCourses: 'No courses yet', noCoursesDesc: 'Explore the catalog and start today.',
    viewCatalog: 'View catalog →', searchPlaceholder: 'Search courses by title or topic...',
    availableCourses: 'courses available', clearFilters: 'Clear filters',
    noResults: 'No results', noResultsDesc: 'Try different terms or category.',
    all: 'All', description: 'Description', personalNotes: 'Personal notes',
    resources: 'Resources', autoSave: 'Auto-saved to LocalStorage',
    saved: 'Saved', saveNote: 'Save note', markComplete: 'Mark complete',
    completed: 'Completed ✓', previous: 'Previous', next: 'Next',
    communityComments: 'Community comments', clickComments: 'Click to load comments',
    loadingComments: 'Loading comments...', writeComment: 'Write a comment...',
    writeNotes: 'Write your notes, questions or key ideas here...',
    backToLearning: 'My Learning', duration: 'duration', videoYt: 'Video · YouTube',
    slides: 'Lesson slides (PDF)', repo: 'Course repository on GitHub',
    docs: 'Official documentation', welcome: 'Welcome back 👋',
    welcomeDesc: 'Continue where you left off or explore new courses.',
    rating: 'rating', students: 'students', level: 'Level',
    footerDesc: 'Online learning platform for developers. Learn at your own pace with quality content.',
    footerLinks: 'Quick links', footerContact: 'Contact',
    footerRights: 'All rights reserved.',
    createdBy: 'Created by', coursePlayer: 'Virtual Classroom',
    notesFor: 'Notes for', instructor: 'Instructor', totalLessons: 'Total lessons',
  }
} as const;

// ─────────────────────────────────────────────────────────────────
// DATA — IDs de YouTube verificados y activos
// ─────────────────────────────────────────────────────────────────
const COURSES: Course[] = [
  {
    id: 'angular', title: 'Angular v21: Fundamentos y Novedades', titleEn: 'Angular v21: Fundamentals & New Features',
    slug: 'angular', category: 'Frontend', instructor: 'Sergie Code',
    thumbnail: 'https://i.ytimg.com/vi/soInCF7nbDw/maxresdefault.jpg',
    description: 'Domina Angular v21: Signals, Zoneless, Control Flow moderno y arquitectura standalone desde cero.',
    descriptionEn: 'Master Angular v21: Signals, Zoneless, modern Control Flow and standalone architecture from scratch.',
    level: 'Intermedio', levelEn: 'Intermediate', totalDuration: 3600, rating: 4.8, students: 12400,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Introducción y Entorno', titleEn: 'Module 1: Intro & Setup', lessons: [
          { id: 'l1', title: 'Angular desde cero — Introducción completa', titleEn: 'Angular from scratch — Full intro', youtubeId: 'soInCF7nbDw', duration: 600 },
          { id: 'l2', title: 'Novedades Angular 18 y 19', titleEn: 'Angular 18 & 19 New Features', youtubeId: 'aiaKyhiY9TQ', duration: 540 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Signals y Control Flow', titleEn: 'Module 2: Signals & Control Flow', lessons: [
          { id: 'l3', title: 'Angular: Curso completo de 0 a experto 2025', titleEn: 'Angular: Complete course 0 to expert 2025', youtubeId: 'R1QePsia5xk', duration: 900 },
          { id: 'l4', title: 'Curso completo Angular — 10 horas', titleEn: 'Full Angular course — 10 hours', youtubeId: '3wn4ZFJVy68', duration: 900 },
        ]
      },
    ],
  },
  {
    id: 'tailwind', title: 'Tailwind CSS v4: De Cero a Experto', titleEn: 'Tailwind CSS v4: Zero to Expert',
    slug: 'tailwind', category: 'Frontend', instructor: 'Fazt Code',
    thumbnail: 'https://i.ytimg.com/vi/h6xQCE6J1VQ/maxresdefault.jpg',
    description: 'Construye interfaces modernas y responsivas con Tailwind CSS v4 sin escribir CSS personalizado.',
    descriptionEn: 'Build modern, responsive interfaces with Tailwind CSS v4 without writing custom CSS.',
    level: 'Principiante', levelEn: 'Beginner', totalDuration: 5 * 3600, rating: 4.9, students: 18700,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Fundamentos', titleEn: 'Module 1: Fundamentals', lessons: [
          { id: 'l1', title: 'Tailwind CSS v4 Completo — 5 horas', titleEn: 'Tailwind CSS v4 Complete — 5 hours', youtubeId: 'h6xQCE6J1VQ', duration: 900 },
          { id: 'l2', title: 'Aprende Tailwind CSS desde CERO', titleEn: 'Learn Tailwind CSS from ZERO', youtubeId: 'iRYsATOCwKQ', duration: 780 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Layouts Responsive', titleEn: 'Module 2: Responsive Layouts', lessons: [
          { id: 'l3', title: 'Tailwind CSS — Fundamentos en Español', titleEn: 'Tailwind CSS — Fundamentals in Spanish', youtubeId: '3xlUAMXui2c', duration: 720 },
          { id: 'l4', title: 'Tu primer sitio web con Tailwind CSS', titleEn: 'Your first website with Tailwind CSS', youtubeId: 'VbYEtvXroqE', duration: 660 },
          { id: 'l5', title: 'Curso completo Tailwind — Desde cero', titleEn: 'Full Tailwind course — From scratch', youtubeId: 'a99wgciv5eg', duration: 840 },
        ]
      },
    ],
  },
  {
    id: 'typescript', title: 'TypeScript Avanzado para Desarrolladores', titleEn: 'Advanced TypeScript for Developers',
    slug: 'typescript', category: 'Lenguajes', instructor: 'midudev',
    thumbnail: 'https://i.ytimg.com/vi/T7uaEZ3ZoZE/maxresdefault.jpg',
    description: 'Tipos avanzados, genéricos, decoradores y patrones enterprise con TypeScript moderno.',
    descriptionEn: 'Advanced types, generics, decorators and enterprise patterns with modern TypeScript.',
    level: 'Avanzado', levelEn: 'Advanced', totalDuration: 4800, rating: 4.7, students: 9300,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Fundamentos y Tipos', titleEn: 'Module 1: Fundamentals & Types', lessons: [
          { id: 'l1', title: 'Aprende TypeScript — Curso desde cero', titleEn: 'Learn TypeScript — Course from scratch', youtubeId: 'T7uaEZ3ZoZE', duration: 900 },
          { id: 'l2', title: 'TypeScript Tutorial desde CERO en Español', titleEn: 'TypeScript Tutorial from ZERO in Spanish', youtubeId: 'xtp_DuPxo9Q', duration: 840 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Avanzado y Patrones', titleEn: 'Module 2: Advanced & Patterns', lessons: [
          { id: 'l3', title: 'TypeScript Primeros Pasos — 1 hora', titleEn: 'TypeScript First Steps — 1 hour', youtubeId: '4W3UWjyyVkQ', duration: 780 },
          { id: 'l4', title: 'TypeScript curso oficial de Microsoft', titleEn: 'TypeScript — Microsoft official course', youtubeId: 'YKclM8IxkfI', duration: 900 },
        ]
      },
    ],
  },
  {
    id: 'rxjs', title: 'RxJS: Programación Reactiva Completa', titleEn: 'RxJS: Complete Reactive Programming',
    slug: 'rxjs', category: 'Frontend', instructor: 'Angular University',
    thumbnail: 'https://i.ytimg.com/vi/BOouK6J8pqg/maxresdefault.jpg',
    description: 'Observables, operadores y patrones reactivos con RxJS para apps Angular robustas.',
    descriptionEn: 'Observables, operators and reactive patterns with RxJS for robust Angular apps.',
    level: 'Intermedio', levelEn: 'Intermediate', totalDuration: 5400, rating: 4.6, students: 7800,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Observables y Subjects', titleEn: 'Module 1: Observables & Subjects', lessons: [
          { id: 'l1', title: 'Observables y tipos con Angular y RxJS', titleEn: 'Observables and types with Angular & RxJS', youtubeId: 'BOouK6J8pqg', duration: 780 },
          { id: 'l2', title: 'RxJS ¿Qué es y para qué usarlo?', titleEn: 'RxJS — What is it and why use it?', youtubeId: 'zV0NywULR_4', duration: 660 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Operadores Avanzados', titleEn: 'Module 2: Advanced Operators', lessons: [
          { id: 'l3', title: 'Mastering RxJS en Angular 2024', titleEn: 'Mastering RxJS in Angular 2024', youtubeId: 'bZKXtgNbKE0', duration: 900 },
          { id: 'l4', title: 'RxJS & Observables en Angular TechTalk', titleEn: 'RxJS & Observables in Angular TechTalk', youtubeId: 'lAGcJKuDwHQ', duration: 780 },
        ]
      },
    ],
  },
  {
    id: 'nodejs', title: 'Node.js: APIs REST con Express', titleEn: 'Node.js: REST APIs with Express',
    slug: 'nodejs', category: 'Backend', instructor: 'Fazt Web',
    thumbnail: 'https://i.ytimg.com/vi/yd_QpXWrbtQ/maxresdefault.jpg',
    description: 'Construye APIs RESTful con Node.js y Express: JWT, validación y buenas prácticas.',
    descriptionEn: 'Build RESTful APIs with Node.js and Express: JWT, validation and best practices.',
    level: 'Intermedio', levelEn: 'Intermediate', totalDuration: 6000, rating: 4.7, students: 15600,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Node y Express', titleEn: 'Module 1: Node & Express', lessons: [
          { id: 'l1', title: 'APIs con Node.js y Express desde cero', titleEn: 'APIs with Node.js and Express from scratch', youtubeId: 'yd_QpXWrbtQ', duration: 900 },
          { id: 'l2', title: 'Node JS 2024 + Express + JWT + Postgres', titleEn: 'Node JS 2024 + Express + JWT + Postgres', youtubeId: '5gLZ0Xzzmds', duration: 840 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Auth y Buenas Prácticas', titleEn: 'Module 2: Auth & Best Practices', lessons: [
          { id: 'l3', title: 'API REST con Node + MySQL — Paso a paso', titleEn: 'REST API with Node + MySQL — Step by step', youtubeId: 'uv3hVZNQVzs', duration: 780 },
          { id: 'l4', title: 'Buenas prácticas API REST con Node.js', titleEn: 'REST API best practices with Node.js', youtubeId: 'qFmwRriNJWs', duration: 720 },
        ]
      },
    ],
  },
  {
    id: 'docker', title: 'Docker y DevOps para Desarrolladores', titleEn: 'Docker & DevOps for Developers',
    slug: 'docker', category: 'DevOps', instructor: 'PabPereza',
    thumbnail: 'https://i.ytimg.com/vi/CV_Uf3Dq-EU/maxresdefault.jpg',
    description: 'Conteneriza apps con Docker y automatiza despliegues con GitHub Actions.',
    descriptionEn: 'Containerize apps with Docker and automate deployments with GitHub Actions.',
    level: 'Avanzado', levelEn: 'Advanced', totalDuration: 7200, rating: 4.8, students: 11200,
    modules: [
      {
        id: 'm1', title: 'Módulo 1: Docker Fundamentos', titleEn: 'Module 1: Docker Fundamentals', lessons: [
          { id: 'l1', title: 'Docker de NOVATO a PRO — Curso completo', titleEn: 'Docker from NOVICE to PRO — Full course', youtubeId: 'CV_Uf3Dq-EU', duration: 900 },
          { id: 'l2', title: 'Docker — Todo lo que necesitas saber 2024', titleEn: 'Docker — Everything you need to know 2024', youtubeId: 'UpkbE8FIJwQ', duration: 840 },
        ]
      },
      {
        id: 'm2', title: 'Módulo 2: Compose y CI/CD', titleEn: 'Module 2: Compose & CI/CD', lessons: [
          { id: 'l3', title: 'Domina Docker de CERO a PRO', titleEn: 'Master Docker from ZERO to PRO', youtubeId: 'Wgo3Q5sIxi4', duration: 1200 },
          { id: 'l4', title: 'Docker para Desarrolladores 2025', titleEn: 'Docker for Developers 2025', youtubeId: 'H1d_8Z6FVw4', duration: 1080 },
        ]
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
const totalLessons = (c: Course) => c.modules.reduce((a, m) => a + m.lessons.length, 0);
const allLessons = (c: Course) => c.modules.flatMap(m => m.lessons);
const fmtDur = (s: number, lang: Lang = 'es') => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}${T[lang].hours} ${m}${T[lang].minutes}` : `${m}${T[lang].minutes}`;
};
const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const CAT_COLOR: Record<string, string> = { Frontend: '#6366f1', Backend: '#10b981', Lenguajes: '#f59e0b', DevOps: '#ef4444' };
const catColor = (c: string) => CAT_COLOR[c] || '#8b5cf6';
const stars = (r: number) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

// ─────────────────────────────────────────────────────────────────
// LANG SERVICE
// ─────────────────────────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class LangService {
  private _lang = signal<Lang>((localStorage.getItem('es_lang') as Lang) || 'es');
  lang = this._lang.asReadonly();
  t = computed(() => T[this._lang()]);
  toggle() {
    const next: Lang = this._lang() === 'es' ? 'en' : 'es';
    this._lang.set(next);
    localStorage.setItem('es_lang', next);
  }
  set(l: Lang) { this._lang.set(l); localStorage.setItem('es_lang', l); }
}

// ─────────────────────────────────────────────────────────────────
// PROGRESS SERVICE
// ─────────────────────────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class ProgressService {
  private ls<T>(k: string, d: T): T { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch { return d; } }
  private ss(k: string, v: unknown) { localStorage.setItem(k, JSON.stringify(v)); }

  private readonly _enrolled = signal<string[]>(this.ls('es_enrolled', []));
  readonly enrolled = this._enrolled.asReadonly();

  isEnrolled(id: string) { return this._enrolled().includes(id); }
  enroll(id: string) {
    if (this.isEnrolled(id)) return;
    const n = [...this._enrolled(), id]; this._enrolled.set(n); this.ss('es_enrolled', n);
  }
  getProgress(id: string): Progress { return this.ls(`es_prog_${id}`, { completedLessons: [], lastWatchedLesson: null, notes: {} }); }
  saveProgress(id: string, p: Progress) { this.ss(`es_prog_${id}`, p); }
  markComplete(cid: string, lid: string) {
    const p = this.getProgress(cid);
    if (p.completedLessons.includes(lid)) return;
    this.saveProgress(cid, { ...p, completedLessons: [...p.completedLessons, lid] });
  }
  setLastWatched(cid: string, lid: string) { const p = this.getProgress(cid); this.saveProgress(cid, { ...p, lastWatchedLesson: lid }); }
  saveNote(cid: string, lid: string, note: string) { const p = this.getProgress(cid); this.saveProgress(cid, { ...p, notes: { ...p.notes, [lid]: note } }); }
  pct(cid: string, total: number) { if (!total) return 0; return Math.round((this.getProgress(cid).completedLessons.length / total) * 100); }
}

// ─────────────────────────────────────────────────────────────────
// SHARED: PROG-BAR
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'prog-bar', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [style]="ts"><div [style]="fs"></div></div>`,
})
export class ProgBar {
  val = input(0); color = input('#10b981'); h = input(4);
  get ts() { return `width:100%;height:${this.h()}px;background:rgba(255,255,255,.1);border-radius:${this.h()}px;overflow:hidden`; }
  get fs() { return `width:${this.val()}%;height:100%;background:${this.color()};border-radius:${this.h()}px;transition:width .4s`; }
}

// ─────────────────────────────────────────────────────────────────
// SHARED: COURSE CARD
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'course-card', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProgBar],
  template: `
<div class="card" [class.hov]="hov" (mouseenter)="hov=true" (mouseleave)="hov=false">
  <div class="thumb-wrap">
    <img [src]="course().thumbnail" [alt]="courseTitle()" class="thumb" loading="lazy"/>
    <span class="cat-badge" [style.background]="cc+'22'" [style.color]="cc">{{course().category}}</span>
  </div>
  <div class="body">
    <div class="top-row">
      <span class="lv" [class.lv-beg]="course().level==='Principiante'" [class.lv-int]="course().level==='Intermedio'" [class.lv-adv]="course().level==='Avanzado'">
        {{lang()==='es'?course().level:course().levelEn}}
      </span>
      <span class="stars" title="{{course().rating}}">{{stars(course().rating)}} {{course().rating}}</span>
    </div>
    <h3 class="title">{{courseTitle()}}</h3>
    <p class="desc">{{courseDesc()}}</p>
    <div class="meta-row">
      <span class="meta-item">👨‍🏫 {{course().instructor}}</span>
      <span class="meta-item">👥 {{course().students.toLocaleString()}} {{t().students}}</span>
    </div>
    @if(enrolled()){
      <prog-bar [val]="p" [h]="4" style="display:block;margin-bottom:14px"/>
    }
    <div class="footer">
      <span class="lessons">{{tl(course())}} {{t().lessons}} · {{fd(course().totalDuration, lang())}}</span>
      @if(enrolled()){
        <button class="btn-go" (click)="go.emit()">{{p>0?t().continue:t().start}}</button>
      }@else{
        <button class="btn-enroll" (click)="enroll.emit()">{{t().enrollFree}}</button>
      }
    </div>
  </div>
</div>`,
  styles: [`
    .card{background:#1e2433;border:1px solid rgba(255,255,255,.07);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;transition:border-color .2s,transform .2s,box-shadow .2s}
    .card.hov{border-color:rgba(16,185,129,.4);transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,.3)}
    .thumb-wrap{position:relative}
    .thumb{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
    .cat-badge{position:absolute;top:10px;left:10px;font-size:10px;font-weight:700;padding:3px 9px;border-radius:20px;text-transform:uppercase;letter-spacing:.5px;backdrop-filter:blur(8px)}
    .body{padding:16px;display:flex;flex-direction:column;flex:1}
    .top-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
    .lv{font-size:11px;font-weight:700;padding:2px 9px;border-radius:20px}
    .lv-beg{background:rgba(34,197,94,.15);color:#22c55e}
    .lv-int{background:rgba(245,158,11,.15);color:#f59e0b}
    .lv-adv{background:rgba(239,68,68,.15);color:#ef4444}
    .stars{font-size:12px;color:#f59e0b}
    .title{font-size:15px;font-weight:700;color:#f1f5f9;margin-bottom:7px;line-height:1.4}
    .desc{font-size:13px;color:#94a3b8;line-height:1.6;flex:1;margin-bottom:12px}
    .meta-row{display:flex;gap:12px;margin-bottom:12px;flex-wrap:wrap}
    .meta-item{font-size:12px;color:#64748b}
    .lessons{font-size:12px;color:#64748b}
    .footer{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto}
    .btn-enroll{background:#10b981;color:#fff;border:none;padding:7px 14px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;transition:background .15s;white-space:nowrap}
    .btn-enroll:hover{background:#059669}
    .btn-go{background:rgba(16,185,129,.15);color:#10b981;border:1px solid rgba(16,185,129,.35);padding:7px 14px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;transition:all .15s;white-space:nowrap}
    .btn-go:hover{background:rgba(16,185,129,.28)}
  `]
})
export class CourseCard {
  private ps = inject(ProgressService);
  private ls = inject(LangService);
  course = input.required<Course>();
  enrolled = input(false);
  go = output<void>();
  enroll = output<void>();
  hov = false;
  tl = totalLessons; fd = fmtDur; stars = stars;
  lang = this.ls.lang; t = this.ls.t;
  get cc() { return catColor(this.course().category); }
  get p() { return this.ps.pct(this.course().id, totalLessons(this.course())); }
  courseTitle() { return this.ls.lang() === 'es' ? this.course().title : this.course().titleEn; }
  courseDesc() { return this.ls.lang() === 'es' ? this.course().description : this.course().descriptionEn; }
}

// ─────────────────────────────────────────────────────────────────
// FOOTER
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'app-footer', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
<footer class="footer">
  <div class="inner">
    <div class="col brand">
      <div class="logo"><span class="le">Edu</span><span class="ls">Sphere</span></div>
      <p class="tagline">{{t().footerDesc}}</p>
      <div class="socials">
        <a href="https://www.linkedin.com/in/josmer-bertel-calle-12569a236/"  class="social" title="GitHub">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
        </a>
       


        <a href="https://github.com/JOSY12"   class="social" title="LinkedIn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
        </a>
      </div>
    </div>
    <div class="col">
      <h4>{{t().footerLinks}}</h4>
      <a routerLink="/dashboard">{{t().myLearning}}</a>
      <a routerLink="/catalog">{{t().catalog}}</a>
    </div>
    <div class="col">
      <h4>{{t().footerContact}}</h4>
      <a href="mailto:josmer1997@hotmail.es">josmer1997@hotmail.es</a>
    </div>
  </div>
  <div class="bottom">
    <span>© 2026 EduSphere. {{t().footerRights}}</span>
    <span>{{t().createdBy}} <strong>Josmer uriel Bertel calle</strong> · Abril 2026</span>
  </div>
</footer>`,
  styles: [`
    .footer{background:#0d1117;border-top:1px solid rgba(255,255,255,.07);padding:48px 24px 24px;margin-top:auto}
    .inner{max-width:1200px;margin:0 auto 32px;display:grid;grid-template-columns:2fr 1fr 1fr;gap:40px}
    .logo{font-size:20px;font-weight:800;letter-spacing:-.5px;margin-bottom:12px}
    .le{color:#f1f5f9}.ls{color:#10b981}
    .tagline{font-size:13px;color:#64748b;line-height:1.6;max-width:280px;margin-bottom:16px}
    .socials{display:flex;gap:10px}
    .social{width:34px;height:34px;border-radius:8px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;color:#94a3b8;transition:all .15s;text-decoration:none}
    .social:hover{background:rgba(16,185,129,.15);border-color:rgba(16,185,129,.3);color:#10b981}
    .col h4{font-size:13px;font-weight:700;color:#f1f5f9;margin-bottom:14px;text-transform:uppercase;letter-spacing:.5px}
    .col a{display:block;font-size:13px;color:#64748b;margin-bottom:8px;text-decoration:none;transition:color .15s}
    .col a:hover{color:#10b981}
    .bottom{max-width:1200px;margin:0 auto;padding-top:24px;border-top:1px solid rgba(255,255,255,.06);display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#475569;flex-wrap:wrap;gap:8px}
    .bottom strong{color:#94a3b8}
    @media(max-width:700px){.inner{grid-template-columns:1fr;gap:28px}}
  `]
})
export class AppFooter {
  private ls = inject(LangService);
  t = this.ls.t;
}

// ─────────────────────────────────────────────────────────────────
// DASHBOARD PAGE
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'page-dashboard', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CourseCard, AppFooter],
  template: `
<div style="animation:fadeIn .22s ease;display:flex;flex-direction:column;min-height:calc(100vh - 60px)">
  <div class="page">
    <div class="hero">
      <h1>{{t().welcome}}</h1>
      <p>{{t().welcomeDesc}}</p>
    </div>

    <div class="stats">
      <div class="stat"><span class="sn">{{myCourses().length}}</span><span class="sl">{{t().enrolledCourses}}</span></div>
      <div class="stat"><span class="sn">{{totalDone()}}</span><span class="sl">{{t().lessonsCompleted}}</span></div>
      <div class="stat"><span class="sn">{{avgPct()}}%</span><span class="sl">{{t().avgProgress}}</span></div>
      <div class="stat"><span class="sn">{{hours()}}{{t().hours}}</span><span class="sl">{{t().learningHours}}</span></div>
    </div>

    @if(myCourses().length > 0){
      <section class="mb44">
        <h2>{{t().myCourses}}</h2>
        <div class="grid">
          @for(c of myCourses(); track c.id){
            <course-card [course]="c" [enrolled]="true" (go)="nav(c.slug)"/>
          }
        </div>
      </section>
    }@else{
      <div class="empty mb44">
        <span class="ei">🎓</span>
        <h2>{{t().noCourses}}</h2>
        <p>{{t().noCoursesDesc}}</p>
        <a routerLink="/catalog" class="btn-p">{{t().viewCatalog}}</a>
      </div>
    }

    @if(recommended().length > 0){
      <section class="mb44">
        <h2>{{t().recommended}}</h2>
        <div class="grid">
          @for(c of recommended(); track c.id){
            <course-card [course]="c" [enrolled]="false" (enroll)="doEnroll(c.id)" (go)="nav(c.slug)"/>
          }
        </div>
      </section>
    }
  </div>
  <app-footer/>
</div>`,
  styles: [`
    .page{max-width:1200px;margin:0 auto;padding:36px 24px 48px;flex:1}
    .hero{margin-bottom:32px}
    .hero h1{font-size:26px;font-weight:800;color:#f1f5f9;margin-bottom:6px}
    .hero p{color:#64748b;font-size:15px}
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:44px}
    .stat{background:#1e2433;border:1px solid rgba(255,255,255,.07);border-radius:12px;padding:18px 22px;display:flex;flex-direction:column;gap:5px}
    .sn{font-size:30px;font-weight:800;color:#10b981}.sl{font-size:13px;color:#64748b}
    .mb44{margin-bottom:44px}
    h2{font-size:18px;font-weight:700;color:#f1f5f9;margin-bottom:18px}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}
    .empty{text-align:center;padding:70px 24px;background:#1e2433;border:1px dashed rgba(255,255,255,.1);border-radius:16px}
    .ei{font-size:48px;display:block;margin-bottom:14px}
    .empty h2{font-size:20px;color:#f1f5f9;margin-bottom:8px}
    .empty p{color:#64748b;margin-bottom:22px}
    .btn-p{display:inline-block;background:#10b981;color:#fff;padding:10px 22px;border-radius:9px;font-size:14px;font-weight:700;transition:background .15s}
    .btn-p:hover{background:#059669}
    @media(max-width:900px){.stats{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:560px){.stats,.grid{grid-template-columns:1fr}}
  `]
})
export class DashboardPage {
  private ps = inject(ProgressService); private router = inject(Router);
  private ls = inject(LangService); t = this.ls.t;
  myCourses = computed(() => COURSES.filter(c => this.ps.isEnrolled(c.id)));
  recommended = computed(() => COURSES.filter(c => !this.ps.isEnrolled(c.id)).slice(0, 3));
  totalDone = computed(() => this.myCourses().reduce((a, c) => a + this.ps.getProgress(c.id).completedLessons.length, 0));
  avgPct = computed(() => { const cs = this.myCourses(); if (!cs.length) return 0; return Math.round(cs.reduce((a, c) => a + this.ps.pct(c.id, totalLessons(c)), 0) / cs.length); });
  hours = computed(() => Math.round(this.myCourses().reduce((a, c) => a + c.totalDuration, 0) / 3600));
  doEnroll(id: string) { this.ps.enroll(id); }
  nav(slug: string) { this.router.navigate(['/course', slug]); }
}

// ─────────────────────────────────────────────────────────────────
// CATALOG PAGE
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'page-catalog', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, CourseCard, AppFooter],
  template: `
<div style="animation:fadeIn .22s ease;display:flex;flex-direction:column;min-height:calc(100vh - 60px)">
  <div class="page">
    <div class="hdr">
      <div>
        <h1>{{t().catalog}}</h1>
        <p>{{filtered().length}} {{t().availableCourses}}</p>
      </div>
      <div class="sw">
        <svg class="si" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
        <input [(ngModel)]="q" [placeholder]="t().searchPlaceholder" class="search"/>
      </div>
    </div>

    <div class="filters">
      @for(c of cats; track c){
        <button class="fb" [class.active]="activeCat()===c" (click)="activeCat.set(c)">{{c}}</button>
      }
    </div>

    @if(filtered().length > 0){
      <div class="grid">
        @for(c of filtered(); track c.id){
          <course-card [course]="c" [enrolled]="ps.isEnrolled(c.id)" (enroll)="ps.enroll(c.id)" (go)="nav(c.slug)"/>
        }
      </div>
    }@else{
      <div class="empty">
        <p class="ei">😔</p>
        <h3>{{t().noResults}}</h3>
        <p class="sub">{{t().noResultsDesc}}</p>
        <button (click)="reset()">{{t().clearFilters}}</button>
      </div>
    }
  </div>
  <app-footer/>
</div>`,
  styles: [`
    .page{max-width:1200px;margin:0 auto;padding:36px 24px 48px;flex:1}
    .hdr{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:26px;flex-wrap:wrap}
    h1{font-size:26px;font-weight:800;color:#f1f5f9;margin-bottom:4px}
    .hdr p{font-size:14px;color:#64748b}
    .sw{position:relative;min-width:280px;flex:1}
    .si{position:absolute;left:11px;top:50%;transform:translateY(-50%);pointer-events:none}
    .search{width:100%;background:#1e2433;border:1px solid rgba(255,255,255,.08);border-radius:10px;padding:10px 14px 10px 36px;color:#f1f5f9;font-size:14px;outline:none;transition:border-color .2s}
    .search:focus{border-color:rgba(16,185,129,.5)}
    .filters{display:flex;gap:8px;margin-bottom:28px;flex-wrap:wrap}
    .fb{padding:6px 16px;border-radius:20px;font-size:13px;cursor:pointer;background:#1e2433;border:1px solid rgba(255,255,255,.08);color:#94a3b8;font-weight:500;transition:all .15s}
    .fb:hover{border-color:rgba(16,185,129,.4);color:#f1f5f9}
    .fb.active{background:rgba(16,185,129,.15);border-color:rgba(16,185,129,.5);color:#10b981;font-weight:700}
    .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px}
    .empty{text-align:center;padding:70px 24px;background:#1e2433;border:1px dashed rgba(255,255,255,.1);border-radius:16px}
    .ei{font-size:40px;margin-bottom:10px}
    .empty h3{font-size:20px;color:#f1f5f9;margin-bottom:8px}
    .sub{font-size:14px;color:#64748b;margin-bottom:18px}
    .empty button{background:transparent;border:1px solid rgba(255,255,255,.15);color:#94a3b8;padding:8px 20px;border-radius:8px;cursor:pointer;font-size:14px;transition:all .15s}
    .empty button:hover{border-color:#10b981;color:#10b981}
    @media(max-width:560px){.grid{grid-template-columns:1fr}}
  `]
})
export class CatalogPage {
  ps = inject(ProgressService); private router = inject(Router);
  private ls = inject(LangService); t = this.ls.t;
  q = ''; activeCat = signal('Todos');
  cats = ['Todos', ...Array.from(new Set(COURSES.map(c => c.category)))];
  filtered = computed(() => {
    const q = this.q.toLowerCase().trim(), cat = this.activeCat();
    return COURSES.filter(c => {
      const mQ = !q || c.title.toLowerCase().includes(q) || c.titleEn.toLowerCase().includes(q) || c.description.toLowerCase().includes(q);
      const mC = cat === 'Todos' || c.category === cat;
      return mQ && mC;
    });
  });
  reset() { this.q = ''; this.activeCat.set('Todos'); }
  nav(slug: string) { this.router.navigate(['/course', slug]); }
}

// ─────────────────────────────────────────────────────────────────
// PLAYER PAGE
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'page-player', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormsModule],
  template: `
@if(course){
<div style="animation:fadeIn .22s ease">
  <!-- Breadcrumb -->
  <div class="bc">
    <a routerLink="/dashboard" class="bcl">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      {{t().backToLearning}}
    </a>
    <span class="bcs">›</span>
    <span class="bcc">{{lang()==='es'?course.title:course.titleEn}}</span>
  </div>

  <!-- Layout 70/30 -->
  <div class="layout">
    <!-- LEFT -->
    <div class="main">
      <!-- YouTube iframe -->
      <div class="vw">
        <iframe [src]="safeUrl()" [title]="lang()==='es'?lesson().title:lesson().titleEn"
          frameborder="0" allowfullscreen
          allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture"
          style="position:absolute;inset:0;width:100%;height:100%;border:none">
        </iframe>
      </div>

      <!-- Player bar -->
      <div class="pb">
        <div class="pi">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="#10b981"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          <span class="pt">{{lang()==='es'?lesson().title:lesson().titleEn}}</span>
        </div>
        <div class="pa">
          @if(isCurrentDone()){
            <span class="done-b">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
              {{t().completed}}
            </span>
          }@else{
            <button class="btn-done" (click)="markDone()">{{t().markComplete}}</button>
          }
          @if(hasPrev()){<button class="nav-b" (click)="goPrev()">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m15 18-6-6 6-6"/></svg>{{t().previous}}
          </button>}
          @if(hasNext()){<button class="nav-b nxt" (click)="goNext()">
            {{t().next}}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
          </button>}
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs-nav">
        @for(tab of tabs; track tab.id){
          <button class="tab" [class.active]="activeTab()===tab.id" (click)="activeTab.set(tab.id)">
            {{lang()==='es'?tab.label:tab.labelEn}}
          </button>
        }
      </div>

      <div class="tab-body">
        @if(activeTab()==='desc'){
          <div>
            <h3 class="lt">{{lang()==='es'?lesson().title:lesson().titleEn}}</h3>
            <p class="ld">{{lang()==='es'?course.description:course.descriptionEn}}</p>
            <div class="lmeta">
              <span class="lmi"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>{{fmtTime(lesson().duration)}} {{t().duration}}</span>
              <span class="lmi"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>{{t().videoYt}}</span>
              <span class="lmi"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>{{t().instructor}}: {{course.instructor}}</span>
              <span class="stars-lbl">{{stars(course.rating)}} {{course.rating}} · {{course.students.toLocaleString()}} {{t().students}}</span>
            </div>
          </div>
        }

        @if(activeTab()==='notes'){
          <div>
            <div class="nh">
              <p class="nh-hint">{{t().autoSave}}</p>
              @if(noteSaved()){<span class="saved-ok"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>{{t().saved}}</span>}
            </div>
            <textarea class="ta" rows="8" [value]="noteValue()"
              (input)="onNoteInput($any($event.target).value)"
              [placeholder]="t().writeNotes"></textarea>
            <button class="save-btn" (click)="saveNow()">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              {{t().saveNote}}
            </button>
          </div>
        }

        @if(activeTab()==='res'){
          <ul class="rl">
            <li class="ri"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>{{t().slides}}</li>
            <li class="ri"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>{{t().repo}}</li>
            <li class="ri"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>{{t().docs}}</li>
          </ul>
          @defer(on interaction){
            <div class="comments">
              <h4>{{t().communityComments}}</h4>
              <div class="comment"><div class="av">JR</div><div><span class="cn">Juan Ramírez</span><p class="ct">Excelente, muy claro el concepto. ¡Recomendado!</p></div></div>
              <div class="comment"><div class="av">ML</div><div><span class="cn">María López</span><p class="ct">Great content, very well explained step by step.</p></div></div>
              <textarea class="ta" rows="2" [placeholder]="t().writeComment"></textarea>
            </div>
          }@placeholder{
            <div class="defer-ph">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              {{t().clickComments}}
            </div>
          }@loading(minimum 200ms){
            <p class="dl">{{t().loadingComments}}</p>
          }
        }
      </div>
    </div>

    <!-- RIGHT: Sidebar -->
    <aside class="sidebar">
      <div class="sbh">
        <h2 class="sbt">{{lang()==='es'?course.title:course.titleEn}}</h2>
        <div class="sbp">
          <div class="sbt2"><div class="sbf" [style.width.%]="completedPct()"></div></div>
          <span class="sbl">{{prog().completedLessons.length}}/{{all.length}}</span>
        </div>
      </div>
      @for(mod of course.modules; track mod.id){
        <div class="mod">
          <button class="mhdr" (click)="toggleMod(mod.id)">
            <svg class="chev" [class.open]="openMods().has(mod.id)" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>
            <span class="mn">{{lang()==='es'?mod.title:mod.titleEn}}</span>
            <span class="mc">{{doneCount(mod)}}/{{mod.lessons.length}}</span>
          </button>
          @if(openMods().has(mod.id)){
            @for(l of mod.lessons; track l.id){
              <button class="lrow" [class.active]="lesson().id===l.id" [class.done]="isDone(l.id)" (click)="selectLesson(l)">
                <div class="dot" [class.dot-done]="isDone(l.id)" [class.dot-act]="lesson().id===l.id&&!isDone(l.id)">
                  @if(isDone(l.id)){<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.5"><path d="M20 6 9 17l-5-5"/></svg>}
                  @if(!isDone(l.id)&&lesson().id===l.id){<svg width="8" height="8" viewBox="0 0 24 24" fill="#10b981"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
                </div>
                <span class="ln">{{lang()==='es'?l.title:l.titleEn}}</span>
                <span class="ldur">{{fmtTime(l.duration)}}</span>
              </button>
            }
          }
        </div>
      }
    </aside>
  </div>
</div>
}`,
  styles: [`
    .bc{padding:9px 20px;background:#161b27;border-bottom:1px solid rgba(255,255,255,.06);display:flex;align-items:center;gap:8px;font-size:13px;flex-wrap:wrap}
    .bcl{color:#64748b;display:flex;align-items:center;gap:5px;transition:color .15s;text-decoration:none}.bcl:hover{color:#10b981}
    .bcs{color:#334155}.bcc{color:#94a3b8;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:400px}
    .layout{display:flex;height:calc(100vh - 101px);overflow:hidden}
    .main{flex:1;display:flex;flex-direction:column;overflow:hidden;min-width:0}
    .vw{position:relative;width:100%;aspect-ratio:16/9;background:#000;flex-shrink:0;max-height:340px}
    .pb{background:#161b27;border-top:1px solid rgba(255,255,255,.06);padding:9px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;flex-shrink:0}
    .pi{display:flex;align-items:center;gap:8px;min-width:0}
    .pt{font-size:13px;font-weight:600;color:#cbd5e1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:360px}
    .pa{display:flex;align-items:center;gap:7px}
    .btn-done{font-size:12px;padding:6px 13px;border-radius:7px;background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.4);color:#10b981;cursor:pointer;font-weight:600;transition:all .15s}.btn-done:hover{background:rgba(16,185,129,.25)}
    .done-b{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:#10b981;background:rgba(16,185,129,.1);padding:5px 12px;border-radius:20px}
    .nav-b{display:flex;align-items:center;gap:4px;font-size:12px;padding:6px 11px;border-radius:7px;background:#1e2433;border:1px solid rgba(255,255,255,.08);color:#94a3b8;cursor:pointer;transition:all .15s}.nav-b:hover{background:#262f42;color:#f1f5f9}
    .nxt{background:rgba(16,185,129,.08);border-color:rgba(16,185,129,.3);color:#10b981}.nxt:hover{background:rgba(16,185,129,.18)}
    .tabs-nav{display:flex;border-bottom:1px solid rgba(255,255,255,.06);background:#161b27;flex-shrink:0}
    .tab{padding:11px 18px;font-size:13px;font-weight:600;color:#475569;background:none;border:none;border-bottom:2px solid transparent;cursor:pointer;margin-bottom:-1px;transition:color .15s}.tab:hover{color:#94a3b8}.tab.active{color:#10b981;border-bottom-color:#10b981}
    .tab-body{flex:1;overflow-y:auto;padding:20px;background:#0f1623}
    .tab-body::-webkit-scrollbar{width:4px}.tab-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.08);border-radius:2px}
    .lt{font-size:16px;font-weight:700;color:#f1f5f9;margin-bottom:10px}
    .ld{font-size:14px;color:#64748b;line-height:1.7;margin-bottom:18px}
    .lmeta{display:flex;gap:14px;flex-wrap:wrap}
    .lmi{display:flex;align-items:center;gap:6px;font-size:13px;color:#64748b}
    .stars-lbl{font-size:13px;color:#f59e0b}
    .nh{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
    .nh-hint{font-size:12px;color:#475569}
    .saved-ok{display:flex;align-items:center;gap:4px;font-size:12px;color:#10b981;font-weight:600}
    .ta{width:100%;background:#1e2433;border:1px solid rgba(255,255,255,.08);border-radius:9px;padding:12px;color:#f1f5f9;font-size:14px;line-height:1.6;resize:vertical;outline:none;display:block;transition:border-color .2s}.ta:focus{border-color:rgba(16,185,129,.4)}
    .save-btn{display:flex;align-items:center;gap:6px;margin-top:10px;background:rgba(16,185,129,.15);border:1px solid rgba(16,185,129,.3);color:#10b981;padding:8px 16px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;transition:all .15s}.save-btn:hover{background:rgba(16,185,129,.25)}
    .rl{list-style:none;padding:0;margin:0 0 18px;display:flex;flex-direction:column;gap:8px}
    .ri{display:flex;align-items:center;gap:10px;padding:11px 14px;background:#1e2433;border:1px solid rgba(255,255,255,.07);border-radius:9px;font-size:13px;color:#94a3b8;cursor:pointer;transition:all .15s}.ri:hover{border-color:rgba(16,185,129,.3);color:#f1f5f9}
    .defer-ph{display:flex;align-items:center;gap:8px;padding:14px 16px;background:#1e2433;border:1px dashed rgba(255,255,255,.08);border-radius:8px;font-size:13px;color:#475569;cursor:pointer;transition:all .15s}.defer-ph:hover{border-color:rgba(16,185,129,.3);color:#94a3b8}
    .dl{font-size:13px;color:#475569;padding:12px 0}
    .comments h4{font-size:14px;font-weight:700;color:#f1f5f9;margin-bottom:14px}
    .comment{display:flex;gap:10px;margin-bottom:16px}
    .av{width:32px;height:32px;border-radius:50%;background:rgba(16,185,129,.2);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#10b981;flex-shrink:0}
    .cn{font-size:12px;font-weight:700;color:#94a3b8;display:block;margin-bottom:3px}.ct{font-size:13px;color:#64748b;line-height:1.5}
    /* Sidebar */
    .sidebar{width:300px;flex-shrink:0;background:#161b27;border-left:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;overflow-y:auto}
    .sidebar::-webkit-scrollbar{width:4px}.sidebar::-webkit-scrollbar-thumb{background:rgba(255,255,255,.08);border-radius:2px}
    .sbh{padding:13px 15px;border-bottom:1px solid rgba(255,255,255,.06);flex-shrink:0}
    .sbt{font-size:13px;font-weight:700;color:#f1f5f9;line-height:1.4;margin-bottom:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
    .sbp{display:flex;align-items:center;gap:10px}
    .sbt2{flex:1;height:4px;background:rgba(255,255,255,.08);border-radius:2px;overflow:hidden}
    .sbf{height:100%;background:#10b981;border-radius:2px;transition:width .4s}
    .sbl{font-size:11px;color:#10b981;font-weight:700;white-space:nowrap}
    .mod{border-bottom:1px solid rgba(255,255,255,.04)}
    .mhdr{width:100%;display:flex;align-items:center;gap:8px;padding:11px 14px;background:none;border:none;cursor:pointer;text-align:left}.mhdr:hover{background:rgba(255,255,255,.03)}
    .chev{transition:transform .2s;flex-shrink:0}.chev.open{transform:rotate(90deg)}
    .mn{font-size:12px;font-weight:700;color:#64748b;flex:1;line-height:1.4}
    .mc{font-size:11px;color:#334155;white-space:nowrap}
    .lrow{width:100%;display:flex;align-items:center;gap:9px;padding:8px 14px 8px 34px;background:none;border:none;cursor:pointer;text-align:left;transition:background .1s}.lrow:hover{background:rgba(255,255,255,.03)}
    .lrow.active{background:rgba(16,185,129,.08)}.lrow.active .ln{color:#10b981;font-weight:600}.lrow.done .ln{color:#334155}
    .dot{width:16px;height:16px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;border:1px solid #334155}
    .dot-done{background:#10b981;border-color:#10b981}.dot-act{border-color:#10b981}
    .ln{font-size:12px;color:#475569;flex:1;line-height:1.4}
    .ldur{font-size:11px;color:#334155;white-space:nowrap}
    @media(max-width:768px){.layout{flex-direction:column;height:auto}.sidebar{width:100%;border-left:none;border-top:1px solid rgba(255,255,255,.06)}}
  `]
})
export class PlayerPage implements OnInit, OnDestroy {
  private ps = inject(ProgressService); private san = inject(DomSanitizer);
  private route = inject(ActivatedRoute); private ls = inject(LangService);
  t = this.ls.t; lang = this.ls.lang;
  course!: Course; all!: Lesson[];
  prog = signal<Progress>({ completedLessons: [], lastWatchedLesson: null, notes: {} });
  lesson = signal<Lesson>({ id: '', title: '', titleEn: '', youtubeId: '', duration: 0 });
  activeTab = signal<'desc' | 'notes' | 'res'>('desc');
  noteSaved = signal(false);
  openMods = signal(new Set<string>(['m1']));
  noteValue = linkedSignal(() => this.prog().notes[this.lesson().id] ?? '');
  completedPct = computed(() => !this.all?.length ? 0 : Math.round((this.prog().completedLessons.length / this.all.length) * 100));
  isCurrentDone = computed(() => this.prog().completedLessons.includes(this.lesson().id));
  hasNext = computed(() => { const i = this.all?.findIndex(l => l.id === this.lesson().id) ?? -1; return i >= 0 && i < (this.all?.length ?? 0) - 1; });
  hasPrev = computed(() => { const i = this.all?.findIndex(l => l.id === this.lesson().id) ?? -1; return i > 0; });
  tabs = [{ id: 'desc', label: 'Descripción', labelEn: 'Description' }, { id: 'notes', label: 'Notas personales', labelEn: 'Personal notes' }, { id: 'res', label: 'Recursos', labelEn: 'Resources' }] as const;
  fmtTime = fmtTime; stars = stars;
  private saveTimer?: ReturnType<typeof setTimeout>;

  ngOnInit() {
    const slug = this.route.snapshot.paramMap.get('slug') ?? '';
    const found = COURSES.find(c => c.slug === slug);
    if (!found) return;
    this.course = found; this.all = allLessons(found); this.ps.enroll(found.id);
    const saved = this.ps.getProgress(found.id); this.prog.set(saved);
    const last = saved.lastWatchedLesson;
    const start = (last ? this.all.find(l => l.id === last) : null) ?? this.all[0];
    if (start) this.lesson.set(start);
  }
  ngOnDestroy() { clearTimeout(this.saveTimer); }

  selectLesson(l: Lesson) {
    this.lesson.set(l);
    const p = { ...this.prog(), lastWatchedLesson: l.id };
    this.prog.set(p); this.ps.saveProgress(this.course.id, p);
    const mod = this.course.modules.find(m => m.lessons.some(x => x.id === l.id));
    if (mod) { const s = new Set(this.openMods()); s.add(mod.id); this.openMods.set(s); }
  }
  markDone() {
    if (this.isCurrentDone()) return;
    this.ps.markComplete(this.course.id, this.lesson().id);
    this.prog.set(this.ps.getProgress(this.course.id));
  }
  toggleMod(id: string) { const s = new Set(this.openMods()); s.has(id) ? s.delete(id) : s.add(id); this.openMods.set(s); }
  goNext() { const i = this.all.findIndex(l => l.id === this.lesson().id); if (i < this.all.length - 1) this.selectLesson(this.all[i + 1]); }
  goPrev() { const i = this.all.findIndex(l => l.id === this.lesson().id); if (i > 0) this.selectLesson(this.all[i - 1]); }
  isDone(id: string) { return this.prog().completedLessons.includes(id); }
  doneCount(m: Module) { return m.lessons.filter(l => this.isDone(l.id)).length; }
  safeUrl(): SafeResourceUrl { return this.san.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${this.lesson().youtubeId}?rel=0&modestbranding=1`); }
  onNoteInput(val: string) {
    this.noteValue.set(val);
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => this.persistNote(val), 800);
  }
  saveNow() { this.persistNote(this.noteValue()); }
  private persistNote(val: string) {
    const p = { ...this.prog(), notes: { ...this.prog().notes, [this.lesson().id]: val } };
    this.prog.set(p); this.ps.saveProgress(this.course.id, p);
    this.noteSaved.set(true); setTimeout(() => this.noteSaved.set(false), 2000);
  }
}

// ─────────────────────────────────────────────────────────────────
// HEADER
// ─────────────────────────────────────────────────────────────────
@Component({
  selector: 'app-header', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  template: `
<header class="hdr">
  <nav class="nav">
    <a routerLink="/dashboard" class="logo"><span class="le">Edu</span><span class="ls">Sphere</span></a>
    <div class="links">
      <a routerLink="/catalog"   routerLinkActive="active" class="nl">{{t().catalog}}</a>
      <a routerLink="/dashboard" routerLinkActive="active" class="nl" [routerLinkActiveOptions]="{exact:true}">{{t().myLearning}}</a>
    </div>
    <div class="right">
      @if(ps.enrolled().length){
        <div class="chip">
          <div class="ct"><div class="cf" [style.width.%]="avgPct()"></div></div>
          <span class="cl">{{avgPct()}}%</span>
        </div>
      }
      <!-- Language toggle -->
      <button class="lang-btn" (click)="ls.toggle()" [title]="ls.lang()==='es'?'Switch to English':'Cambiar a Español'">
        <span class="flag">{{ls.lang()==='es'?'🇪🇸':'🇺🇸'}}</span>
        <span class="lang-lbl">{{ls.lang()==='es'?'ES':'EN'}}</span>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      <div class="av">ES</div>
    </div>
  </nav>
</header>`,
  styles: [`
    .hdr{position:fixed;top:0;inset-inline:0;z-index:100;height:60px;background:#0d1117;border-bottom:1px solid rgba(255,255,255,.07);box-shadow:0 1px 20px rgba(0,0,0,.5)}
    .nav{max-width:1400px;margin:0 auto;padding:0 24px;height:100%;display:flex;align-items:center;gap:28px}
    .logo{font-size:19px;font-weight:800;letter-spacing:-.5px;text-decoration:none}
    .le{color:#f1f5f9}.ls{color:#10b981}
    .links{display:flex;gap:4px}
    .nl{color:#475569;padding:6px 12px;border-radius:7px;font-size:14px;font-weight:500;transition:all .15s;text-decoration:none}
    .nl:hover,.nl.active{color:#f1f5f9;background:rgba(255,255,255,.07)}
    .right{display:flex;align-items:center;gap:10px;margin-left:auto}
    .chip{display:flex;align-items:center;gap:8px;background:rgba(16,185,129,.07);border:1px solid rgba(16,185,129,.2);border-radius:20px;padding:4px 12px}
    .ct{width:70px;height:4px;background:rgba(255,255,255,.08);border-radius:2px;overflow:hidden}
    .cf{height:100%;background:#10b981;border-radius:2px;transition:width .4s}
    .cl{font-size:12px;color:#10b981;font-weight:700}
    .lang-btn{display:flex;align-items:center;gap:5px;background:#1e2433;border:1px solid rgba(255,255,255,.1);border-radius:8px;padding:5px 10px;cursor:pointer;color:#94a3b8;font-size:13px;font-weight:600;transition:all .15s}
    .lang-btn:hover{border-color:rgba(16,185,129,.4);color:#f1f5f9}
    .flag{font-size:15px;line-height:1}
    .lang-lbl{font-size:12px;font-weight:700}
    .av{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#10b981,#059669);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#fff}
  `]
})
export class AppHeader {
  ps = inject(ProgressService); ls = inject(LangService); t = this.ls.t;
  avgPct = computed(() => {
    const ids = this.ps.enrolled(); if (!ids.length) return 0;
    const cs = COURSES.filter(c => ids.includes(c.id));
    return Math.round(cs.reduce((a, c) => a + this.ps.pct(c.id, totalLessons(c)), 0) / cs.length);
  });
}

// ─────────────────────────────────────────────────────────────────
// ROOT + ROUTES
// ─────────────────────────────────────────────────────────────────
export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardPage, title: 'Mi aprendizaje — EduSphere' },
  { path: 'catalog', component: CatalogPage, title: 'Catálogo — EduSphere' },
  { path: 'course/:slug', component: PlayerPage, title: 'Aula Virtual — EduSphere' },
  { path: '**', redirectTo: 'dashboard' },
];

@Component({
  selector: 'app-root', standalone: true, changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, AppHeader],
  template: `
    <app-header/>
    <main style="padding-top:60px;min-height:100vh;background:#0f1623">
      <router-outlet/>
    </main>
  `
})
export class App { }
