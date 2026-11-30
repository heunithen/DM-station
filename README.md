# DM Station

DM Station mantiene el **workspace como pantalla de inicio** y utiliza la aplicación avanzada de personajes D&D 2024 como módulo integrado del proyecto.

## Aplicaciones

- **Workspace:** pantalla principal de DM Station, con escenas, herramientas y espacio de trabajo.
- **Personajes:** aplicación avanzada desarrollada en `characters/`, con creador D&D 2024, biblioteca local, edición y persistencia mediante IndexedDB.

La aplicación avanzada se publica bajo `/characters/`; no reemplaza la portada del workspace.

## Desarrollo local

```bash
cd characters
npm ci
npm run check
npm test
npm run build
```

## Publicación

Cada cambio en `main` valida y compila el módulo avanzado, conserva el workspace en la raíz y publica ambos en GitHub Pages.
