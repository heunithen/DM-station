# DM Station

DM Station publica una única aplicación oficial: la versión avanzada de gestión y creación de personajes D&D 2024.

## Aplicación oficial

La aplicación se desarrolla en `characters/` con Svelte y Vite. Incluye:

- Creador de personajes compatible con las reglas de D&D 2024.
- Biblioteca local para crear, consultar, editar y eliminar personajes.
- Persistencia en el navegador mediante IndexedDB.
- Borradores del creador guardados localmente.
- Galerías locales de retratos, especies y clases.
- Imágenes subidas por el usuario almacenadas en la ficha local.
- Comunicación de tiradas con el módulo de dados mediante `postMessage`.

La publicación de GitHub Pages compila esta aplicación directamente en la raíz del sitio. La interfaz antigua de workspace ya no forma parte del sitio publicado ni del flujo de despliegue.

## Desarrollo local

```bash
cd characters
npm ci
npm run check
npm test
npm run build
```

## Publicación

Cada cambio en `main` valida y compila `characters/`, y publica exclusivamente el resultado de esa compilación en GitHub Pages.
