# DM Station

DM Station es una aplicación web estática para apoyar la dirección de partidas de Dungeons & Dragons. El workspace principal está en la raíz del sitio y funciona localmente en el navegador.

## Aplicaciones

- **Workspace:** campañas, carpetas, escenas, mesa de trabajo y herramientas del DM.
- **Creador de personajes:** módulo HTML integrado desde `characters-html/`.
- **Ruta de compatibilidad:** `characters/` redirige al creador HTML actual.

## Organización del código

```text
assets/                         Recursos visuales, iconos y modelos 3D
characters-html/
  css/                          Estilos del creador
  data/                         Catálogos preparados para publicación
  js/
    app.js                      Flujo de creación, biblioteca y hoja
    storage.js                  Persistencia IndexedDB y aislamiento por campaña
src/
  tools-data/                   Datos y reglas de herramientas
  characters/data/              Catálogos del creador y reglas de personajes
  workspace/
    workspace.js                Inicialización y lógica principal del workspace
    dice-log.js                 Registro y visualización de tiradas
    grid-emphasis.js             Ajustes de presentación de la grilla
    scene-context-menu.js       Menú contextual de escena
    styles/                     Estilos del workspace, separados por área
tests/
  character-campaign-scope.test.js
index.html                      Estructura principal del workspace
pwa.js, sw.js, manifest.webmanifest
                                Instalación, actualización y modo sin conexión
```

Los scripts clásicos del workspace todavía comparten el ámbito global de la aplicación. La extracción de HTML, CSS y JavaScript a archivos separados es la primera etapa de ordenamiento; la separación posterior de responsabilidades debe conservar las interfaces existentes y validarse por etapas, sin reescrituras masivas que pongan en riesgo los datos o las funciones.

## Datos y almacenamiento

- Las campañas y escenas se guardan localmente en el navegador.
- **Cada campaña tiene su propia biblioteca de personajes.** Los personajes creados dentro de una campaña se guardan con su `campaignId`.
- Cambiar de campaña cambia la biblioteca visible y también el borrador de creación.
- Eliminar una escena o carpeta no elimina personajes. Eliminar una campaña sí elimina los personajes que pertenecen a esa campaña.
- Los personajes anteriores que todavía no tienen campaña se conservan en una sección separada llamada **Personajes sin campaña**. Desde una campaña se pueden asignar explícitamente; no se copian automáticamente a todas las campañas.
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
- GitHub Actions valida la sintaxis de los módulos, comprueba los catálogos y verifica que todos los recursos de precarga de la PWA estén incluidos en el sitio publicado.

## Publicación

Los cambios en `main` activan el workflow de GitHub Pages.
