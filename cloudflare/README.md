# Recepción de personajes por campaña

Servicio mínimo para transferir fichas desde el creador público a la biblioteca local del DM. No sustituye IndexedDB ni sincroniza campañas, escenas o partidas.

## Despliegue

Requiere una cuenta de Cloudflare con Workers y D1 habilitados. Desde este directorio:

1. Copia `wrangler.toml.example` como `wrangler.toml`.
2. Crea la base: `npx wrangler d1 create dm-station-character-transfer`.
3. Copia el identificador entregado por Wrangler en `database_id`.
4. Ejecuta `npx wrangler d1 execute dm-station-character-transfer --remote --file=./schema.sql`.
5. Ejecuta `npx wrangler deploy`.
6. Configura la URL publicada como `window.DMSTATION_TRANSFER_API` en el archivo de configuración del cliente.

## API

- `POST /api/invites`: crea un enlace y devuelve una clave privada para el DM y un token de envío para el jugador.
- `GET /api/invites/:id`: consulta el nombre de la campaña y si el enlace sigue activo.
- `POST /api/invites/:id/submissions`: recibe una ficha.
- `GET /api/invites/:id/submissions`: lista los envíos (requiere token del DM).
- `POST /api/invites/:id/submissions/:submissionId`: acepta o rechaza un envío (requiere token del DM).
- `POST /api/invites/:id/revoke`: desactiva el enlace (requiere token del DM).

Los tokens se guardan como hashes SHA-256. El enlace del jugador no contiene el token del DM. Las fichas se limitan a 150 KB y la bandeja devuelve como máximo 100 envíos.

## Seguridad y límites

El enlace compartido funciona como credencial de envío: quien lo tenga puede remitir fichas a esa campaña hasta que se revoque. No concede acceso a la biblioteca ni a los datos locales del DM. Los envíos quedan pendientes y solo el DM puede aceptarlos. La base D1 almacena el contenido de las fichas; no almacena credenciales de GitHub ni de DM Station.

El Worker aún necesita despliegue y configuración de la URL para habilitar el flujo desde la aplicación. La app seguirá funcionando localmente si el servicio no está configurado.
