# EduSphere

Un espacio de aprendizaje de **Josmer Bertel Calle**. Explora cursos, guarda lo que te interesa, toma apuntes por lección y conserva tu progreso sin crear una cuenta.

Interfaz editorial en azul, papel, coral y lavanda, con bordes definidos, ilustraciones propias y temas día/noche. Diseñada para escritorio y móvil.

## Ejecutar

Requiere Node.js 26 y npm.

```sh
npm ci
npm start -- --host 127.0.0.1 --port 4200
```

Abre `http://localhost:4200`. No necesita `.env`, backend ni API keys.

```sh
npm test
npm run catalog:check
npm run build
npm audit --omit=dev
```

El resultado está en `dist/EduSphereLMS/browser`. `vercel.json` configura las rutas de la SPA y su directorio de salida; `package.json` y `.nvmrc` usan Node 26.

## El catálogo

**160 cursos: 20 por área y al menos 20 lecciones por curso.**

| Área | Cursos |
| --- | ---: |
| Frontend | 20 |
| Backend | 20 |
| Lenguajes | 20 |
| DevOps | 20 |
| Datos | 20 |
| Inteligencia artificial | 20 |
| Cloud | 20 |
| Seguridad | 20 |

Se conservan los seis cursos originales —Angular, Tailwind, TypeScript, RxJS, Node.js y Docker— con los mismos IDs y videos. Se amplían con guías oficiales. El resto combina prácticas de freeCodeCamp, rutas de Microsoft Learn y selecciones de módulos oficiales claramente atribuidas a EduSphere.

Los tutoriales interactivos y las lecturas abren su fuente original; los videos se reproducen con YouTube en el aula. Se puede tomar apuntes y marcar una lección al regresar. El contenido conserva el idioma de su autor; la interfaz ofrece español e inglés y utiliza los títulos localizados de Microsoft Learn cuando están disponibles. Algunos laboratorios externos requieren una cuenta o recursos propios.

Solo se incluyen títulos, enlaces y metadatos. Los textos completos, ejercicios y soluciones permanecen en las plataformas de sus autores. No se inventan puntuaciones, alumnos, videos ni duraciones de lectura. Algunos módulos oficiales aparecen en varias rutas relacionadas: el conteo representa lecciones dentro de cada curso, no contenidos exclusivos de toda la biblioteca.

### Actualizar contenido

El catálogo ya viene incluido; instalar o compilar **no descarga** miles de lecciones ni depende de los proveedores externos. Se carga una sola instantánea local al iniciar la app, separada del paquete inicial de Angular. El listado muestra doce tarjetas por página.

```sh
# Usa la caché local si existe; la crea desde las fuentes oficiales si falta.
npm run catalog:sync

# Vuelve a consultar las fuentes.
npm run catalog:refresh

# Comprueba cantidades, enlaces, portadas e integridad de los videos originales.
npm run catalog:check
```

La caché está en `tmp/catalog-source/` y no se sube a Git. El resultado y la procedencia se guardan en `public/catalog/catalog.json` y `public/catalog/sources.json`. Revisa el diff antes de publicar una actualización: los proveedores pueden retirar o reorganizar cursos. El importador falla si no puede reunir 20 cursos por área o 20 lecciones por curso.

Fuentes: [Microsoft Learn](https://learn.microsoft.com/training/), [API pública del currículo de freeCodeCamp](https://curriculum-db.freecodecamp.org/), [Angular](https://angular.dev/tutorials/learn-angular), [Tailwind](https://tailwindcss.com/docs), [TypeScript](https://www.typescriptlang.org/docs/), [RxJS](https://rxjs.dev/guide/overview), [Node.js](https://nodejs.org/en/learn) y [Docker](https://docs.docker.com/get-started/). Los videos originales conservan sus respectivos autores.

## Tu espacio

- Búsqueda reactiva, filtros de área y nivel, orden y paginación.
- Biblioteca personal, favoritos, continuidad de lecciones y progreso reversible.
- Apuntes guardados inmediatamente para la lección correcta; búsqueda y exportación Markdown.
- Actividad por fecha local y meta semanal de contenido con duración conocida.
- Perfil local, temas día/noche e interfaz en español/inglés.
- Exportación e importación de respaldos JSON con validación y confirmación antes de reemplazar datos.

Los datos se guardan en `localStorage` con la clave `edusphere:v2`. Se migran `es_enrolled`, `es_lang` y `es_prog_*` sin eliminar las claves anteriores ni inventar fechas históricas. Los minutos de contenido completado no representan tiempo real de estudio; las lecturas sin duración no suman minutos ficticios. Exporta un respaldo antes de cambiar de navegador o borrar sus datos.

Si no puede cargarse el catálogo, se bloquean las modificaciones para proteger el progreso existente y se ofrece reintentar. Si el navegador impide guardar datos, la aplicación avisa y permite exportar los cambios que sigan en memoria.

## Desarrollo

Angular 21 con componentes standalone, Signals y detección de cambios sin Zone.js. La lógica de persistencia y progreso está separada de las pantallas en `src/app/core/`. `scripts/create-art.mjs` y `scripts/create-area-art.mjs` generan las ilustraciones SVG propias sin servicios externos.

Las dependencias se actualizaron dentro de Angular 21. La auditoría de producción no reporta vulnerabilidades al momento de esta revisión; npm todavía señala avisos moderados en herramientas de desarrollo transitivas que requieren cambios de versión mayores. No se aplicó una actualización forzada.

Consulta [la validación y sus límites](docs/VALIDATION.md). Las pruebas de interfaz usan Angular TestBed y jsdom; la revisión visual y reproducción real en navegador quedan pendientes por falta de automatización de navegador en el entorno de trabajo.

**Hecho por Josmer Bertel Calle.**
