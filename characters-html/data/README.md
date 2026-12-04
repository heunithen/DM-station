# Catálogo de equipo del creador

La fuente canónica de los campos comunes del equipo es `src/characters/data/items.json`.

`equipmentCatalog.json` es la proyección enriquecida que consume el creador de personajes. Conserva los campos comunes (`name`, `type`, `price`, `weight`, `source`, `description`) y puede añadir metadatos propios del creador (opcionales según el tipo de objeto): `rarity`, `priceCopper`, `priceLabel`, `magical`, `armorBase` y `armorMaxDex`.

No reemplazar `equipmentCatalog.json` por el catálogo base: se perderían datos de rareza, precio normalizado y reglas de armadura. Para sincronizar los campos comunes desde la fuente canónica sin perder esos metadatos:

- `npm run check:equipment-catalog` verifica nombres, duplicados, campos comunes y campos enriquecidos.
- `npm run sync:equipment-catalog` actualiza los campos comunes desde la fuente y conserva los seis campos enriquecidos.

La verificación se ejecuta en CI y en el workflow de Pages.
