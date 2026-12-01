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
  'Aasimar': {size:true, magicAbility:false, traits:'Resistencia al daño necrótico y radiante; visión en la oscuridad; curación mediante el contacto; truco Luz. Desde nivel 3, transformación celestial: alas espectrales, irradiación luminosa o mortaja necrótica.'},
  'Dracónido': {size:false, magicAbility:false, traits:'El linaje determina resistencia elemental y arma de aliento. Al atacar puedes sustituir un ataque por un cono de 4,5 m o línea de 9 m × 1,5 m; salvación CD 8 + Constitución + competencia. Usos por descanso largo iguales al bonificador por competencia. Daño: 1d10; aumenta a 2d10 en nivel 5, 3d10 en nivel 11 y 4d10 en nivel 17. Desde nivel 5 puede volar temporalmente.'},
  'Enano': {size:false, magicAbility:false, traits:'Visión en la oscuridad 36 m; resistencia al daño de veneno y ventaja contra el estado Envenenado; puntos de golpe máximos +1 por nivel; percepción de vibraciones en contacto con piedra.'},
  'Elfo': {size:false, magicAbility:true, traits:'Visión en la oscuridad; ventaja para resistir o terminar el estado Hechizado; competencia en Percepción, Perspicacia o Supervivencia; no necesita dormir y completa un descanso largo meditando durante 4 horas. El linaje concede magia adicional.'},
  'Gnomo': {size:false, magicAbility:true, traits:'Visión en la oscuridad; ventaja en salvaciones de Inteligencia, Sabiduría y Carisma. El linaje determina trucos y aptitudes mágicas.'},
  'Goliat': {size:false, magicAbility:false, traits:'Ventaja para terminar el estado Agarrado; capacidad de carga como una categoría de tamaño mayor; desde nivel 5 puede crecer temporalmente a tamaño Grande. El linaje concede un poder gigante, con usos iguales al bonificador por competencia por descanso largo.'},
  'Mediano': {size:false, magicAbility:false, traits:'Puede atravesar el espacio de criaturas de mayor tamaño; repite los resultados de 1 en pruebas con d20; puede esconderse tras criaturas mayores; ventaja para evitar o terminar el estado Asustado.'},
  'Humano': {size:true, magicAbility:false, traits:'Obtiene una competencia en habilidad a elección, una dote de origen adicional distinta de la dote del trasfondo y recupera Inspiración heroica al terminar un descanso largo.'},
  'Orco': {size:false, magicAbility:false, traits:'Visión en la oscuridad 36 m; resistencia que permite quedar con 1 PG en vez de caer a 0, una vez por descanso largo; como acción adicional puede moverse hasta su velocidad y obtener PG temporales.'},
  'Tiefling': {size:true, magicAbility:true, traits:'Visión en la oscuridad; legado infernal que determina resistencia y magia innata. Conoce Taumaturgia y obtiene conjuros adicionales en los niveles indicados por su legado.'}
};
export const SPECIES_SIZES = ['Pequeño','Mediano'];
export const MAGIC_ABILITIES = ['Inteligencia','Sabiduría','Carisma'];
