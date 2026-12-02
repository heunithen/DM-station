# Creador de personajes HTML · DM Station

Este es el creador de personajes que utiliza actualmente DM Station. El workspace lo abre dentro de su panel de personajes; la ruta de compatibilidad `/characters/` redirige a este módulo.

## Funciones incluidas

- Biblioteca local de personajes.
- Flujo de creación de 12 etapas.
- Retratos, trasfondo, especie y clase.
- Características, aumentos, competencias y elecciones de clase.
- Dotes, maestrías, equipo inicial, idiomas y magia inicial.
- Revisión, validación y guardado del personaje.
- Hoja de personaje editable y recuperación del borrador.

## Estructura

- `index.html`: interfaz del creador.
- `css/styles.css`: presentación.
- `js/app.js`: flujo, validaciones, biblioteca y hoja.
- `js/storage.js`: persistencia local de personajes.
- `js/data-catalog.js`: carga de catálogos.
- `js/builder-data.js`, `js/background-characteristics.js` y `js/class-features.js`: opciones y reglas de creación.
- `data/`: catálogos preparados durante la publicación desde `characters/src/*.json`.

## Almacenamiento

Los personajes se guardan en IndexedDB y el borrador de creación en el almacenamiento local del navegador. Este módulo no requiere cuentas ni una base de datos remota. La PWA de la raíz del proyecto almacena recursos de la aplicación en caché; no modifica ni elimina los datos de personajes.

## Estado

El módulo está publicado y operativo, pero sigue sujeto a una auditoría de reglas, integridad de datos, cálculos, presentación y pruebas de regresión. La presencia de una opción en la interfaz no sustituye la validación de su comportamiento y de su correspondencia con las reglas de D&D 2024.
