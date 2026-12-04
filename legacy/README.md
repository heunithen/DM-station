# Código heredado

`character-storage.js` es un adaptador antiguo para la base IndexedDB `dm-station-characters`. La aplicación activa utiliza `CharacterStorageHTML` desde `characters-html/js/storage.js` y su propia base de datos.

Este archivo se conserva como referencia de compatibilidad y posible migración futura. No se carga desde las páginas ni se debe utilizar para nuevas funciones. No se borran ni modifican bases IndexedDB existentes del navegador; mover el archivo solo cambia su ubicación en el repositorio.
