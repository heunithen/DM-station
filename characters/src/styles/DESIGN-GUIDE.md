# Sistema visual de DM Station

## Identidad

- **Workspace:** papel cálido, tinta gris verdosa y acento bronce. El tablero mantiene el contraste oscuro para mapas y elementos de escena.
- **Módulo de personajes y dirección:** superficies azul carbón, texto claro y acento violeta. El violeta identifica acciones y estados interactivos; no debe convertirse en un color decorativo aplicado a todo.

Las dos superficies pertenecen al mismo producto, pero no necesitan usar el mismo fondo. La coherencia se mantiene mediante tipografía, jerarquía, espaciado, radios y comportamiento de controles.

## Tipografía

- Inter para interfaz, formularios, datos y lectura continua.
- Libre Baskerville para encabezados editoriales puntuales.
- No usar serif en controles, etiquetas ni números.
- Texto de lectura habitual: 14–16 px en escritorio; no bajar de 13 px en ayudas y metadatos importantes.
- Etiquetas compactas: 12 px como mínimo, salvo símbolos o microindicadores que no contengan información imprescindible.
- Usar cifras tabulares para valores de juego y resultados.

## Jerarquía

1. Nombre de pantalla o personaje.
2. Encabezados de sección.
3. Valores mecánicos y acciones principales.
4. Texto explicativo.
5. Metadatos y etiquetas.

No aumentar el peso visual de una etiqueta para compensar una jerarquía deficiente. Priorizar espacio, contraste y tamaño.

## Tokens y componentes

Los tokens semánticos están en `tokens.css`. La normalización tipográfica y de controles está en `design-system.css`. Los estilos de módulos se cargan mediante `modules.css`, que conserva el orden histórico de las hojas para evitar cambios accidentales en la cascada.

- Reutilizar variables semánticas antes de introducir colores nuevos.
- Preferir los radios y espacios definidos en `design-system.css`.
- Los estados de foco deben ser visibles con teclado.
- Los controles táctiles deben conservar un área cómoda.
- Mantener contraste suficiente entre texto secundario y fondo.
- No añadir nuevas capas de «final overrides» para corregir un componente aislado.

## Orden de carga

En `main.ts`: estilos base, aplicación, tema del módulo y, al final, `design-system.css`. La hoja de normalización debe cargarse después del tema para que sus reglas tipográficas sean efectivas.

En `LocalApp.svelte`: importar únicamente `modules.css` para los estilos funcionales de sus módulos.

## Criterio editorial

- Usar español consistente en etiquetas y acciones.
- Empezar los botones con verbos: «Crear», «Guardar», «Añadir», «Eliminar».
- Mantener la misma denominación para una misma regla o dato en todas las pantallas.
- No traducir claves internas de datos sin una migración explícita. Para etiquetas heredadas, usar una capa de presentación como `displayStatLabel()`.
- Evitar párrafos largos dentro de tarjetas; usar frases cortas y una idea por bloque.

## Deuda visual pendiente

Las hojas antiguas de correcciones se conservan porque contienen reglas específicas de fichas y controles. No se deben borrar ni reescribir en bloque sin pruebas de regresión visual. La siguiente fase técnica adecuada es migrar sus reglas a componentes y tokens por módulo, retirando `!important` sólo después de comprobar cada pantalla en navegador.
