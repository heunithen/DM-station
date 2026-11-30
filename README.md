# DM Station

DM Station es una estación de trabajo para dirigir campañas presenciales de D&D. Permite organizar campañas y escenas, preparar material de referencia y gestionar personajes desde una interfaz integrada.

## Módulo de personajes D&D 2024

La aplicación de personajes se encuentra en `characters/` y está construida con Svelte y Vite. Incluye:

- Creador de personajes compatible con las reglas de D&D 2024.
- Biblioteca local para crear, consultar, editar y eliminar personajes.
- Persistencia en el navegador mediante IndexedDB.
- Borradores del creador guardados localmente.
- Galerías de retratos, especies y clases alojadas en el propio repositorio.
- Imágenes subidas por el usuario almacenadas en la ficha local.
- Comunicación de tiradas con el módulo de dados de DM Station mediante `postMessage`.

La rama `feature/dnd2024-character-integration` contiene el desarrollo de esta integración. Su publicación depende del flujo de despliegue configurado para la rama correspondiente.

## Desarrollo local

La interfaz principal puede abrirse desde `index.html`.

Para desarrollar y validar el módulo de personajes:

```bash
cd characters
npm install
npm run check
npm test
npm run build
```

La compilación de Vite genera los archivos de distribución del módulo en `dist/characters` cuando se ejecuta con la configuración de publicación del repositorio.

## Arquitectura

DM Station está diseñada como una aplicación de escritorio multiplataforma, con Tauri como objetivo de empaquetado. El mapa y la cuadrícula sirven como referencias visuales para la mesa física; la aplicación no pretende sustituir a un VTT.

## Validación automatizada

El workflow `Character app validation` valida el módulo de personajes cuando se ejecuta en el contexto de integración configurado. Incluye comprobaciones de tipos y componentes Svelte, pruebas de persistencia CRUD con IndexedDB, pruebas de navegador con Chromium y compilación de Vite. La comunicación de tiradas dentro del panel integrado requiere además una comprobación manual.
