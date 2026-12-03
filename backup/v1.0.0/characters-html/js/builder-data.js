export const CLASSES = ['Bárbaro','Bardo','Brujo','Clérigo','Druida','Explorador','Guerrero','Hechicero','Mago','Monje','Paladín','Pícaro'];
export const SPECIES = ['Aasimar','Dracónido','Enano','Elfo','Gnomo','Goliat','Mediano','Humano','Orco','Tiefling'];
export const SPECIES_CHOICES = {
  'Dracónido':['Azul','Blanco','Bronce','Cobre','Negro','Oro','Oropel','Plata','Rojo','Verde'],
  'Elfo':['Alto elfo','Drow','Elfo de los bosques'],
  'Gnomo':['Gnomo de las rocas','Gnomo de los bosques'],
  'Goliat':['Abrasión del fuego','Caída de las colinas','Excursión de las nubes','Frío de la escarcha','Resistencia de la piedra','Trueno de la tormenta'],
  'Tiefling':['Abisal','Ctónico','Infernal']
};
export const BACKGROUNDS = {
  'Acólito':{abilities:['Inteligencia','Sabiduría','Carisma'],feat:'Iniciado en la magia (Clérigo)',skills:['Perspicacia','Religión'],tool:'Suministros de calígrafo'},
  'Animador':{abilities:['Fuerza','Destreza','Carisma'],feat:'Músico',skills:['Acrobacias','Interpretación'],tool:'Un instrumento musical a elección'},
  'Artesano':{abilities:['Fuerza','Destreza','Inteligencia'],feat:'Fabricante',skills:['Investigación','Persuasión'],tool:'Un tipo de herramientas de artesano a elección'},
  'Campesino':{abilities:['Fuerza','Constitución','Sabiduría'],feat:'Duro',skills:['Naturaleza','Trato con animales'],tool:'Herramientas de carpintero'},
  'Charlatán':{abilities:['Destreza','Constitución','Carisma'],feat:'Habilidoso',skills:['Engaño','Juego de manos'],tool:'Útiles para falsificar'},
  'Comerciante':{abilities:['Constitución','Inteligencia','Carisma'],feat:'Afortunado',skills:['Persuasión','Trato con animales'],tool:'Herramientas de navegante'},
  'Criminal':{abilities:['Destreza','Constitución','Inteligencia'],feat:'Alerta',skills:['Juego de manos','Sigilo'],tool:'Herramientas de ladrón'},
  'Ermitaño':{abilities:['Constitución','Sabiduría','Carisma'],feat:'Sanador',skills:['Medicina','Religión'],tool:'Útiles de herborista'},
  'Erudito':{abilities:['Constitución','Inteligencia','Sabiduría'],feat:'Iniciado en la magia (Mago)',skills:['Conocimiento arcano','Historia'],tool:'Suministros de calígrafo'},
  'Escriba':{abilities:['Destreza','Inteligencia','Sabiduría'],feat:'Habilidoso',skills:['Investigación','Percepción'],tool:'Suministros de calígrafo'},
  'Guardia':{abilities:['Fuerza','Inteligencia','Sabiduría'],feat:'Alerta',skills:['Atletismo','Percepción'],tool:'Un tipo de juego a elección'},
  'Guía':{abilities:['Destreza','Constitución','Sabiduría'],feat:'Iniciado en la magia (Druida)',skills:['Sigilo','Supervivencia'],tool:'Herramientas de cartógrafo'},
  'Marinero':{abilities:['Fuerza','Destreza','Sabiduría'],feat:'Matón de taberna',skills:['Acrobacias','Percepción'],tool:'Herramientas de navegante'},
  'Noble':{abilities:['Fuerza','Inteligencia','Carisma'],feat:'Habilidoso',skills:['Historia','Persuasión'],tool:'Un tipo de juego a elección'},
  'Soldado':{abilities:['Fuerza','Destreza','Constitución'],feat:'Atacante salvaje',skills:['Atletismo','Intimidación'],tool:'Un tipo de juego a elección'},
  'Vagabundo':{abilities:['Destreza','Sabiduría','Carisma'],feat:'Afortunado',skills:['Perspicacia','Sigilo'],tool:'Herramientas de ladrón'}
};
export const ABILITIES = ['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'];
export const STANDARD = [15,14,13,12,10,8];
export const PRIORITY = {
  'Bárbaro':['Fuerza','Constitución','Destreza','Sabiduría','Carisma','Inteligencia'],
  'Bardo':['Carisma','Destreza','Constitución','Sabiduría','Inteligencia','Fuerza'],
  'Brujo':['Carisma','Constitución','Sabiduría','Destreza','Inteligencia','Fuerza'],
  'Clérigo':['Sabiduría','Constitución','Fuerza','Carisma','Destreza','Inteligencia'],
  'Druida':['Sabiduría','Constitución','Destreza','Inteligencia','Carisma','Fuerza'],
  'Explorador':['Destreza','Sabiduría','Constitución','Fuerza','Inteligencia','Carisma'],
  'Guerrero':['Fuerza','Constitución','Destreza','Sabiduría','Carisma','Inteligencia'],
  'Hechicero':['Carisma','Constitución','Destreza','Sabiduría','Inteligencia','Fuerza'],
  'Mago':['Inteligencia','Sabiduría','Constitución','Destreza','Carisma','Fuerza'],
  'Monje':['Destreza','Sabiduría','Constitución','Fuerza','Inteligencia','Carisma'],
  'Paladín':['Fuerza','Carisma','Constitución','Sabiduría','Destreza','Inteligencia'],
  'Pícaro':['Destreza','Inteligencia','Carisma','Constitución','Sabiduría','Fuerza']
};
export const POINT_COST = {8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
export const CLASS_SKILLS = {
 'Bárbaro':{count:2,options:['Atletismo','Intimidación','Naturaleza','Percepción','Supervivencia','Trato con animales']},
 'Bardo':{count:3,options:ABILITIES.length?['Acrobacias','Atletismo','Conocimiento arcano','Engaño','Historia','Interpretación','Intimidación','Investigación','Juego de manos','Medicina','Naturaleza','Perspicacia','Persuasión','Percepción','Religión','Sigilo','Supervivencia','Trato con animales']:[]},
 'Brujo':{count:2,options:['Conocimiento arcano','Engaño','Historia','Intimidación','Investigación','Naturaleza','Religión']},
 'Clérigo':{count:2,options:['Historia','Medicina','Perspicacia','Persuasión','Religión']},
 'Druida':{count:2,options:['Conocimiento arcano','Medicina','Naturaleza','Percepción','Perspicacia','Religión','Supervivencia','Trato con animales']},
 'Explorador':{count:3,options:['Atletismo','Investigación','Naturaleza','Percepción','Perspicacia','Sigilo','Supervivencia','Trato con animales']},
 'Guerrero':{count:2,options:['Acrobacias','Atletismo','Historia','Intimidación','Percepción','Perspicacia','Persuasión','Supervivencia','Trato con animales']},
 'Hechicero':{count:2,options:['Conocimiento arcano','Engaño','Intimidación','Persuasión','Perspicacia','Religión']},
 'Mago':{count:2,options:['Conocimiento arcano','Historia','Investigación','Medicina','Naturaleza','Perspicacia','Religión']},
 'Monje':{count:2,options:['Acrobacias','Atletismo','Historia','Perspicacia','Religión','Sigilo']},
 'Paladín':{count:2,options:['Atletismo','Intimidación','Medicina','Perspicacia','Persuasión','Religión']},
 'Pícaro':{count:4,options:['Acrobacias','Atletismo','Engaño','Intimidación','Investigación','Juego de manos','Percepción','Perspicacia','Persuasión','Sigilo']}
};
export const STANDARD_SKILLS = ['Acrobacias','Atletismo','Conocimiento arcano','Engaño','Historia','Interpretación','Intimidación','Investigación','Juego de manos','Medicina','Naturaleza','Perspicacia','Persuasión','Percepción','Religión','Sigilo','Supervivencia','Trato con animales'];


export const SPECIES_RULES = {
  'Aasimar': {sizes:['Mediano','Pequeño'], magicAbility:false, traits:'Resistencia al daño necrótico y radiante; visión en la oscuridad; curación mediante el contacto; truco Luz. Desde nivel 3, transformación celestial: alas espectrales, irradiación luminosa o mortaja necrótica.'},
  'Dracónido': {sizes:['Mediano'], magicAbility:false, traits:'El linaje determina resistencia elemental y arma de aliento. Al atacar puedes sustituir un ataque por un cono de 4,5 m o línea de 9 m × 1,5 m; salvación CD 8 + Constitución + competencia. Usos por descanso largo iguales al bonificador por competencia. Daño: 1d10; aumenta a 2d10 en nivel 5, 3d10 en nivel 11 y 4d10 en nivel 17. Desde nivel 5 puede volar temporalmente.'},
  'Enano': {sizes:['Mediano'], magicAbility:false, traits:'Visión en la oscuridad 36 m; resistencia al daño de veneno y ventaja contra el estado Envenenado; puntos de golpe máximos +1 por nivel; percepción de vibraciones en contacto con piedra.'},
  'Elfo': {sizes:['Mediano'], magicAbility:true, traits:'Visión en la oscuridad; ventaja para resistir o terminar el estado Hechizado; competencia en Percepción, Perspicacia o Supervivencia; no necesita dormir y completa un descanso largo meditando durante 4 horas. El linaje concede magia adicional.'},
  'Gnomo': {sizes:['Pequeño'], magicAbility:true, traits:'Visión en la oscuridad; ventaja en salvaciones de Inteligencia, Sabiduría y Carisma. El linaje determina trucos y aptitudes mágicas.'},
  'Goliat': {sizes:['Mediano'], magicAbility:false, traits:'Ventaja para terminar el estado Agarrado; capacidad de carga como una categoría de tamaño mayor; desde nivel 5 puede crecer temporalmente a tamaño Grande. El linaje concede un poder gigante, con usos iguales al bonificador por competencia por descanso largo.'},
  'Mediano': {sizes:['Pequeño'], magicAbility:false, traits:'Puede atravesar el espacio de criaturas de mayor tamaño; repite los resultados de 1 en pruebas con d20; puede esconderse tras criaturas mayores; ventaja para evitar o terminar el estado Asustado.'},
  'Humano': {sizes:['Mediano','Pequeño'], magicAbility:false, traits:'Obtiene una competencia en habilidad a elección, una dote de origen adicional distinta de la dote del trasfondo y recupera Inspiración heroica al terminar un descanso largo.'},
  'Orco': {sizes:['Mediano'], magicAbility:false, traits:'Visión en la oscuridad 36 m; resistencia que permite quedar con 1 PG en vez de caer a 0, una vez por descanso largo; como acción adicional puede moverse hasta su velocidad y obtener PG temporales.'},
  'Tiefling': {sizes:['Mediano','Pequeño'], magicAbility:true, traits:'Visión en la oscuridad; legado infernal que determina resistencia y magia innata. Conoce Taumaturgia y obtiene conjuros adicionales en los niveles indicados por su legado.'}
};
export const SPECIES_SIZES = ['Pequeño','Mediano'];
export const MAGIC_ABILITIES = ['Inteligencia','Sabiduría','Carisma'];


export const ORIGIN_FEATS = ['Alerta','Afortunado','Atacante salvaje','Duro','Fabricante','Habilidoso','Iniciado en la magia (Clérigo)','Iniciado en la magia (Druida)','Iniciado en la magia (Mago)','Matón de taberna','Músico','Sanador'];
export const FEAT_SKILLS = STANDARD_SKILLS;
export const FEAT_ARTISAN_TOOLS = ['Herramientas de albañil','Herramientas de alfarero','Herramientas de carpintero','Herramientas de cartógrafo','Herramientas de curtidor','Herramientas de ebanista','Herramientas de herrero','Herramientas de joyero','Herramientas de manitas','Herramientas de soplador de vidrio','Herramientas de tejedor','Herramientas de zapatero','Suministros de alquimista','Suministros de cervecero','Suministros de calígrafo','Suministros de pintor','Útiles de cocinero'];
export const FEAT_INSTRUMENTS = ['Chirimía','Cuerno','Dulcémele','Flauta','Flauta de pan','Gaita','Laúd','Lira','Tambor','Viola'];
export const FEAT_GEAR_CHOICES = [...new Set([...FEAT_ARTISAN_TOOLS,...FEAT_INSTRUMENTS,'Ajedrez dragón','Apuesta de los tres dragones','Dados','Naipes','Herramientas de ladrón','Herramientas de navegante','Útiles de envenenador','Útiles de herborista','Útiles para disfrazarse','Útiles para falsificar'])];
export const CLASS_SPECIALS = {
 'Brujo':{label:'Invocación sobrenatural',options:['Armadura de sombras','Mente sobrenatural','Pacto de la cadena','Pacto del filo','Pacto del grimorio']},
 'Clérigo':{label:'Orden divina',options:['Protector','Taumaturgo']},
 'Druida':{label:'Orden primigenia',options:['Guardián','Naturalista']},
 'Guerrero':{label:'Estilo de combate',options:['Combate con armas a dos manos','Combate con armas arrojadizas','Diestro con dos armas','Combate sin armas','Defensa','Duelo','Intercepción','Lucha a ciegas','Protección','Tiro con arco']}
};
export const CLASS_EQUIPMENT = {
 'Bárbaro':['Hacha a dos manos, 4 hachas de mano, paquete de explorador y 15 po.','75 po.'],
 'Bardo':['Armadura de cuero, 2 dagas, un instrumento musical, paquete de artista y 19 po.','90 po.'],
 'Brujo':['Armadura de cuero, hoz, 2 dagas, canalizador arcano (orbe), libro de conocimiento oculto, paquete de erudito y 15 po.','100 po.'],
 'Clérigo':['Camisa de malla, escudo, maza, paquete de sacerdote, símbolo sagrado y 7 po.','110 po.'],
 'Druida':['Armadura de cuero, escudo, hoz, canalizador druídico (bastón), paquete de explorador, útiles de herborista y 9 po.','50 po.'],
 'Explorador':['Armadura de cuero tachonado, cimitarra, espada corta, arco largo, 20 flechas, aljaba, canalizador druídico (rama de muérdago), paquete de explorador y 7 po.','150 po.'],
 'Guerrero':['Cota de malla, espadón, mangual, 8 jabalinas, paquete de explorador de mazmorras y 4 po.','Armadura de cuero tachonado, cimitarra, espada corta, arco largo, 20 flechas, aljaba, paquete de explorador de mazmorras y 11 po.'],
 'Hechicero':['Lanza, 2 dagas, canalizador arcano (cristal), paquete de explorador de mazmorras y 28 po.','50 po.'],
 'Mago':['2 dagas, canalizador arcano (bastón), libro de conjuros, paquete de erudito, túnica y 5 po.','55 po.'],
 'Monje':['Lanza, 5 dagas, herramientas de artesano o instrumento musical elegido, paquete de explorador y 11 po.','50 po.'],
 'Paladín':['Cota de malla, escudo, espada larga, 6 jabalinas, símbolo sagrado, paquete de sacerdote y 9 po.','150 po.'],
 'Pícaro':['Armadura de cuero, 2 dagas, espada corta, arco corto, 20 flechas, aljaba, herramientas de ladrón, paquete de ladrón y 8 po.','100 po.']
};
export const WEAPON_MASTERY_OPTIONS = ['Alabarda','Arco corto','Arco largo','Ballesta de mano','Ballesta pesada','Ballesta ligera','Bastón','Cerbatana','Cimitarra','Daga','Dardo','Espada corta','Espada larga','Espadón','Estoque','Garrote','Garrote grande','Guja','Honda','Hacha a dos manos','Hacha de mano','Hacha de guerra','Hoz','Jabalina','Lanza','Lanza de caballería','Látigo','Lucero del alba','Mangual','Martillo de guerra','Martillo ligero','Maza','Maza a dos manos','Mosquete','Pica','Pico de guerra','Pistola','Tridente'];


export const CLASS_TOOL_RULES = {
  'Bárbaro':{fixed:[],count:0,options:[]},
  'Bardo':{fixed:[],count:3,options:FEAT_INSTRUMENTS},
  'Brujo':{fixed:[],count:0,options:[]},
  'Clérigo':{fixed:[],count:0,options:[]},
  'Druida':{fixed:['Útiles de herborista'],count:0,options:[]},
  'Explorador':{fixed:[],count:0,options:[]},
  'Guerrero':{fixed:[],count:0,options:[]},
  'Hechicero':{fixed:[],count:0,options:[]},
  'Mago':{fixed:[],count:0,options:[]},
  'Monje':{fixed:[],count:1,options:[...FEAT_ARTISAN_TOOLS,...FEAT_INSTRUMENTS]},
  'Paladín':{fixed:[],count:0,options:[]},
  'Pícaro':{fixed:['Herramientas de ladrón'],count:0,options:[]}
};
export const CLASS_ARMOR_PROFICIENCIES = {
  'Bárbaro':'Armaduras ligeras y medias; escudos',
  'Bardo':'Armaduras ligeras',
  'Brujo':'Armaduras ligeras',
  'Clérigo':'Armaduras ligeras y medias; escudos',
  'Druida':'Armaduras ligeras y escudos',
  'Explorador':'Armaduras ligeras y medias; escudos',
  'Guerrero':'Todas las armaduras y escudos',
  'Hechicero':'Ninguna',
  'Mago':'Ninguna',
  'Monje':'Ninguna',
  'Paladín':'Todas las armaduras y escudos',
  'Pícaro':'Armaduras ligeras'
};
export const CLASS_WEAPON_PROFICIENCIES = {
  'Bárbaro':'Armas sencillas y marciales',
  'Bardo':'Armas sencillas',
  'Brujo':'Armas sencillas',
  'Clérigo':'Armas sencillas',
  'Druida':'Armas sencillas',
  'Explorador':'Armas sencillas y marciales',
  'Guerrero':'Armas sencillas y marciales',
  'Hechicero':'Armas sencillas',
  'Mago':'Armas sencillas',
  'Monje':'Armas sencillas y armas marciales cuerpo a cuerpo ligeras',
  'Paladín':'Armas sencillas y marciales',
  'Pícaro':'Armas sencillas; armas marciales con propiedad ligera o sutil'
};
export const CLASS_SAVING_THROW_PROFICIENCIES = {
  'Bárbaro':['Fuerza','Constitución'],
  'Bardo':['Destreza','Carisma'],
  'Brujo':['Sabiduría','Carisma'],
  'Clérigo':['Sabiduría','Carisma'],
  'Druida':['Inteligencia','Sabiduría'],
  'Explorador':['Fuerza','Destreza'],
  'Guerrero':['Fuerza','Constitución'],
  'Hechicero':['Constitución','Carisma'],
  'Mago':['Inteligencia','Sabiduría'],
  'Monje':['Fuerza','Destreza'],
  'Paladín':['Sabiduría','Carisma'],
  'Pícaro':['Destreza','Inteligencia']
};

export const CLASS_SPELL_LISTS = {"Bardo":{"cantrips":["Amistad","Burla dañina","Guardia de cuchillas","Ilusión menor","Impacto certero","Luces danzantes","Luz","Mano de mago","Mensaje","Prestidigitación","Reparar","Tronar","Voluta estelar"],"level1":["Caída de pluma","Curar heridas","Detectar magia","Disfrazarse","Dormir","Encantar animal","Entender idiomas","Fuego feérico","Hablar con los animales","Hechizar persona","Heroísmo","Identificar","Imagen silenciosa","Ola atronadora","Orden imperiosa","Palabra de curación","Perdición","Risa horrible de Tasha","Rociada de color","Sirviente invisible","Susurros discordantes","Texto ilusorio","Zancada prodigiosa"]},"Brujo":{"cantrips":["Amistad","Descarga sobrenatural","Fragmento mental","Guardia de cuchillas","Ilusión menor","Impacto certero","Mano de mago","Prestidigitación","Rociada venenosa","Tañido por los muertos","Toque helado","Tronar"],"level1":["Armadura de Agathys","Brazos de Hadar","Detectar magia","Entender idiomas","Hablar con los animales","Hechizar persona","Maleficio","Perdición","Protección contra el bien y el mal","Rayo de hechicería","Reprensión infernal","Retirada expeditiva","Risa horrible de Tasha","Sirviente invisible","Texto ilusorio"]},"Clérigo":{"cantrips":["Guía","Llama sagrada","Luz","Palabra de resplandor","Piedad con los moribundos","Reparar","Resistencia","Tañido por los muertos","Taumaturgia"],"level1":["Bendición","Crear o destruir agua","Curar heridas","Detectar el bien y el mal","Detectar magia","Detectar venenos y enfermedades","Escudo de fe","Infligir heridas","Orden imperiosa","Palabra de curación","Perdición","Protección contra el bien y el mal","Purificar comida y bebida","Saeta guía","Santuario"]},"Druida":{"cantrips":["Crear llama","Elementalismo","Guía","Látigo de espinas","Mensaje","Piedad con los moribundos","Reparar","Resistencia","Rociada venenosa","Saber druídico","Shillelagh","Tronar","Voluta estelar"],"level1":["Buenas bayas","Crear o destruir agua","Cuchillo de hielo","Curar heridas","Detectar magia","Detectar venenos y enfermedades","Encantar animal","Enmarañar","Fuego feérico","Hechizar persona","Nube de oscurecimiento","Ola atronadora","Palabra de curación","Protección contra el bien y el mal","Purificar comida y bebida","Salto","Zancada prodigiosa"]},"Explorador":{"cantrips":[],"level1":["Alarma","Buenas bayas","Curar heridas","Detectar magia","Detectar venenos y enfermedades","Encantar animal","Enmarañar","Golpe apresador","Hablar con los animales","Nube de oscurecimiento","Salto","Tormenta de espinas","Zancada prodigiosa"]},"Hechicero":{"cantrips":["Agarre electrizante","Amistad","Descarga de fuego","Elementalismo","Estallido mágico","Fragmento mental","Guardia de cuchillas","Ilusión menor","Impacto certero","Luces danzantes","Luz","Mano de mago","Mensaje","Prestidigitación","Rayo de escarcha","Reparar","Rociada venenosa","Salpicadura ácida","Toque helado","Tronar"],"level1":["Armadura de mago","Caída de pluma","Cuchillo de hielo","Detectar magia","Disfrazarse","Dormir","Entender idiomas","Escudo","Falsa vida","Grasa","Hechizar persona","Imagen silenciosa","Manos ardientes","Nube de oscurecimiento","Ola atronadora","Orbe cromático","Proyectil mágico","Rayo de hechicería","Rayo nauseabundo","Retirada expeditiva","Rociada de color","Salto"]},"Mago":{"cantrips":["Agarre electrizante","Amistad","Descarga de fuego","Elementalismo","Fragmento mental","Guardia de cuchillas","Ilusión menor","Impacto certero","Luces danzantes","Luz","Mano de mago","Mensaje","Prestidigitación","Rayo de escarcha","Reparar","Rociada venenosa","Salpicadura ácida","Tañido por los muertos","Toque helado","Tronar"],"level1":["Alarma","Armadura de mago","Caída de pluma","Cuchillo de hielo","Detectar magia","Disco flotante de Tenser","Disfrazarse","Dormir","Encontrar familiar","Entender idiomas","Escudo","Falsa vida","Grasa","Hechizar persona","Identificar","Imagen silenciosa","Manos ardientes","Nube de oscurecimiento","Ola atronadora","Orbe cromático","Protección contra el bien y el mal","Proyectil mágico","Rayo de hechicería","Rayo nauseabundo","Retirada expeditiva","Risa horrible de Tasha","Rociada de color","Salto","Sirviente invisible","Texto ilusorio","Zancada prodigiosa"]},"Paladín":{"cantrips":[],"level1":["Bendición","Castigo abrasador","Castigo atronador","Castigo divino","Castigo furioso","Curar heridas","Detectar el bien y el mal","Detectar magia","Detectar venenos y enfermedades","Duelo forzado","Escudo de fe","Favor divino","Heroísmo","Orden imperiosa","Protección contra el bien y el mal","Purificar comida y bebida"]}};
export const SUGGESTED_CLASS_SPELLS = {
    'Bardo':{cantrips:['Burla dañina','Mano de mago'],spells:['Curar heridas','Fuego feérico','Palabra de curación','Susurros discordantes']},
    'Brujo':{cantrips:['Descarga sobrenatural','Fragmento mental'],spells:['Armadura de Agathys','Maleficio']},
    'Clérigo':{cantrips:['Guía','Llama sagrada','Taumaturgia'],extraCantrip:'Resistencia',spells:['Bendición','Curar heridas','Saeta guía','Escudo de fe']},
    'Druida':{cantrips:['Guía','Látigo de espinas'],extraCantrip:'Saber druídico',spells:['Buenas bayas','Curar heridas','Enmarañar','Fuego feérico']},
    'Explorador':{cantrips:[],spells:['Curar heridas','Enmarañar']},
    'Hechicero':{cantrips:['Descarga de fuego','Guardia de cuchillas','Mano de mago','Rayo de escarcha'],spells:['Escudo','Proyectil mágico']},
    'Mago':{cantrips:['Descarga de fuego','Ilusión menor','Mano de mago'],spellbook:['Alarma','Armadura de mago','Detectar magia','Escudo','Encontrar familiar','Proyectil mágico'],spells:['Armadura de mago','Escudo','Encontrar familiar','Proyectil mágico']},
    'Paladín':{cantrips:[],spells:['Bendición','Escudo de fe']}
  };
export const WARLOCK_TOME_RITUALS = ['Alarma','Detectar magia','Detectar venenos y enfermedades','Disco flotante de Tenser','Encontrar familiar','Entender idiomas','Hablar con los animales','Identificar','Purificar comida y bebida','Sirviente invisible','Texto ilusorio'];

export const CLASS_SPELL_COUNTS = {
  'Bardo':{cantrips:2,spells:4},
  'Brujo':{cantrips:2,spells:2},
  'Clérigo':{cantrips:3,spells:4},
  'Druida':{cantrips:2,spells:4},
  'Explorador':{cantrips:0,spells:2},
  'Hechicero':{cantrips:4,spells:2},
  'Mago':{cantrips:3,spells:4,spellbook:6},
  'Paladín':{cantrips:0,spells:2}
};

export const BUILDER_LANGUAGES = ['Abisal','Celestial','Dracónico','Druídico','Elfo','Enano','Gigante','Gnomo','Goblin','Habla de las profundidades','Infernal','Infracomún','Jerga de ladrones','Lenguaje de signos común','Mediano','Orco','Primordial','Silvano'];

export const STANDARD_LANGUAGES = ['Dracónico','Elfo','Enano','Gigante','Gnomo','Goblin','Lenguaje de signos común','Mediano','Orco'];
export const BACKGROUND_EQUIPMENT = {
 'Acólito':'Suministros de calígrafo, libro de oraciones, 10 hojas de pergamino, símbolo sagrado, túnica y 8 po.',
 'Animador':'Un instrumento musical, 2 disfraces, espejo, perfume, ropas de viaje y 11 po.',
 'Artesano':'Herramientas de artesano elegidas, 2 bolsas, ropas de viaje y 32 po.',
 'Campesino':'Hoz, herramientas de carpintero, útiles de sanador, olla de hierro, pala, ropas de viaje y 30 po.',
 'Charlatán':'Útiles para falsificar, disfraz, ropas de calidad y 15 po.',
 'Comerciante':'Herramientas de navegante, 2 bolsas, ropas de viaje y 22 po.',
 'Criminal':'2 dagas, herramientas de ladrón, 2 bolsas, palanqueta, ropas de viaje y 16 po.',
 'Ermitaño':'Bastón, útiles de herborista, 3 frascos de aceite, lámpara, libro de filosofía, petate, ropas de viaje y 16 po.',
 'Erudito':'Bastón, suministros de calígrafo, libro de historia, 8 hojas de pergamino, túnica y 8 po.',
 'Escriba':'Suministros de calígrafo, 3 frascos de aceite, lámpara, 12 hojas de pergamino, ropas de calidad y 23 po.',
 'Guardia':'Lanza, ballesta ligera, 20 virotes, un juego elegido, aljaba, esposas, linterna sorda, ropas de viaje y 12 po.',
 'Guía':'Arco corto, 20 flechas, herramientas de cartógrafo, aljaba, petate, tienda, ropas de viaje y 3 po.',
 'Marinero':'Daga, herramientas de navegante, cuerda, ropas de viaje y 20 po.',
 'Noble':'Un juego elegido, perfume, ropas de calidad y 29 po.',
 'Soldado':'Lanza, arco corto, 20 flechas, aljaba, un juego elegido, útiles de sanador, ropas de viaje y 14 po.',
 'Vagabundo':'2 dagas, herramientas de ladrón, un juego a elección, 2 bolsas, petate, ropas de viaje y 16 po.'
};
