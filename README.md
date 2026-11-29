# DM Station

Prototipo visual 0.1 de una estación de trabajo para Dungeon Masters, pensada para campañas presenciales.

## Estado

Esta primera versión es una maqueta interactiva para validar navegación, jerarquía y dirección visual. Todavía no implementa almacenamiento real de campañas, sincronización de personajes ni conexión con reglas o bestiario.

## Ejecutar en Kubuntu

No requiere instalación ni dependencias:

1. Clona el repositorio.
2. Abre `index.html` en Firefox o Chromium.

Para trabajar en la interfaz, basta editar el HTML y recargar el navegador.

## Funciones demostrativas

- Biblioteca de campañas.
- Creación local de campañas (se guarda en el navegador mediante localStorage).
- Espacio de campaña con navegación lateral.
- Vistas conceptuales de personajes, escenas, encuentros, bestiario, conjuros, reglas y mapas.
- Búsqueda de muestra y tiradas de dados.

## Dirección del proyecto

Aplicación de escritorio multiplataforma (objetivo: Tauri), con campañas como eje organizador. Preparada para dirigir partidas presenciales: el mapa y la grilla son referencias para la mesa física, no un VTT.

