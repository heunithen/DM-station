# DM Station

DM Station es una aplicación web estática para apoyar la dirección de partidas de Dungeons & Dragons. El espacio de trabajo principal está en la raíz del sitio.

## Aplicaciones

- **Workspace:** campañas, carpetas, escenas, herramientas y mesa de trabajo.
- **Creador de personajes:** módulo HTML integrado desde `characters-html/`. Incluye biblioteca local, creación y hoja editable.
- **Ruta de compatibilidad:** `characters/` redirige al creador HTML actual.

## Datos y almacenamiento local

- El workspace conserva campañas y escenas en el almacenamiento local del navegador.
- El creador conserva personajes en IndexedDB y borradores en el almacenamiento local del navegador.
- Los datos de usuario no forman parte de la caché de la PWA. Actualizar la aplicación no debe borrar campañas, escenas, personajes ni borradores.
- La aplicación no requiere cuentas ni un servidor de base de datos para el uso local.

## Instalar DM Station

El sitio incluye una configuración PWA. En Chromium o Chrome:

1. Abre DM Station desde su dirección HTTPS.
2. Usa la opción **Instalar DM Station** cuando aparezca, o la opción de instalación del menú del navegador.
3. Abre la aplicación desde el acceso directo creado.

La interfaz, los catálogos principales y los recursos incluidos en la precarga quedan disponibles sin conexión después de la primera instalación. Otros recursos, como retratos que todavía no se han abierto y dependencias externas, se guardan en caché a medida que se utilizan con conexión.

Cuando hay una versión nueva, DM Station muestra un botón para actualizar. La aplicación se recarga al aceptar la actualización; los datos locales se mantienen fuera de la caché.

## Estructura principal

- `index.html`: workspace.
- `pwa.js`, `manifest.webmanifest`, `sw.js`: instalación, manifiesto y caché offline.
- `characters-html/`: creador de personajes HTML.
- `src/tools-data/`: datos de bestiario, reglas y herramientas.
- `src/characters/data/`: datos de personajes y conjuros.
- `assets/`: imágenes, modelos y recursos de interfaz.

## Publicación

Los cambios en `main` activan el workflow de GitHub Pages. El workflow valida los módulos JavaScript del creador, reúne los recursos estáticos y publica el sitio.
