import fs from 'node:fs';
import assert from 'node:assert/strict';
import { COURSES } from '../src/app/data/courses.ts';
const { courses } = JSON.parse(fs.readFileSync('public/catalog/catalog.json', 'utf8'));
const areas = [
  'Frontend',
  'Backend',
  'Lenguajes',
  'DevOps',
  'Datos',
  'Inteligencia artificial',
  'Cloud',
  'Seguridad',
];
assert.equal(courses.length, 160);
assert.equal(new Set(courses.map((c) => c.id)).size, 160);
assert.equal(new Set(courses.map((c) => c.slug)).size, 160);
for (const area of areas) assert.equal(courses.filter((c) => c.category === area).length, 20, area);
let total = 0;
for (const c of courses) {
  const lessons = c.modules.flatMap((m) => m.lessons);
  assert.ok(lessons.length >= 20, c.id);
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length, c.id);
  assert.ok(fs.existsSync('public/covers/' + (c.cover || c.id) + '.svg'), c.id);
  assert.ok(c.sourceUrl?.startsWith('https://'), c.id);
  for (const l of lessons) {
    assert.ok(l.title && l.titleEn, c.id);
    assert.ok(Number.isFinite(l.duration) && l.duration >= 0);
    if (l.youtubeId) assert.match(l.youtubeId, /^[a-zA-Z0-9_-]{11}$/);
    else {
      const u = new URL(l.url);
      assert.equal(u.protocol, 'https:');
      assert.ok(
        [
          'learn.microsoft.com',
          'www.freecodecamp.org',
          'angular.dev',
          'tailwindcss.com',
          'www.typescriptlang.org',
          'rxjs.dev',
          'nodejs.org',
          'docs.docker.com',
        ].includes(u.hostname),
        l.url,
      );
    }
  }
  total += lessons.length;
}
for (const old of COURSES) {
  const updated = courses.find((c) => c.id === old.id);
  for (const lesson of old.modules.flatMap((m) => m.lessons)) {
    assert.deepEqual(
      updated.modules.flatMap((m) => m.lessons).find((l) => l.id === lesson.id),
      lesson,
      'Original video metadata changed',
    );
  }
}
console.log(
  `Catálogo válido: ${courses.length} cursos, ${areas.length} áreas y ${total} lecciones. Videos originales conservados.`,
);
