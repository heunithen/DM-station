# Creador de personajes HTML · DM Station

Conversión experimental independiente del creador Svelte.

## Aislamiento

- No modifica la aplicación original de `/characters/`.
- No importa código ni módulos de Svelte.
- Los borradores se guardan en IndexedDB con la base exclusiva `dm-station-characters-html-preview`.
- No comparte ni migra personajes reales.
- Los catálogos se leen desde copias de los JSON originales incluidas en el despliegue.

## Estado de conversión

**Estimación global: 20 %.** Se contabiliza la funcionalidad de la aplicación Svelte que ya ha sido reproducida en HTML/JavaScript, no el número de archivos creados.

Implementado:
- Estructura HTML/CSS/JavaScript independiente.
- Navegación entre biblioteca, constructor y hoja de ruta.
- Guardado, lectura y eliminación de borradores mediante IndexedDB aislada.
- Catálogos originales disponibles como datos de referencia para su integración en inventario y selección de conjuros.
- Despliegue bajo `/characters-html/`.

Pendiente:
- Completar reglas especiales de especie y clase, dotes, competencias con herramientas, equipo inicial y conjuros.
- Integrar la búsqueda de objetos dentro del inventario, como en la versión Svelte (no como sección independiente).
- Terminar la validación integral del constructor y compararla con Svelte.
- Hoja completa del personaje.
- Inventario, equipo, conjuros y administración de recursos.
- Progresión y subida de nivel.
- Retratos, importación/exportación y herramientas adicionales.
- Pruebas de paridad funcional.

## Próximas etapas

1. Completar y validar el constructor y las reglas de creación.
2. Migrar la ficha y edición de personajes.
3. Migrar inventario, conjuros y herramientas de consulta integradas en la ficha.
4. Migrar progresión y subida de nivel.
5. Comparar y validar funciones antes de cualquier sustitución.
