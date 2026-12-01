# Creador de personajes HTML · DM Station

Conversión experimental independiente del creador Svelte.

## Aislamiento

- No modifica la aplicación original de `/characters/`.
- No importa código ni módulos de Svelte.
- Los borradores se guardan en IndexedDB con la base exclusiva `dm-station-characters-html-preview`.
- No comparte ni migra personajes reales.
- Los catálogos se leen desde copias de los JSON originales incluidas en el despliegue.

## Estado de conversión

**Estimación global: 59 %.** Se contabiliza la funcionalidad de la aplicación Svelte que ya ha sido reproducida en HTML/JavaScript, no el número de archivos creados.

Implementado:
- Estructura HTML/CSS/JavaScript independiente.
- Navegación entre biblioteca, constructor y hoja de ruta.
- Guardado, lectura y eliminación de borradores mediante IndexedDB aislada.
- Catálogos originales disponibles como datos de referencia para su integración en inventario y selección de conjuros.
- Retrato subido por el usuario, datos de apariencia y características narrativas de trasfondo.
- El equipo inicial de clase y trasfondo se incorpora al inventario de la ficha HTML, agrupando objetos repetidos y conservando cantidades y procedencia.
- Inventario editable: añadir objetos del catálogo, ajustar cantidades, retirar objetos y modificar el oro inicial; los elementos pendientes de identificar permanecen señalados.
- Estados de equipo para armas, armaduras y escudos, con selección de arma(s), una armadura y un escudo; se guardan junto al personaje.
- La ficha muestra una estimación de CA basada en la armadura, el modificador de Destreza y el escudo, y lista las armas equipadas.
- Generación aleatoria de personalidad, ideal, vínculo y defecto usando las tablas originales.
- Recuperación automática de borrador de creación en almacenamiento local separado.
- Despliegue bajo `/characters-html/`.

Pendiente:
- Completar elecciones especiales de clase y especie, dotes mágicas, equipo inicial y progresión de conjuros.
- Integrar las armas equipadas con los ataques de la ficha y ampliar el cálculo de CA para contemplar defensas especiales de clase, especie, dotes y objetos mágicos.
- Terminar la validación integral del constructor y compararla con Svelte.
- Hoja completa del personaje.
- Inventario, equipo, conjuros y administración de recursos.
- Progresión y subida de nivel.
- Retratos, importación/exportación y herramientas adicionales.
- Pruebas de paridad funcional.

## Próximas etapas

1. Completar las 12 etapas del constructor y validar las reglas de creación.
2. Migrar la ficha y edición de personajes.
3. Migrar inventario, conjuros y herramientas de consulta integradas en la ficha.
4. Migrar progresión y subida de nivel.
5. Comparar y validar funciones antes de cualquier sustitución.


### Iteración 5 — 29 %
- Reglas de especie incorporadas como datos explícitos: rasgos principales de las diez especies.
- Elección de tamaño para Aasimar, Humano y Tiefling.
- Elección de aptitud mágica para Elfo, Gnomo y Tiefling.
- Validación de tamaño, aptitud mágica, dote adicional humana y duplicación de habilidad entre especie y trasfondo.
- Los datos elegidos se guardan en el personaje.
- La aplicación Svelte original permanece sin modificaciones.


### Iteración 6 — 34 %
- Elecciones internas de dotes de origen: Habilidoso, Fabricante y Músico.
- Elecciones de la dote adicional del Humano, diferenciadas de la dote del trasfondo.
- Aptitudes especiales iniciales de Brujo, Clérigo, Druida y Guerrero.
- Selección de maestrías con armas para Bárbaro, Explorador, Guerrero, Paladín y Pícaro, con restricciones por clase.
- Elección entre paquetes de equipo A y B de las doce clases.
- Elección del equipo del trasfondo: paquete de objetos o 50 po, con descripción del equipo A para los 16 trasfondos.
- Elección de dos idiomas adicionales para todos los personajes y un idioma adicional para Pícaro, sin duplicar los idiomas seleccionados.
- Elección de equipo inicial del Guerrero A/B/C, incluyendo la opción de 155 po.
- Validaciones y persistencia de las elecciones en el personaje.
- No se ha modificado la app Svelte original.


### Iteración 7 — 38 %
- Competencias con herramientas de clase: tres instrumentos musicales para Bardo y una herramienta de artesano o instrumento para Monje.
- Competencias fijas de herramientas para Druida y Pícaro.
- Pericia del Pícaro: selección de dos habilidades entre las competencias obtenidas.
- Las selecciones de herramientas y pericias se validan contra duplicados con trasfondo y dotes.
- Se corrige la prevención de habilidades de clase duplicadas con habilidades otorgadas por dotes.
- Se registran en el personaje las competencias con herramientas, armaduras, armas y tiradas de salvación de cada clase, incluidos los cambios de Protector y Guardián.
- Svelte original permanece sin modificaciones.
- Pendiente: probar el constructor en navegador y completar el resto de las etapas.


### Iteración 8 — 43 %
- Incorporadas las listas de trucos y conjuros de nivel 1 de las clases lanzadoras desde los datos originales.
- Selección validada de trucos y conjuros iniciales para Bardo, Brujo, Clérigo, Druida, Explorador, Hechicero, Mago y Paladín.
- Para el Mago, selección de seis conjuros para el libro y cuatro conjuros preparados que deben pertenecer a ese libro.
- Implementadas las elecciones internas de la dote Iniciado en la magia para las variantes de Clérigo, Druida y Mago: dos trucos, un conjuro de nivel 1 y aptitud mágica.
- Se guardan las selecciones de magia de clase y de las dotes dentro del personaje.
- Se mantienen separadas las elecciones de la dote del trasfondo y la dote adicional del Humano.
- Svelte original permanece sin modificaciones.
- Pendiente: validar el flujo completo en navegador, completar aptitudes especiales de clase y continuar con las etapas restantes.


### Iteración 9 — 45 %
- Brujo con Pacto del grimorio: selección de tres trucos y dos conjuros rituales de nivel 1, tomando opciones de las listas originales.
- Pícaro: elección y validación de un idioma adicional junto con Jerga de ladrones.
- Las nuevas elecciones se guardan en el registro del personaje.
- Se reinician las selecciones específicas cuando se cambia de clase o se abandona el Pacto del grimorio.
- Svelte original permanece sin modificaciones.
- Pendiente: pruebas funcionales en navegador, otras elecciones de clase y completar las etapas de creación restantes.


### Iteración 10 — 49 %
- Añadida la elección de equipo de trasfondo A/B: objetos originales del trasfondo o 50 po.
- Incorporadas las descripciones del equipo inicial de los 16 trasfondos.
- Añadida la selección obligatoria de dos idiomas adicionales, además del Común.
- Para el Pícaro, se añade un idioma adicional distinto de Jerga de ladrones y de los dos idiomas elegidos.
- Se completa la opción C del equipo inicial del Guerrero: 155 po, sin recibir los objetos de A ni B.
- Se guardan las elecciones de equipo e idiomas en el registro del personaje y se validan antes de guardar.
- La aplicación Svelte original permanece intacta.
- Pendiente: confirmar validación y despliegue; todavía no se han realizado pruebas funcionales de navegador.


### Iteración 11 — 51 %
- Incorporada la modalidad de selección sugerida de conjuros iniciales para las clases lanzadoras, además de la selección manual.
- Las propuestas usan las listas sugeridas de la aplicación Svelte original y permanecen editables después de cargarse.
- Al cambiar la especialidad del Clérigo o Druida, se actualiza la selección sugerida y se contempla el truco adicional de Taumaturgo o Naturalista.
- La elección manual no se sobrescribe al cambiar entre modalidades.
- Se guarda el método de selección junto con los conjuros elegidos.
- La aplicación Svelte original permanece intacta.
- Pendiente: validar el flujo completo en navegador y continuar con las aptitudes especiales de clase y el inventario inicial estructurado.


### Iteración 12 — 53 %
- Se carga el catálogo original de equipo en el constructor HTML.
- Los paquetes iniciales elegidos para clase y trasfondo se desglosan en entradas individuales, con cantidades y procedencia.
- Los nombres identificados se vinculan a los registros del catálogo, conservando su nombre, tipo, descripción y precio para futuras etapas de inventario.
- Se separa el oro incluido en los paquetes del listado de objetos.
- Las entradas que no coinciden con el catálogo quedan marcadas para revisión, en lugar de asignarles un objeto incorrecto.
- El registro guardado del personaje incluye `startingEquipment` y `startingCurrencyGold`.
- La aplicación Svelte original permanece intacta.
- Pendiente: resolver las entradas ambiguas de paquetes, probar la creación completa en navegador y conectar estas entradas a la ficha/inventario definitivo.


### Iteración 13 — 54 %
- Se amplía la correspondencia entre los paquetes de clase/trasfondo y el catálogo de equipo.
- Se reconocen correctamente cantidades plurales frecuentes: dagas, hachas de mano, jabalinas y bolsas.
- Se convierten las cantidades de hojas de pergamino y frascos de aceite en cantidades de los objetos correspondientes.
- Se normalizan flechas y virotes como munición, sin confundirlos con armas.
- Se conservan variantes de libros y canalizadores en los datos de cada entrada para no perder el detalle elegido en el paquete.
- Se intenta resolver instrumento musical, juego y herramientas de artesano mediante la elección correspondiente del personaje; si no existe una coincidencia exacta en el catálogo, la entrada continúa marcada para revisión.
- Las entradas reconocidas conservan referencia al registro del catálogo, descripción, tipo y precio. Las no reconocidas no se convierten en objetos inventados.
- La aplicación Svelte original permanece intacta.
- Pendiente: completar las herramientas que no existen en el catálogo, verificar los paquetes de las 12 clases y 16 trasfondos con pruebas automatizadas, y conectar el equipo inicial al inventario editable.


### Iteración 14 — 55 %
- Se amplía el reconocimiento de equipo del Acólito y del Animador: el libro de oraciones y los disfraces se vinculan a sus entradas del catálogo.
- Se incorpora la selección real del personaje para los paquetes que permiten escoger un instrumento musical, un juego o una herramienta de artesano.
- La selección de Monje distingue herramientas de artesano e instrumentos musicales; si el elemento elegido no existe en el catálogo, se conserva su nombre exacto y queda pendiente de vinculación.
- Se conservan las variantes de canalizadores y libros sin perder el objeto base del catálogo.
- Se contrastaron los textos de los 16 trasfondos y las 24 alternativas de equipo de las 12 clases: 116 fragmentos de objetos antes de considerar elecciones dinámicas.
- La única familia de entradas fijas que sigue sin correspondencia en el catálogo es «Suministros de calígrafo» (aparece en tres paquetes); se mantiene explícita como pendiente y no se sustituye por un objeto distinto.
- La aplicación Svelte original permanece intacta.
- Pendiente: incorporar al catálogo o modelar como entrada propia los suministros de calígrafo, validar todas las elecciones dinámicas con personajes de prueba y conectar el equipo inicial al inventario editable.


### Iteración 14 — 55 %
- Se añade una elección explícita del instrumento musical que recibe el Bardo con el paquete de equipo A; se valida antes de guardar y se conserva en el personaje.
- La elección de equipo del Bardo queda separada de sus tres competencias con instrumentos: ya no se toma arbitrariamente la primera competencia como objeto inicial.
- La identificación de elecciones dinámicas se limita al origen que corresponde: herramienta elegida por trasfondo, herramienta del Monje o instrumento inicial del Bardo.
- Se amplían las equivalencias de nombres para disfraces y libros de oración.
- Se contrastaron las 16 listas de equipo de trasfondo y las 24 opciones de equipo de clase (A/B) con el catálogo: 37 de las 40 variantes quedan sin entradas pendientes cuando se consideran elecciones válidas; tres trasfondos siguen pendientes por «Suministros de calígrafo», que no existe en el catálogo JSON original.
- No se sustituyen suministros de calígrafo por herramientas distintas ni se inventan referencias de catálogo.
- La aplicación Svelte original permanece intacta.
- Pendiente: incorporar o documentar correctamente el registro ausente de suministros de calígrafo, conectar el equipo inicial al inventario editable y validar el flujo completo en navegador.


### Iteración 15 — 57 %
- Se incorpora una vista de ficha accesible desde cada personaje de la biblioteca HTML.
- El inventario recibe automáticamente los objetos iniciales de clase y trasfondo; los objetos repetidos se agrupan y suman sus cantidades.
- Se conservan nombre, tipo, descripción, cantidad, procedencia y estado de identificación de cada objeto.
- Se añade búsqueda del inventario y búsqueda dentro del catálogo para agregar objetos.
- Se puede aumentar o reducir la cantidad, retirar objetos y modificar las monedas de oro; los cambios se guardan en la IndexedDB independiente.
- Los objetos que aún no tienen correspondencia en el catálogo no se descartan ni se sustituyen: quedan marcados para revisión.
- La aplicación Svelte original permanece intacta.
- Pendiente: equipar y desequipar armas, armaduras y escudos, aplicar sus efectos derivados en la ficha y continuar con el resto de la hoja de personaje.
- No se ha realizado todavía una prueba funcional completa en navegador.


### Iteración 17 — 61 %
- Se integra el cálculo de ataques de las armas equipadas en la ficha HTML, tomando los perfiles y la lógica de competencia de la aplicación Svelte original.
- Se incorporan estados persistentes para armas equipadas, armadura equipada y escudo equipado.
- Se permite equipar y desequipar varias armas, una armadura y un escudo, siguiendo el modelo de inventario de la versión Svelte.
- Al retirar un objeto equipado, su estado de equipo también se limpia.
- La ficha muestra una estimación de clase de armadura usando la CA base de la armadura del catálogo, el límite de Destreza y el bonificador de escudo (+2).
- La primera armadura inicial identificada se establece como equipada, siguiendo el comportamiento de la versión Svelte.
- El estado de equipamiento se conserva en IndexedDB junto con el inventario.
- La estimación de CA se identifica expresamente como parcial: aún no aplica defensas especiales de clase, especie, dotes ni efectos mágicos.
- Las armas equipadas generan un resumen de ataque y daño basado en los perfiles de armas de la versión Svelte: característica aplicable (Fuerza, Destreza o la mayor entre ambas para armas sutiles), bonificador por competencia cuando corresponde, tipo de daño, alcance y propiedades.
- Se marca si el personaje carece de competencia con el arma y si tiene elegida su maestría. La maestría se muestra como referencia y todavía no aplica sus efectos particulares.
- Los perfiles no contemplados por la tabla de armas original se identifican como pendientes, sin inventar valores.
- La aplicación Svelte original permanece intacta. No se ha realizado una prueba funcional completa en navegador.
