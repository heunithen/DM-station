# Arquitectura de estilos de DM Station

Este directorio contiene la capa visual del espacio de trabajo. Los archivos se cargan desde `index.html` en orden numérico; ese orden forma parte de la cascada actual y no debe cambiarse como una simple tarea de limpieza.

## Responsabilidad de cada hoja

| Hoja | Responsabilidad |
|---|---|
| `01-base.css` | Estructura base del documento y del workspace: barras, columnas, escenario, capas, objetos y disposición general. Es la hoja más extensa y el principal candidato a una futura división por áreas. |
| `02-design-system.css` | Variables de diseño, tipografía global, tamaños base, controles comunes, radios y accesibilidad transversal. |
| `03-dice-controls.css` | Lanzador de dados, controles rápidos, animación y presentación de resultados. También conserva los controles de la barra de edición que dependen de esta zona. |
| `04-campaign-panels.css` | Campañas, carpetas, escenas y paneles de campaña. |
| `05-content-formatting.css` | Formato editorial del contenido consultado: bestiario, reglas, conjuros y statblocks. |
| `06-dice-character.css` | Elementos visuales de dados y presentación de personajes/minifichas. |
| `07-final-overrides.css` | Excepciones finales que todavía dependen de la cascada histórica. No debe convertirse en un lugar para agregar estilos nuevos. Cada regla que permanezca aquí debe tener una razón documentada y un destino futuro. |
| `08-character-color-system.css` | Paleta semántica y aplicación de colores a características, recursos, conjuros, rasgos y fichas. |
| `09-journal.css` | Bitácora, sesiones, páginas y notas de campaña. |
| `10-scene-navigation.css` | Navegación entre escenas, árbol lateral, pestañas/Propiedades y presentación de tokens. |
| `11-welcome-screen.css` | Pantalla de bienvenida y entrada a la aplicación. |
| `12-editorial-polish.css` | Ajustes editoriales/responsive heredados que aún no se han asignado con seguridad a una hoja propietaria. Debe reducirse gradualmente, no eliminarse por nombre. |

## Reglas para futuros arreglos visuales

1. Modificar primero la hoja propietaria del componente; evitar añadir reglas nuevas a `07-final-overrides.css` o `12-editorial-polish.css`.
2. Antes de mover una regla, comprobar selectores coincidentes, especificidad, orden de carga, media queries, estados y valores computados en Chromium.
3. Mantener el orden de las 12 hojas mientras existan overrides que dependan de él.
4. No eliminar `!important` por limpieza estética. Retirarlo solo cuando la regla ganadora y los estados afectados estén comprobados.
5. Separar estructura/layout, tipografía, color, estados e interacción cuando un componente tenga suficiente complejidad; no crear archivos por cada selector aislado.
6. Cada extracción debe incluir una prueba de propiedad y una comprobación de navegador. Los cambios visuales intencionales deben registrarse aparte de la refactorización estructural.
7. Las pruebas deben cubrir escritorio, móvil, estados activos/inactivos, contenido largo, paneles abiertos/cerrados y escenarios vacíos.

## Estado de la reorganización

La primera fase trasladó ocho grupos desde las hojas genéricas hacia hojas propietarias. Aún quedan reglas históricas en `01-base.css`, `07-final-overrides.css` y `12-editorial-polish.css`. La siguiente fase debe inventariar los bloques restantes y dividir `01-base.css` por áreas sin cambiar el orden efectivo de las declaraciones.

La cantidad de declaraciones `!important` no es por sí sola una métrica de calidad: cada caso debe evaluarse por selector y por la razón de precedencia que necesita.
