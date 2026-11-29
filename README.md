# DM Station

Estación de trabajo para dirigir campañas presenciales. Las campañas y escenas se organizan desde la aplicación principal; las fichas D&D 2024 se gestionan en un módulo independiente integrado en la misma interfaz.

## Integración de personajes D&D 2024

La rama `feature/dnd2024-character-integration` incorpora:

- Creador de personajes D&D 2024 dentro de DM Station, abierto como panel integrado.
- Biblioteca local de personajes con creación, edición, consulta y eliminación.
- Persistencia mediante IndexedDB, sin depender de Owlbear Rodeo ni de un servicio remoto para guardar fichas.
- La biblioteca gráfica completa de 204 imágenes del repositorio original está trasladada a `characters/public/`, conservando sus carpetas y rutas: retratos, ilustraciones de especie, emblemas de clase, iconos y demás recursos. Los 176 archivos de la carpeta de retratos están incorporados a las galerías de selección de la ficha y del creador. Todos los recursos se sirven desde el propio módulo, sin depender del sitio original ni de una conexión externa. Las imágenes subidas por el usuario quedan guardadas dentro de la ficha local.
- Conservación de borradores del creador en el navegador.
- Retirada de la integración heredada de Owlbear Rodeo, sincronización de salas, tracker de combate del director y generador de encuentros.
- Tiradas de características durante la creación con 4d6, descartando el dado menor.
- Envío de las tiradas solicitadas desde la ficha al módulo de dados de DM Station mediante `postMessage`.
- Aplicación independiente en `characters/`, construida con Svelte y Vite.

La integración se mantiene en una rama de trabajo; todavía no está publicada en la versión principal de GitHub Pages.

## Ejecutar localmente

La interfaz principal puede abrirse desde `index.html`.

Para desarrollar y validar el módulo de personajes:

```bash
cd characters
npm install
npm run check
npm test
npm run build
```

El resultado del módulo se genera en `dist/characters` cuando se ejecuta desde el flujo de publicación configurado.

## Arquitectura

DM Station está pensada como aplicación de escritorio multiplataforma (objetivo: Tauri) para dirigir partidas presenciales. El mapa y la grilla son referencias para la mesa física, no un VTT.


## Validación automatizada

El workflow `Character app validation` se ejecuta en cada Pull Request que modifica el módulo. Comprueba las operaciones CRUD de IndexedDB, los tipos y componentes Svelte, una prueba de navegador con Chromium para abrir el creador y recuperar una ficha tras recargar, y la compilación de Vite. La prueba automatizada cubre la persistencia y reapertura de fichas; la comunicación real de tiradas dentro del panel integrado todavía requiere una prueba manual.
