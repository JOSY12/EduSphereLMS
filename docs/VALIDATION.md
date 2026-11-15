# Verificación de EduSphere

## Recorrido

Catálogo local → filtros y paginación → curso → video o fuente oficial → apuntes y completaciones → persistencia y respaldo.

El catálogo está en `public/catalog/catalog.json`. No requiere una API externa durante el arranque ni llaves de acceso. Las lecciones externas abren la plataforma de su autor; los videos originales conservan YouTube. La aplicación no afirma haber reproducido o leído automáticamente una lección: el usuario marca su avance.

## Comprobaciones disponibles

Revisión del 15 de noviembre de 2026: 13 pruebas aprobadas, catálogo de 160 cursos y 6.841 entradas de lección válido, compilación de producción aprobada y cero vulnerabilidades en dependencias de producción. El servidor local respondió HTTP 200 para inicio, catálogo, enlace directo a un curso, JSON del catálogo y recursos SVG.

- `npm test`: migración del progreso anterior, completación idempotente y reversible, fechas semanales, búsqueda, paginación reactiva, notas al cambiar de curso, aula de lectura, persistencia, recuperación tras un error de catálogo y renderizado de las pantallas.
- `npm run catalog:check`: 160 cursos, 20 por área, al menos 20 lecciones por curso, IDs únicos, portadas existentes, protocolos y dominios válidos; comprueba que los videos originales no cambiaron.
- `npm run build`: compilación de producción y presupuestos de tamaño de Angular.
- `npm audit --omit=dev`: auditoría de las dependencias que utiliza la aplicación en producción.

## Límites

Las pruebas de interfaz se ejecutan con Angular TestBed y jsdom. No sustituyen una revisión visual en navegadores reales. La automatización de navegador no estuvo disponible en el entorno de trabajo; queda pendiente revisar visualmente el diseño móvil y de escritorio y reproducir los videos en un navegador real.

El importador de Microsoft Learn obtiene los enlaces de las unidades del índice HTML real de cada módulo. freeCodeCamp proporciona los IDs, orden y títulos mediante su API pública; los enlaces siguen su estructura de rutas. Las guías de Angular, Tailwind, TypeScript, RxJS, Node y Docker se obtienen de sus sitios oficiales. La disponibilidad futura de estos servicios y los requisitos para ejecutar sus laboratorios dependen de cada proveedor.

El progreso vive en el navegador. Las fechas históricas que no existían en la versión anterior no se inventan. Los minutos representan contenido completado con duración conocida, no tiempo real de estudio; una lectura sin duración no suma minutos ficticios.
