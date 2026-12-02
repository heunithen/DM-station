# DM Station

DM Station es una aplicación web estática para apoyar la dirección de partidas de Dungeons & Dragons. El workspace principal está en la raíz del sitio y funciona localmente en el navegador.

## Aplicaciones

- **Workspace:** campañas, carpetas, escenas, mesa de trabajo y herramientas del DM.
- **Creador de personajes:** módulo HTML integrado desde `characters-html/`.
- **Ruta de compatibilidad:** `characters/` redirige al creador HTML actual.

## Organización del código

```text
assets/                              Recursos visuales, iconos y modelos 3D
characters-html/
  css/styles.css                     Estilos del creador
  data/                              Catálogos preparados para publicación
  js/
    app.js                           Flujo de creación, biblioteca, borradores y hoja
    storage.js                       Persistencia IndexedDB por campaña
src/
  tools-data/                        Datos y reglas de herramientas
  characters/data/                   Catálogos y reglas de personajes
  workspace/
    workspace-core.js                Estado, campañas, escenas y render principal
    workspace-tools.js               Bestiario, conjuros, reglas, encuentros e iniciativa
    workspace-scene.js               Cámara, capas, objetos y menús contextuales
    workspace-panels.js              Paneles, notas, música y personajes en escena
    dice-log.js                       Registro de tiradas
    grid-emphasis.js                  Presentación de la grilla
    scene-context-menu.js             Acciones contextuales de escena
    styles/                           Estilos del workspace por área
tests/
  character-campaign-scope.test.js   Regresión de aislamiento entre campañas
scripts/
  validate-source.mjs                Integridad de referencias y recursos offline
index.html                           Estructura principal del workspace
pwa.js, sw.js, manifest.webmanifest Instalación, actualización y modo sin conexión
```

Los cuatro scripts principales del workspace se cargan en orden y comparten temporalmente el ámbito clásico que utilizaba el archivo original. La extracción reduce el HTML a estructura y separa las áreas funcionales sin cambiar de golpe el modelo de ejecución. La siguiente etapa será sustituir gradualmente ese ámbito compartido por módulos con dependencias explícitas.

## Datos y almacenamiento

- Las campañas y escenas se guardan localmente en el navegador.
- **Cada campaña tiene su propia biblioteca de personajes.** Los personajes creados dentro de una campaña se guardan con su `campaignId`.
- Cambiar de campaña cambia la biblioteca visible y también el borrador de creación.
- Eliminar una escena o carpeta no elimina personajes. Eliminar una campaña sí elimina los personajes que pertenecen a esa campaña.
- Los personajes anteriores sin `campaignId` se conservan en **Personajes sin campaña**. Pueden asignarse explícitamente a una campaña y no se muestran como personajes de otras campañas.
- Los personajes se guardan en IndexedDB. Los borradores y el workspace usan almacenamiento local del navegador.
- Los archivos de usuario no forman parte de la caché de la PWA. Actualizar el programa no debe borrar campañas, escenas, personajes ni borradores.

## Instalar DM Station

El sitio incluye una configuración PWA. En Chromium o Chrome:

1. Abre DM Station desde su dirección HTTPS.
2. Usa **Instalar DM Station** cuando aparezca, o la opción de instalación del menú del navegador.
3. Abre la aplicación desde el acceso directo creado.

La interfaz, las herramientas y los recursos incluidos en la precarga quedan disponibles sin conexión después de la primera instalación. Otros recursos se almacenan en caché a medida que se utilizan con conexión.

Cuando hay una versión nueva, DM Station muestra un botón para actualizar. La aplicación se recarga al aceptar la actualización; los datos locales se mantienen fuera de la caché.

## Validación

- `npm test`: pruebas de aislamiento de bibliotecas por campaña.
- `npm run check:workspace`: comprobación sintáctica de los scripts del workspace.
- `node scripts/validate-source.mjs`: verifica referencias locales, precarga offline e iconos PWA.
- GitHub Actions ejecuta estas comprobaciones en las solicitudes de integración y al publicar en `main`.

## Publicación

Los cambios en `main` activan el workflow de GitHub Pages.
