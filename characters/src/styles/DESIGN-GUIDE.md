# Sistema visual y editorial de DM Station

## Identidad visual

- **Workspace:** papel cálido, tinta gris verdosa y acento bronce. El tablero conserva un contraste oscuro para mapas y elementos de escena.
- **Módulo de personajes y dirección:** superficies azul carbón, texto claro y acento violeta. El violeta identifica acciones y estados interactivos; no debe utilizarse como decoración indiscriminada.

Ambas superficies pertenecen al mismo producto. La coherencia se consigue mediante tipografía, jerarquía, espaciado, radios y comportamiento de los controles, no imponiendo un único color de fondo.

## Tipografía y lectura

- Inter para interfaz, formularios, datos y lectura continua.
- Libre Baskerville para encabezados editoriales puntuales.
- No usar serif en controles, etiquetas ni números.
- Texto habitual: 14–16 px en escritorio. No reducir de 13 px las ayudas ni los metadatos importantes.
- Etiquetas compactas: 12 px como mínimo, salvo símbolos o indicadores que no transmitan información imprescindible.
- Usar cifras tabulares para valores de juego y resultados.

## Jerarquía

1. Nombre de pantalla, personaje o criatura.
2. Encabezados de sección.
3. Valores mecánicos y acciones principales.
4. Texto explicativo.
5. Metadatos y etiquetas.

No compensar una jerarquía deficiente aumentando el peso visual de las etiquetas. Priorizar espacio, contraste y tamaño.

## Componentes y tokens

Los tokens semánticos están en `tokens.css`. La normalización tipográfica y de controles está en `design-system.css`. Los estilos de los módulos se cargan mediante `modules.css`, que conserva el orden de la cascada.

- Reutilizar variables semánticas antes de introducir colores nuevos.
- Preferir radios y espacios definidos en `design-system.css`.
- Mantener visibles los estados de foco al navegar con teclado.
- Conservar áreas táctiles cómodas.
- Asegurar contraste suficiente entre texto secundario y fondo.
- Evitar nuevas capas de correcciones globales para resolver problemas aislados.

## Orden de carga

En `main.ts`: estilos base, aplicación, tema del módulo y, al final, `design-system.css`.

En `LocalApp.svelte`: importar únicamente `modules.css` para los estilos funcionales de sus módulos.

## Criterio editorial

- Usar español neutro y consistente en etiquetas, acciones y ayudas.
- Empezar los botones con verbos: «Crear», «Guardar», «Añadir» y «Eliminar».
- Mantener una misma denominación para cada regla o dato en todas las pantallas.
- Usar «puntos de golpe», «clase de armadura», «nivel», «alcance», «duración» y «tirada de salvación» de forma uniforme.
- Separar descripción, efectos, restricciones y metadatos en bloques legibles.
- En objetos mágicos, conservar con precisión duración, cargas, acción necesaria, alcance, CD y condiciones de uso.
- En conjuros, mantener diferenciados tiempo de lanzamiento, alcance, componentes, duración y descripción.
- En bloques de estadísticas, conservar los campos mecánicos y su orden. No traducir claves internas sin adaptar también los parsers que las consumen.
- No traducir claves internas de datos sin una migración explícita. Para etiquetas heredadas, utilizar una capa de presentación como `displayStatLabel()`.
- Evitar párrafos excesivamente largos dentro de tarjetas. Utilizar subtítulos y saltos de párrafo cuando el texto describa propiedades distintas.
- No completar lagunas del texto fuente con reglas supuestas. Marcar o investigar las entradas incompletas antes de modificarlas.

## Deuda editorial conocida

El bestiario utiliza actualmente nombres, descripciones y bloques de estadísticas en inglés. Traducirlo exige una capa de presentación y pruebas de los parsers, ya que varias funciones leen directamente las claves y términos originales. No sustituir esos datos mediante una traducción masiva sin validar las reglas.
