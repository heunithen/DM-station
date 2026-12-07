# Arquitectura de estilos de DM Station

Este directorio contiene la capa visual del espacio de trabajo. Los archivos se cargan desde `index.html` en un orden explícito; ese orden forma parte de la cascada actual y no debe cambiarse como una simple tarea de limpieza. Las seis hojas `01-*` son segmentos consecutivos extraídos de `01-base.css`: se cargan en el mismo orden exacto en que estaban sus reglas originales, antes de `02-design-system.css`.

## Responsabilidad de cada hoja

| Hoja | Responsabilidad |
|---|---|
| `01-base.css` | Estilos globales y estructura de la aplicación: reset, cabecera, barra lateral, marco del workspace y contenedor del escenario. |
| `01-scene-canvas.css` | Escenario, mundo, fondos, notas de escena, tokens y controles de dados asociados al tablero. |
| `01-workspace-panels.css` | Paneles laterales, árbol, listas, tarjetas y estructura de campañas/escenas. |
| `01-tool-catalogs.css` | Estructura base de bestiario, conjuros, encuentros y objetos de escena. |
| `01-notes-music-rules.css` | Estructura base de notas, reproductor musical y catálogo de reglas. |
| `01-grid-map-responsive.css` | Cuadrículas, editor de mapas y ajustes de distribución/responsive que estaban al final de la hoja original. |
| `02-design-system.css` | Variables de diseño, tipografía global, tamaños base, controles comunes, radios y accesibilidad transversal. |
| `03-dice-controls.css` | Lanzador de dados, controles rápidos, animación y presentación de resultados. También conserva los controles de la barra de edición que dependen de esta zona. |
| `04-campaign-panels.css` | Campañas, carpetas, escenas y paneles de campaña. |
| `05-content-formatting.css` | Formato editorial del contenido consultado: bestiario, reglas, conjuros, statblocks y tarjetas de referencia del DM. |
| `06-dice-character.css` | Elementos visuales de dados, botones del dock de dados rápidos y presentación de personajes/minifichas. |
| `07-final-overrides.css` | Conserva ajustes heredados del contenido de herramientas: tipografía y contraste de `#moduleTitle`/`#moduleBody`, acciones de personajes y bestiario, botón de ficha de conjuro y sus ajustes móviles. Es una capa transitoria de compatibilidad con la cascada histórica; no agregar estilos nuevos aquí. |
| `08-character-color-system.css` | Paleta semántica y aplicación de colores a características, recursos, conjuros, rasgos y fichas. |
| `09-journal.css` | Bitácora, sesiones, páginas, notas de campaña y colores de notas adhesivas colocadas en escenas. |
| `10-scene-navigation.css` | Navegación entre escenas, árbol lateral, pestañas/Propiedades, presentación de tokens, jerarquía tipográfica del árbol y marco de selección de objetos. |
| `11-welcome-screen.css` | Pantalla de bienvenida y entrada a la aplicación. |
| `12-editorial-polish.css` | Ajustes editoriales/responsive heredados de minificha, statblocks y anchos de panel que aún no se han asignado con seguridad a una hoja propietaria. La jerarquía tipográfica del árbol ya se trasladó a `10-scene-navigation.css`. Debe reducirse gradualmente, no eliminarse por nombre. |

## Validación automatizada

- `npm test` ejecuta las pruebas unitarias y de contrato.
- `npm run test:browser` ejecuta Playwright/Chromium para layout, persistencia de campañas y foco/teclado del diálogo Nueva campaña.
- En PR, GitHub Actions captura diez vistas de la rama base y de la rama propuesta y las compara byte por byte; si difieren, la CI falla y conserva el artefacto `dm-station-visual-review`. Para un cambio visual intencional, aplica la etiqueta `visual-change-approved`: la comparación estricta se omite, pero las capturas siguen generándose.

## Reglas para futuros arreglos visuales

1. Modificar primero la hoja propietaria del componente; evitar añadir reglas nuevas a `07-final-overrides.css` o `12-editorial-polish.css`.
2. Antes de mover una regla, comprobar selectores coincidentes, especificidad, orden de carga, media queries, estados y valores computados en Chromium.
3. Mantener el orden de las 17 hojas mientras existan overrides que dependan de él.
4. No eliminar `!important` por limpieza estética. Retirarlo solo cuando la regla ganadora y los estados afectados estén comprobados.
5. Separar estructura/layout, tipografía, color, estados e interacción cuando un componente tenga suficiente complejidad; no crear archivos por cada selector aislado.
6. Cada extracción debe incluir una prueba de propiedad y una comprobación de navegador. Los cambios visuales intencionales deben registrarse aparte de la refactorización estructural.
7. Las pruebas deben cubrir escritorio, móvil, estados activos/inactivos, contenido largo, paneles abiertos/cerrados y escenarios vacíos.

## Estado de la reorganización

Se completaron 13 extracciones de responsabilidad desde las hojas genéricas hacia hojas propietarias. Los cuatro grupos más recientes desde `07-final-overrides.css` fueron: tarjetas de referencia del DM a `05`, dock de dados a `06`, colores de notas a `09` y marco de selección a `10`. La jerarquía tipográfica del árbol pasó de `12-editorial-polish.css` a `10-scene-navigation.css`. `07-final-overrides.css` se redujo de 5.770 a 3340 caracteres y conserva ajustes heredados del contenido de herramientas y su jerarquía tipográfica; todavía incluye acciones de personajes/bestiario y el botón de ficha de conjuro. Se retiraron dos redundancias verificables sin cambiar el resultado visual: una regla de color de metadatos completamente sobrescrita por reglas posteriores más específicas y la declaración `font-size:8px` repetida en el breakpoint móvil de `.rule-category`, cuyo valor ya estaba definido en la regla base. `12-editorial-polish.css` ya no contiene declaraciones `!important`. Además, la jerarquía tipográfica de carpetas/escenas/capas/objetos se movió de `12-editorial-polish.css` a `10-scene-navigation.css`; el orden de cascada se conserva porque se añadió al final de la hoja propietaria y no existen reglas posteriores que la reemplacen. Aún quedan reglas históricas en `01-base.css`, `07-final-overrides.css` y `12-editorial-polish.css`. La primera división de `01-base.css` ya se realizó en seis segmentos consecutivos. La concatenación de los seis archivos reproduce byte por byte el contenido original de la hoja, por lo que no se alteró el orden de ninguna declaración. Las próximas extracciones deben centrarse en reglas que puedan asignarse a hojas propietarias sin romper la cascada.

La cantidad de declaraciones `!important` sigue siendo 132; la regla redundante retirada no contenía `!important`. No se deben eliminar por limpieza estética: cada caso debe evaluarse por selector y por la razón de precedencia que necesita.
