# Creador de personajes HTML · DM Station

Este es el creador de personajes que utiliza actualmente DM Station. El workspace lo abre dentro de su panel de personajes; la ruta de compatibilidad `/characters/` redirige a este módulo.

## Funciones

- Biblioteca local de personajes.
- Flujo de creación de 12 etapas.
- Retratos, trasfondo, especie y clase.
- Características, aumentos, competencias y elecciones de clase.
- Dotes, maestrías, equipo inicial, idiomas y magia inicial.
- Revisión, validación, guardado y hoja editable.

## Estructura

- `index.html`: interfaz del creador.
- `css/styles.css`: presentación.
- `js/app.js`: flujo de creación, biblioteca, borradores y hoja.
- `js/storage.js`: persistencia IndexedDB, asignación y filtrado por campaña.
- `js/data-catalog.js`: carga de catálogos.
- `js/builder-data.js`, `js/background-characteristics.js` y `js/class-features.js`: reglas y opciones.
- `data/`: catálogos preparados durante la publicación desde `characters/src/*.json`.

## Bibliotecas por campaña

Cada personaje tiene un `campaignId`. La biblioteca muestra únicamente personajes de la campaña activa. Los borradores de creación también se guardan por campaña.

Los personajes antiguos que no tengan `campaignId` no se eliminan ni se asignan por suposición: aparecen como **Personajes sin campaña** y pueden asignarse explícitamente a la campaña correcta.

Eliminar una escena no elimina personajes de la biblioteca. Eliminar una campaña elimina los personajes que tengan exactamente el identificador de esa campaña.

## Almacenamiento y compatibilidad

Los personajes se guardan en IndexedDB (`dm-station-characters-html-preview`). La actualización del esquema añade índices de campaña y escena sin borrar los registros existentes. Los datos no se sincronizan con servidores ni requieren cuentas.

El módulo continúa sujeto a auditorías de reglas, cálculos, presentación y pruebas de regresión.
