# Creador de personajes HTML · DM Station

Versión independiente en HTML, CSS y JavaScript del proceso de creación de personajes de la aplicación Svelte.

## Alcance

El objetivo de esta carpeta es reproducir el flujo de creación de personajes de nivel 1 que existe en `characters/src/LocalApp.svelte`, manteniendo sus reglas, opciones, datos, validaciones y presentación.

Incluye únicamente:
- Biblioteca local de personajes creados con esta versión.
- Flujo de creación de 12 etapas.
- Identidad, retrato y detalles narrativos.
- Clase, trasfondo y especie, con sus elecciones específicas.
- Métodos de características y aumentos.
- Competencias, dotes, maestrías, equipo inicial e idiomas.
- Selecciones de trucos y conjuros iniciales.
- Revisión, validación y guardado del personaje creado.
- Recuperación del borrador local durante la creación.

## Fuera de alcance

No se implementan vistas ni funciones de ficha posteriores a la creación. En particular, esta versión no incluye inventario editable, equipamiento, CA calculada, ataques, daño, progresión ni subida de nivel.

El equipo inicial se conserva como una elección realizada durante la creación. No se transforma en un inventario editable.

## Estructura

```
characters-html/
├── index.html
├── css/styles.css
├── js/app.js
├── js/storage.js
├── js/data-catalog.js
├── js/builder-data.js
├── js/background-characteristics.js
└── data/
```

## Almacenamiento

La versión HTML utiliza IndexedDB y una clave de borrador propias. No comparte ni modifica los datos de la aplicación Svelte.

## Referencia

La implementación Svelte original permanece intacta y es la fuente de verdad para reglas, contenido, opciones y comportamiento.

## Estado de conversión

La conversión funcional todavía requiere una comparación sistemática etapa por etapa con el creador Svelte y pruebas completas de creación, validación, guardado y recuperación del borrador. No se considera completa por el mero hecho de que la interfaz HTML esté disponible.
