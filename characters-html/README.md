# Creador de personajes HTML · DM Station

Esta carpeta contiene la conversión experimental del creador Svelte a HTML, CSS y JavaScript nativo.

## Aislamiento

- No modifica la aplicación original de `/characters/`.
- No importa código ni módulos de Svelte.
- Los borradores de prueba se guardan en localStorage con la clave `dm-station-characters-html-preview-v1`.
- No comparte ni migra personajes reales.

## Estado

La primera fase establece la estructura, navegación y una prueba básica de creación/borrado de borradores. No representa todavía la funcionalidad completa del creador Svelte.

## Próximas etapas

1. Inventariar y trasladar el modelo de datos y almacenamiento.
2. Migrar las reglas y el flujo de creación.
3. Migrar ficha, equipo, conjuros y progresión.
4. Comparar resultados y validar paridad funcional antes de cualquier sustitución.
