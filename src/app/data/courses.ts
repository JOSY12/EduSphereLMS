import type { Course } from '../models';
export const COURSES: Course[] = [
  {
    id: 'angular',
    title: 'Angular v21: Fundamentos y Novedades',
    titleEn: 'Angular v21: Fundamentals & New Features',
    slug: 'angular',
    category: 'Frontend',
    instructor: 'Sergie Code',
    thumbnail: 'https://i.ytimg.com/vi/soInCF7nbDw/maxresdefault.jpg',
    description:
      'Domina Angular v21: Signals, Zoneless, Control Flow moderno y arquitectura standalone desde cero.',
    descriptionEn:
      'Master Angular v21: Signals, Zoneless, modern Control Flow and standalone architecture from scratch.',
    level: 'Intermedio',
    levelEn: 'Intermediate',
    totalDuration: 3600,
    rating: 4.8,
    students: 12400,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Introducción y Entorno',
        titleEn: 'Module 1: Intro & Setup',
        lessons: [
          {
            id: 'l1',
            title: 'Angular desde cero — Introducción completa',
            titleEn: 'Angular from scratch — Full intro',
            youtubeId: 'soInCF7nbDw',
            duration: 600,
          },
          {
            id: 'l2',
            title: 'Novedades Angular 18 y 19',
            titleEn: 'Angular 18 & 19 New Features',
            youtubeId: 'aiaKyhiY9TQ',
            duration: 540,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Signals y Control Flow',
        titleEn: 'Module 2: Signals & Control Flow',
        lessons: [
          {
            id: 'l3',
            title: 'Angular: Curso completo de 0 a experto 2025',
            titleEn: 'Angular: Complete course 0 to expert 2025',
            youtubeId: 'R1QePsia5xk',
            duration: 900,
          },
          {
            id: 'l4',
            title: 'Curso completo Angular — 10 horas',
            titleEn: 'Full Angular course — 10 hours',
            youtubeId: '3wn4ZFJVy68',
            duration: 900,
          },
        ],
      },
    ],
  },
  {
    id: 'tailwind',
    title: 'Tailwind CSS v4: De Cero a Experto',
    titleEn: 'Tailwind CSS v4: Zero to Expert',
    slug: 'tailwind',
    category: 'Frontend',
    instructor: 'Fazt Code',
    thumbnail: 'https://i.ytimg.com/vi/h6xQCE6J1VQ/maxresdefault.jpg',
    description:
      'Construye interfaces modernas y responsivas con Tailwind CSS v4 sin escribir CSS personalizado.',
    descriptionEn:
      'Build modern, responsive interfaces with Tailwind CSS v4 without writing custom CSS.',
    level: 'Principiante',
    levelEn: 'Beginner',
    totalDuration: 5 * 3600,
    rating: 4.9,
    students: 18700,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Fundamentos',
        titleEn: 'Module 1: Fundamentals',
        lessons: [
          {
            id: 'l1',
            title: 'Tailwind CSS v4 Completo — 5 horas',
            titleEn: 'Tailwind CSS v4 Complete — 5 hours',
            youtubeId: 'h6xQCE6J1VQ',
            duration: 900,
          },
          {
            id: 'l2',
            title: 'Aprende Tailwind CSS desde CERO',
            titleEn: 'Learn Tailwind CSS from ZERO',
            youtubeId: 'iRYsATOCwKQ',
            duration: 780,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Layouts Responsive',
        titleEn: 'Module 2: Responsive Layouts',
        lessons: [
          {
            id: 'l3',
            title: 'Tailwind CSS — Fundamentos en Español',
            titleEn: 'Tailwind CSS — Fundamentals in Spanish',
            youtubeId: '3xlUAMXui2c',
            duration: 720,
          },
          {
            id: 'l4',
            title: 'Tu primer sitio web con Tailwind CSS',
            titleEn: 'Your first website with Tailwind CSS',
            youtubeId: 'VbYEtvXroqE',
            duration: 660,
          },
          {
            id: 'l5',
            title: 'Curso completo Tailwind — Desde cero',
            titleEn: 'Full Tailwind course — From scratch',
            youtubeId: 'a99wgciv5eg',
            duration: 840,
          },
        ],
      },
    ],
  },
  {
    id: 'typescript',
    title: 'TypeScript Avanzado para Desarrolladores',
    titleEn: 'Advanced TypeScript for Developers',
    slug: 'typescript',
    category: 'Lenguajes',
    instructor: 'midudev',
    thumbnail: 'https://i.ytimg.com/vi/T7uaEZ3ZoZE/maxresdefault.jpg',
    description:
      'Tipos avanzados, genéricos, decoradores y patrones enterprise con TypeScript moderno.',
    descriptionEn:
      'Advanced types, generics, decorators and enterprise patterns with modern TypeScript.',
    level: 'Avanzado',
    levelEn: 'Advanced',
    totalDuration: 4800,
    rating: 4.7,
    students: 9300,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Fundamentos y Tipos',
        titleEn: 'Module 1: Fundamentals & Types',
        lessons: [
          {
            id: 'l1',
            title: 'Aprende TypeScript — Curso desde cero',
            titleEn: 'Learn TypeScript — Course from scratch',
            youtubeId: 'T7uaEZ3ZoZE',
            duration: 900,
          },
          {
            id: 'l2',
            title: 'TypeScript Tutorial desde CERO en Español',
            titleEn: 'TypeScript Tutorial from ZERO in Spanish',
            youtubeId: 'xtp_DuPxo9Q',
            duration: 840,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Avanzado y Patrones',
        titleEn: 'Module 2: Advanced & Patterns',
        lessons: [
          {
            id: 'l3',
            title: 'TypeScript Primeros Pasos — 1 hora',
            titleEn: 'TypeScript First Steps — 1 hour',
            youtubeId: '4W3UWjyyVkQ',
            duration: 780,
          },
          {
            id: 'l4',
            title: 'TypeScript curso oficial de Microsoft',
            titleEn: 'TypeScript — Microsoft official course',
            youtubeId: 'YKclM8IxkfI',
            duration: 900,
          },
        ],
      },
    ],
  },
  {
    id: 'rxjs',
    title: 'RxJS: Programación Reactiva Completa',
    titleEn: 'RxJS: Complete Reactive Programming',
    slug: 'rxjs',
    category: 'Frontend',
    instructor: 'Angular University',
    thumbnail: 'https://i.ytimg.com/vi/BOouK6J8pqg/maxresdefault.jpg',
    description:
      'Observables, operadores y patrones reactivos con RxJS para apps Angular robustas.',
    descriptionEn:
      'Observables, operators and reactive patterns with RxJS for robust Angular apps.',
    level: 'Intermedio',
    levelEn: 'Intermediate',
    totalDuration: 5400,
    rating: 4.6,
    students: 7800,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Observables y Subjects',
        titleEn: 'Module 1: Observables & Subjects',
        lessons: [
          {
            id: 'l1',
            title: 'Observables y tipos con Angular y RxJS',
            titleEn: 'Observables and types with Angular & RxJS',
            youtubeId: 'BOouK6J8pqg',
            duration: 780,
          },
          {
            id: 'l2',
            title: 'RxJS ¿Qué es y para qué usarlo?',
            titleEn: 'RxJS — What is it and why use it?',
            youtubeId: 'zV0NywULR_4',
            duration: 660,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Operadores Avanzados',
        titleEn: 'Module 2: Advanced Operators',
        lessons: [
          {
            id: 'l3',
            title: 'Mastering RxJS en Angular 2024',
            titleEn: 'Mastering RxJS in Angular 2024',
            youtubeId: 'bZKXtgNbKE0',
            duration: 900,
          },
          {
            id: 'l4',
            title: 'RxJS & Observables en Angular TechTalk',
            titleEn: 'RxJS & Observables in Angular TechTalk',
            youtubeId: 'lAGcJKuDwHQ',
            duration: 780,
          },
        ],
      },
    ],
  },
  {
    id: 'nodejs',
    title: 'Node.js: APIs REST con Express',
    titleEn: 'Node.js: REST APIs with Express',
    slug: 'nodejs',
    category: 'Backend',
    instructor: 'Fazt Web',
    thumbnail: 'https://i.ytimg.com/vi/yd_QpXWrbtQ/maxresdefault.jpg',
    description:
      'Construye APIs RESTful con Node.js y Express: JWT, validación y buenas prácticas.',
    descriptionEn:
      'Build RESTful APIs with Node.js and Express: JWT, validation and best practices.',
    level: 'Intermedio',
    levelEn: 'Intermediate',
    totalDuration: 6000,
    rating: 4.7,
    students: 15600,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Node y Express',
        titleEn: 'Module 1: Node & Express',
        lessons: [
          {
            id: 'l1',
            title: 'APIs con Node.js y Express desde cero',
            titleEn: 'APIs with Node.js and Express from scratch',
            youtubeId: 'yd_QpXWrbtQ',
            duration: 900,
          },
          {
            id: 'l2',
            title: 'Node JS 2024 + Express + JWT + Postgres',
            titleEn: 'Node JS 2024 + Express + JWT + Postgres',
            youtubeId: '5gLZ0Xzzmds',
            duration: 840,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Auth y Buenas Prácticas',
        titleEn: 'Module 2: Auth & Best Practices',
        lessons: [
          {
            id: 'l3',
            title: 'API REST con Node + MySQL — Paso a paso',
            titleEn: 'REST API with Node + MySQL — Step by step',
            youtubeId: 'uv3hVZNQVzs',
            duration: 780,
          },
          {
            id: 'l4',
            title: 'Buenas prácticas API REST con Node.js',
            titleEn: 'REST API best practices with Node.js',
            youtubeId: 'qFmwRriNJWs',
            duration: 720,
          },
        ],
      },
    ],
  },
  {
    id: 'docker',
    title: 'Docker y DevOps para Desarrolladores',
    titleEn: 'Docker & DevOps for Developers',
    slug: 'docker',
    category: 'DevOps',
    instructor: 'PabPereza',
    thumbnail: 'https://i.ytimg.com/vi/CV_Uf3Dq-EU/maxresdefault.jpg',
    description: 'Conteneriza apps con Docker y automatiza despliegues con GitHub Actions.',
    descriptionEn: 'Containerize apps with Docker and automate deployments with GitHub Actions.',
    level: 'Avanzado',
    levelEn: 'Advanced',
    totalDuration: 7200,
    rating: 4.8,
    students: 11200,
    modules: [
      {
        id: 'm1',
        title: 'Módulo 1: Docker Fundamentos',
        titleEn: 'Module 1: Docker Fundamentals',
        lessons: [
          {
            id: 'l1',
            title: 'Docker de NOVATO a PRO — Curso completo',
            titleEn: 'Docker from NOVICE to PRO — Full course',
            youtubeId: 'CV_Uf3Dq-EU',
            duration: 900,
          },
          {
            id: 'l2',
            title: 'Docker — Todo lo que necesitas saber 2024',
            titleEn: 'Docker — Everything you need to know 2024',
            youtubeId: 'UpkbE8FIJwQ',
            duration: 840,
          },
        ],
      },
      {
        id: 'm2',
        title: 'Módulo 2: Compose y CI/CD',
        titleEn: 'Module 2: Compose & CI/CD',
        lessons: [
          {
            id: 'l3',
            title: 'Domina Docker de CERO a PRO',
            titleEn: 'Master Docker from ZERO to PRO',
            youtubeId: 'Wgo3Q5sIxi4',
            duration: 1200,
          },
          {
            id: 'l4',
            title: 'Docker para Desarrolladores 2025',
            titleEn: 'Docker for Developers 2025',
            youtubeId: 'H1d_8Z6FVw4',
            duration: 1080,
          },
        ],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────
