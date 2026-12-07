# DM Station

DM Station es una aplicación web estática y local-first para apoyar al Dungeon Master en partidas de Dungeons & Dragons. Reúne la gestión de campañas y escenas, herramientas de mesa y un creador/gestor de personajes. No requiere cuentas ni un servidor de base de datos para guardar el trabajo: los datos se conservan en el navegador.

## Aplicaciones

- **Workspace del DM:** campañas, carpetas, escenas, mesa de trabajo, capas, objetos, notas y herramientas.
- **Herramientas de juego:** bestiario, conjuros, reglas, constructor de encuentros, iniciativa, dados, música y bitácora.
- **Creador de personajes:** aplicación HTML integrada desde `characters-html/`, con biblioteca por campaña, creación y hoja editable.
- **Ruta de compatibilidad:** `characters/` redirige al creador HTML actual.

## Arquitectura

```text
index.html                         Entrada del workspace
pwa.js, sw.js, manifest.webmanifest Instalación y caché PWA
assets/                            Iconos, imágenes, modelos y recursos visuales
src/
  workspace/                       Lógica del tablero y herramientas del DM
    workspace-core.js              Estado, campañas, escenas, persistencia y render
    workspace-scene.js              Cámara, objetos, capas y menús contextuales
    workspace-panels.js             Paneles, notas, música y personajes
    workspace-tools.js              Bestiario, conjuros, reglas, encuentros e iniciativa
    scene-assets.js                 Archivos e imágenes de escena en IndexedDB
    dice-log.js                     Registro de tiradas
    scene-navigation.js             Navegación de campañas, carpetas y escenas
    scene-context-menu.js            Menús contextuales de herramientas
    character-color-system.js        Colores de fichas y personajes
    welcome-screen.js                Pantalla inicial
    grid-emphasis.js                 Presentación de la cuadrícula
    styles/                          Hojas CSS organizadas por área
  tools-data/                        Datos y reglas de herramientas
  characters/data/                   Catálogos canónicos de personajes y equipo
characters-html/
  index.html                         Creador y hoja de personaje
  js/                                Lógica, catálogos y almacenamiento
  css/styles.css                     Estilos del creador
  data/                              Catálogos enriquecidos para el creador
characters/src/                      Datos fuente adicionales usados al ensamblar Pages
characters/public/images/            Retratos y recursos visuales del creador
scripts/                              Validadores y herramientas de datos
tests/                                Pruebas automatizadas con Node.js
legacy/                               Código antiguo conservado fuera del runtime
```

El workspace se divide en módulos JavaScript registrados sobre una API común. Las hojas CSS se cargan por área; todavía existe una cascada histórica con reglas que se están consolidando. El creador de personajes es una aplicación separada integrada mediante iframe y se comunica con el workspace para publicar fichas y recibir contexto de campaña.

## Datos y almacenamiento

- Las campañas, carpetas, escenas y objetos del workspace se guardan localmente en el navegador.
- Los personajes se almacenan en IndexedDB y se aíslan por `campaignId`. Cambiar de campaña cambia la biblioteca visible y el borrador de creación.
- Los personajes antiguos sin campaña se conservan como **Personajes sin campaña** hasta que se asignen explícitamente.
- Los archivos de escena se guardan como blobs en IndexedDB; la información de las campañas conserva sus referencias.
- Eliminar una escena o carpeta no elimina la biblioteca de personajes de la campaña. Eliminar una campaña sí elimina sus personajes asociados.
- La copia de seguridad local de campañas se conserva para recuperación. La aplicación no sincroniza los datos con una cuenta o servidor remoto.
- Los datos dependen del almacenamiento del navegador. No borres los datos del sitio ni restablezcas el perfil del navegador si necesitas conservar campañas, personajes o archivos locales.

### Catálogos

- `src/tools-data/monsters.json` es la fuente de criaturas que utilizan el Bestiario y el constructor de encuentros.
- `src/characters/data/items.json` es la fuente canónica de los campos comunes de equipo.
- `characters-html/data/equipmentCatalog.json` es la versión enriquecida para el creador: conserva los campos comunes y añade rareza, precio normalizado y propiedades de armadura.
- La relación entre ambos catálogos de equipo se comprueba con `npm run check:equipment-catalog`. Para sincronizar los campos comunes sin perder los metadatos enriquecidos, usa `npm run sync:equipment-catalog`.
- Los catálogos de conjuros, clases y subclases del creador se mantienen en sus directorios de datos correspondientes.

## Envío de personajes desde enlaces de campaña

El creador puede recibir fichas desde enlaces asociados a una campaña. Los envíos se guardan temporalmente en un servicio Cloudflare Worker + D1 y quedan pendientes de aprobación; al aceptarlos, se importan a la biblioteca local IndexedDB del DM. La función no sincroniza el resto de DM Station.

El servicio se encuentra en `cloudflare/`. Para habilitarlo es necesario desplegar el Worker, crear su base D1 y establecer `window.DMSTATION_TRANSFER_API` en `src/workspace/transfer-config.js`. Hasta completar esa configuración, DM Station sigue funcionando localmente y el botón de compartir informa que el servicio no está disponible.

## Instalación y modo sin conexión

DM Station incluye un manifiesto PWA y un Service Worker. Puede instalarse desde un navegador compatible mediante la opción **Instalar aplicación**.

El Service Worker almacena los recursos declarados en su lista de precarga y otros recursos conforme se utilizan. **La cobertura offline todavía no está completa:** hay hojas de estilo y scripts cargados por la página que siguen pendientes de incorporarse y validarse en la precarga. No se debe asumir que todas las herramientas y vistas funcionarán sin conexión después de una primera visita. La cobertura se está revisando en `AUDITORIA_TECNICA.txt`.

Las actualizaciones del programa no deben borrar los datos guardados en IndexedDB o almacenamiento local. La caché de la aplicación y los datos de usuario son almacenes distintos.

## Validación y desarrollo

Requisitos para ejecutar las comprobaciones: Node.js y npm.

- `npm test`: ejecuta la suite de pruebas automatizadas con Node.js.
- `npm run test:browser`: ejecuta pruebas de layout y overflow con Chromium/Playwright; requiere `npm install` y `npx playwright install chromium`.
- `npm run check:workspace`: comprueba sintaxis de los scripts del workspace y consistencia del catálogo de equipo.
- `npm run check:equipment-catalog`: valida que los campos comunes de los catálogos de equipo estén sincronizados.
- `npm run sync:equipment-catalog`: actualiza los campos comunes del catálogo enriquecido desde la fuente canónica, preservando sus metadatos adicionales.
- `node scripts/validate-rules-catalog.mjs`: valida el esquema del compendio de reglas.
- `node scripts/validate-source.mjs`: comprueba referencias locales, recursos declarados y archivos de la aplicación.

Los workflows de GitHub Actions ejecutan validaciones y construyen el sitio estático para GitHub Pages desde `main`.

Las pruebas cubren lógica, contratos, datos, estructura y un primer conjunto de comprobaciones reales de layout/responsive en Chromium para workspace, panel lateral, statblocks, cartas, minifichas y creador. **Todavía no sustituyen una batería E2E completa:** accesibilidad con lector de pantalla, recorridos completos de creación/edición, actualización del Service Worker y funcionamiento offline deben validarse aparte.

## Archivos de seguimiento

- `AUDITORIA_TECNICA.txt`: hallazgos técnicos originales, evidencia y prioridades.
- `ESTADO_RESOLUCION.txt`: estado de cada hallazgo, correcciones aplicadas, pendientes de verificación y commits.
