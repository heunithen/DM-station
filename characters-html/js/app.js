import { CharacterStorageHTML } from './storage.js';
import { CLASSES, SPECIES, SPECIES_CHOICES, BACKGROUNDS, ABILITIES, STANDARD, PRIORITY, POINT_COST, CLASS_SKILLS, STANDARD_SKILLS, SPECIES_RULES, SPECIES_SIZES, MAGIC_ABILITIES } from './builder-data.js';
import { getBackgroundCharacteristics } from './background-characteristics.js';

const views = ['library','builder','progress'];
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');
const builderContent = document.querySelector('#builder-content');
const freshBuilder = () => ({
  name:'', player:'', portrait:'', age:'', height:'', appearance:'', personality:'', ideals:'', bonds:'', flaws:'', species:'Humano', speciesChoice:'', speciesSize:'Mediano', speciesMagicAbility:'Inteligencia', speciesSkill:'', speciesExtraFeat:'Habilidoso',
  className:'Guerrero', background:'Soldado', backgroundToolChoice:'', abilityMethod:'standard',
  abilities:{Fuerza:15,Destreza:14,Constitución:13,Inteligencia:12,Sabiduría:10,Carisma:8},
  increaseMode:'two', increaseA:'Fuerza', increaseB:'Destreza', increaseC:'Constitución',
  classSkills:[], level:1, alignment:'Neutral', concept:''
});
let builder = freshBuilder();
let rolled = {};
const DRAFT_KEY='dm-station-html-builder-draft-v1';
try { const saved=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null'); if(saved&&saved.version===1&&saved.data&&typeof saved.data==='object') builder={...builder,...saved.data}; } catch {}
let draftSaveTimer;
function saveBuilderDraft(){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify({version:1,data:builder,rolled}));}catch{}},250);}
function esc(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function readCharacters() { return CharacterStorageHTML.list(); }
async function renderLibrary() {
  list.replaceChildren();
  try {
    const characters = await readCharacters();
    if (!characters.length) {
      const empty=document.createElement('div');empty.className='empty-state';empty.textContent='Todavía no hay personajes de prueba. Crea uno para comprobar el guardado local.';list.append(empty);return;
    }
    for (const character of characters) {
      const card=document.createElement('article');card.className='character-card';
      const title=document.createElement('h3');title.textContent=character.name;
      if(character.portrait){const portrait=document.createElement('img');portrait.className='library-portrait';portrait.src=character.portrait;portrait.alt='Retrato de '+character.name;card.append(portrait);}
      const details=document.createElement('p');details.textContent=[character.species||'Especie pendiente',character.characterClass||'Clase pendiente','Nivel '+character.level].join(' · ');
      const concept=document.createElement('p');concept.textContent=character.concept||'Sin concepto registrado.';
      const actions=document.createElement('div');actions.className='card-actions';
      const remove=document.createElement('button');remove.type='button';remove.className='delete-button';remove.textContent='Eliminar personaje';
      remove.addEventListener('click',async()=>{if(!confirm('¿Eliminar este personaje experimental?'))return;await CharacterStorageHTML.remove(character.id);await renderLibrary();});
      actions.append(remove);card.append(title,details,concept,actions);list.append(card);
    }
  } catch(error) { const box=document.createElement('div');box.className='empty-state';box.textContent='Error al abrir la biblioteca: '+error.message;list.replaceChildren(box); }
}
function showView(name) {
  for(const view of views) document.querySelector('#'+view).classList.toggle('active',view===name);
  document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===name));
  if(name==='builder') renderBuilder();
}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.go)));

function options(values,selected) { return values.map(v=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join(''); }
function selectField(label,name,values,selected,empty='') {
  return '<label>'+label+'<select name="'+name+'">'+(empty?'<option value="">'+empty+'</option>':'')+options(values,selected)+'</select></label>';
}
function pointCost() { return Object.values(builder.abilities).reduce((sum,v)=>sum+(POINT_COST[v]??99),0); }
function renderAbilities() {
  const allowed=BACKGROUNDS[builder.background].abilities;
  let scores='';
  for(const ability of ABILITIES) {
    let control='';
    if(builder.abilityMethod==='standard') {
      control='<select data-ability="'+ability+'">'+options(STANDARD,builder.abilities[ability])+'</select>';
    } else if(builder.abilityMethod==='pointBuy') {
      control='<div class="score-stepper"><button type="button" data-adjust="'+ability+'" data-delta="-1">−</button><strong>'+builder.abilities[ability]+'</strong><button type="button" data-adjust="'+ability+'" data-delta="1">+</button></div>';
    } else {
      control='<div class="score-stepper"><strong>'+ (builder.abilities[ability]||'—') +'</strong><button type="button" data-roll="'+ability+'">Tirar 4d6</button></div>';
    }
    scores+='<div class="ability-row"><span>'+ability+'</span>'+control+'</div>';
  }
  const increases='<div class="choice-grid">'+selectField('Modo de aumentos','increaseMode',['two','three'],builder.increaseMode).replace('>two</option>','>Dos características: +2 y +1</option>').replace('>three</option>','>Tres características: +1 cada una</option>')+
    selectField('Primer aumento','increaseA',allowed,builder.increaseA)+
    (builder.increaseMode==='two'?selectField('Segundo aumento (+1)','increaseB',allowed,builder.increaseB):selectField('Segundo aumento','increaseB',allowed,builder.increaseB))+
    (builder.increaseMode==='three'?selectField('Tercer aumento','increaseC',allowed,builder.increaseC):'')+'</div>';
  return '<section class="builder-section"><h3>Características</h3><p class="muted">Elige un método de generación. Los aumentos del trasfondo se aplican después y no pueden superar 20.</p>'+
    selectField('Método','abilityMethod',['standard','pointBuy','roll'],builder.abilityMethod).replace('>standard</option>','>Arreglo estándar</option>').replace('>pointBuy</option>','>Compra de puntos</option>').replace('>roll</option>','>Tirar dados</option>')+
    '<div class="ability-grid">'+scores+'</div>'+
    (builder.abilityMethod==='pointBuy'?'<p class="validation '+(pointCost()>27?'error':'')+'">Coste: '+pointCost()+' / 27 puntos. Valores permitidos: 8 a 15.</p>':'')+
    (builder.abilityMethod==='roll'?'<p class="muted">Tira 4d6 y descarta el dado más bajo para cada característica. Puedes repetir una tirada antes de guardar.</p>':'')+
    '<h4>Aumentos de característica del trasfondo</h4>'+increases+'</section>';
}
function renderBuilder() {
  const bg=BACKGROUNDS[builder.background], speciesOptions=SPECIES_CHOICES[builder.species]||[], cls=CLASS_SKILLS[builder.className];
  const speciesSkillOptions=builder.species==='Elfo'?['Percepción','Perspicacia','Supervivencia']:builder.species==='Humano'?STANDARD_SKILLS:[];
  const lineage=speciesOptions.length?selectField('Linaje / legado','speciesChoice',speciesOptions,builder.speciesChoice,'Selecciona una opción'):'';
  const speciesRule=SPECIES_RULES[builder.species]||{};
  const speciesSize=speciesRule.size?selectField('Tamaño','speciesSize',SPECIES_SIZES,builder.speciesSize):'';
  const speciesMagic=speciesRule.magicAbility?selectField('Aptitud mágica del linaje','speciesMagicAbility',MAGIC_ABILITIES,builder.speciesMagicAbility):'';
  const skillBoxes=cls.options.map(skill=>'<label class="check-option"><input type="checkbox" name="classSkills" value="'+esc(skill)+'" '+(builder.classSkills.includes(skill)?'checked':'')+' '+(bg.skills.includes(skill)||skill===builder.speciesSkill?'disabled':'')+'> '+esc(skill)+(bg.skills.includes(skill)?' · ya obtenida por trasfondo':'')+'</label>').join('');
  const backgroundToolOptions=builder.background==='Animador'?['Chirimía','Cuerno','Dulcémele','Flauta','Flauta de pan','Gaita','Laúd','Lira','Tambor','Viola']:
    builder.background==='Artesano'?['Herramientas de albañil','Herramientas de alfarero','Herramientas de carpintero','Herramientas de cartógrafo','Herramientas de curtidor','Herramientas de ebanista','Herramientas de herrero','Herramientas de joyero','Herramientas de manitas','Herramientas de soplador de vidrio','Herramientas de tejedor','Herramientas de zapatero']:
    ['Guardia','Noble','Soldado'].includes(builder.background)?['Ajedrez dragón','Apuesta de los tres dragones','Dados','Naipes']:[];
  builderContent.innerHTML=
    '<div class="builder-progress"><span>01 · Identidad</span><span>02 · Clase</span><span>03 · Especie</span><span>04 · Trasfondo</span><span>05 · Características</span></div>'+
    '<section class="builder-section"><h3>Identidad y apariencia</h3><div class="portrait-editor">'+(builder.portrait?'<img class="builder-portrait" src="'+builder.portrait+'" alt="Retrato del personaje">':'<div class="portrait-placeholder">Sin retrato</div>')+'<label>Subir retrato<input name="portraitFile" type="file" accept="image/*"></label><button type="button" class="secondary" data-clear-portrait '+(!builder.portrait?'disabled':'')+'>Quitar retrato</button><small class="muted">Imagen de hasta 8 MB. Se guarda únicamente en esta versión HTML.</small></div><div class="field-grid"><label>Nombre<input name="name" maxlength="60" required value="'+esc(builder.name)+'" placeholder="Nombre del personaje"></label><label>Jugador<input name="player" maxlength="60" value="'+esc(builder.player)+'"></label><label>Edad<input name="age" maxlength="40" value="'+esc(builder.age)+'" placeholder="Edad"></label><label>Altura<input name="height" maxlength="40" value="'+esc(builder.height)+'" placeholder="Altura"></label><label>Nivel<input name="level" type="number" min="1" max="1" value="1" disabled></label>'+selectField('Alineamiento','alignment',['Legal bueno','Neutral bueno','Caótico bueno','Legal neutral','Neutral','Caótico neutral','Legal malvado','Neutral malvado','Caótico malvado'],builder.alignment)+'</div><label>Concepto<textarea name="concept" rows="2" maxlength="500" placeholder="Idea general del personaje">'+esc(builder.concept)+'</textarea></label><label>Apariencia<textarea name="appearance" rows="2" maxlength="500">'+esc(builder.appearance)+'</textarea></label></section>'+
    '<section class="builder-section"><h3>Clase</h3>'+selectField('Clase','className',CLASSES,builder.className)+'<p class="muted">La clase determina las competencias disponibles y la prioridad del arreglo estándar. En esta fase se implementan las habilidades iniciales de clase; las elecciones especiales y los conjuros se incorporarán después.</p><p><strong>Habilidades de clase:</strong> elige '+cls.count+'.</p><div class="check-grid">'+skillBoxes+'</div><p class="validation">'+builder.classSkills.length+' / '+cls.count+' seleccionadas</p></section>'+
    '<section class="builder-section"><h3>Especie</h3>'+selectField('Especie','species',SPECIES,builder.species)+lineage+speciesSize+speciesMagic+
    '<p class="muted">'+esc(speciesRule.traits||'')+'</p>'+
    (speciesSkillOptions.length?selectField('Competencia adicional de especie','speciesSkill',speciesSkillOptions,builder.speciesSkill,'Selecciona una habilidad'):'')+
    (builder.species==='Humano'?selectField('Dote adicional de especie','speciesExtraFeat',['Alerta','Afortunado','Atacante salvaje','Duro','Fabricante','Habilidoso','Iniciado en la magia (Clérigo)','Iniciado en la magia (Druida)','Iniciado en la magia (Mago)','Matón de taberna','Músico','Sanador'].filter(f=>f!==bg.feat),builder.speciesExtraFeat):'')+
    '</section>'+
    '<section class="builder-section"><h3>Trasfondo</h3>'+selectField('Trasfondo','background',Object.keys(BACKGROUNDS),builder.background)+
    '<p class="muted">Competencias: '+bg.skills.join(', ')+'. Dote de origen: '+bg.feat+'. Herramienta: '+bg.tool+'.</p>'+
    (backgroundToolOptions.length?selectField('Elección de herramienta','backgroundToolChoice',backgroundToolOptions,builder.backgroundToolChoice,'Selecciona una opción'):'')+
    '<div class="form-actions"><button type="button" class="secondary" data-generate-background>Generar personalidad, ideal, vínculo y defecto</button></div>'+
    '<div class="field-grid"><label>Rasgos de personalidad<textarea name="personality" rows="3">'+esc(builder.personality)+'</textarea></label><label>Ideal<textarea name="ideals" rows="2">'+esc(builder.ideals)+'</textarea></label><label>Vínculo<textarea name="bonds" rows="2">'+esc(builder.bonds)+'</textarea></label><label>Defecto<textarea name="flaws" rows="2">'+esc(builder.flaws)+'</textarea></label></div>'+
    '</section>'+renderAbilities();
  builderContent.querySelectorAll('select,input:not([type=file]),textarea').forEach(el=>el.addEventListener('change',handleBuilderChange));
  builderContent.querySelector('[data-generate-background]')?.addEventListener('click',()=>{const generated=getBackgroundCharacteristics(builder.background,builder.alignment);if(generated)Object.assign(builder,generated);renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-clear-portrait]')?.addEventListener('click',()=>{builder.portrait='';renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('input[name="portraitFile"]')?.addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')||file.size>8*1024*1024){message.textContent='Selecciona una imagen válida de hasta 8 MB.';message.classList.add('error');return;}const reader=new FileReader();reader.onload=()=>{builder.portrait=String(reader.result);renderBuilder();saveBuilderDraft();};reader.onerror=()=>{message.textContent='No se pudo leer la imagen.';message.classList.add('error');};reader.readAsDataURL(file);});
  builderContent.querySelectorAll('[data-adjust]').forEach(el=>el.addEventListener('click',()=>{
    const ability=el.dataset.adjust,delta=Number(el.dataset.delta),current=builder.abilities[ability],next=current+delta;
    if(next<8||next>15)return;
    const cost=pointCost()-POINT_COST[current]+POINT_COST[next];if(delta>0&&cost>27)return;
    builder.abilities[ability]=next;renderBuilder();
  }));
  builderContent.querySelectorAll('[data-roll]').forEach(el=>el.addEventListener('click',()=>{
    const dice=Array.from({length:4},()=>Math.floor(Math.random()*6)+1).sort((a,b)=>a-b);
    builder.abilities[el.dataset.roll]=dice.slice(1).reduce((a,b)=>a+b,0);rolled[el.dataset.roll]=dice;renderBuilder();
  }));
}
function handleBuilderChange(event) {
  const el=event.target;
  if(el.name==='classSkills') {
    builder.classSkills=[...builderContent.querySelectorAll('input[name="classSkills"]:checked')].map(x=>x.value);
  } else if(el.dataset.ability) {
    const ability=el.dataset.ability,value=Number(el.value),other=ABILITIES.find(a=>a!==ability&&builder.abilities[a]===value);
    if(other){const old=builder.abilities[ability];builder.abilities[ability]=value;builder.abilities[other]=old;}
  } else if(el.name==='abilityMethod') {
    builder.abilityMethod=el.value;
    if(el.value==='standard') applyStandard();
    if(el.value==='pointBuy') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,8]));
    if(el.value==='roll') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,0]));
  } else if(el.name==='className') {
    builder.className=el.value;builder.classSkills=[];if(builder.abilityMethod==='standard')applyStandard();
  } else if(el.name==='background') {
    builder.background=el.value;builder.classSkills=builder.classSkills.filter(skill=>!BACKGROUNDS[el.value].skills.includes(skill));builder.backgroundToolChoice='';builder.increaseA=BACKGROUNDS[el.value].abilities[0];builder.increaseB=BACKGROUNDS[el.value].abilities[1];builder.increaseC=BACKGROUNDS[el.value].abilities[2];
  } else if(el.name==='species') {
    builder.species=el.value;builder.classSkills=[];builder.speciesChoice='';builder.speciesSkill='';if(el.value==='Humano')builder.speciesExtraFeat='Habilidoso';builder.speciesSize='Mediano';builder.speciesMagicAbility='Inteligencia';
  } else if(el.name==='increaseMode') {
    builder.increaseMode=el.value;const allowed=BACKGROUNDS[builder.background].abilities;builder.increaseA=allowed[0];builder.increaseB=allowed[1];builder.increaseC=allowed[2];
  } else if(el.name==='speciesSkill') {
    builder.speciesSkill=el.value;builder.classSkills=builder.classSkills.filter(skill=>skill!==el.value);
  } else if(el.name) builder[el.name]=el.type==='number'?Number(el.value):el.value;
  message.textContent='';renderBuilder();saveBuilderDraft();
}
function applyStandard() {
  const priority=PRIORITY[builder.className]||PRIORITY.Guerrero;
  builder.abilities=Object.fromEntries(priority.map((ability,index)=>[ability,STANDARD[index]]));
}
function validateBuilder() {
  const errors=[],bg=BACKGROUNDS[builder.background],cls=CLASS_SKILLS[builder.className];
  if(!builder.name.trim())errors.push('Escribe el nombre del personaje.');
  if(!CLASSES.includes(builder.className)||!SPECIES.includes(builder.species)||!BACKGROUNDS[builder.background])errors.push('Selecciona una clase, especie y trasfondo válidos.');
  if((SPECIES_CHOICES[builder.species]||[]).length&&!SPECIES_CHOICES[builder.species].includes(builder.speciesChoice))errors.push('Selecciona el linaje o legado de especie.');
  if(SPECIES_RULES[builder.species]?.size&&!SPECIES_SIZES.includes(builder.speciesSize))errors.push('Selecciona el tamaño de la especie.');
  if(SPECIES_RULES[builder.species]?.magicAbility&&!MAGIC_ABILITIES.includes(builder.speciesMagicAbility))errors.push('Selecciona la aptitud mágica del linaje.');
  if(builder.species==='Elfo'&&!['Percepción','Perspicacia','Supervivencia'].includes(builder.speciesSkill))errors.push('Elige una habilidad permitida por Elfo.');
  if(builder.species==='Humano'&&(!builder.speciesSkill||!STANDARD_SKILLS.includes(builder.speciesSkill)))errors.push('Elige la habilidad adicional de Humano.');
  if(builder.species==='Humano'&&(!['Alerta','Afortunado','Atacante salvaje','Duro','Fabricante','Habilidoso','Iniciado en la magia (Clérigo)','Iniciado en la magia (Druida)','Iniciado en la magia (Mago)','Matón de taberna','Músico','Sanador'].includes(builder.speciesExtraFeat)||builder.speciesExtraFeat===bg.feat))errors.push('La dote adicional de Humano debe ser válida y distinta de la dote del trasfondo.');
  if(builder.speciesSkill&&bg.skills.includes(builder.speciesSkill))errors.push('La habilidad de especie no puede repetir una competencia del trasfondo.');
  if(builder.classSkills.length!==cls.count||new Set(builder.classSkills).size!==cls.count||!builder.classSkills.every(s=>cls.options.includes(s)&&!bg.skills.includes(s)&&s!==builder.speciesSkill))errors.push('Elige exactamente '+cls.count+' habilidades de clase permitidas, sin duplicar las del trasfondo o especie.');
  if(backgroundNeedsTool(builder.background)&&!builder.backgroundToolChoice)errors.push('Selecciona la herramienta indicada por el trasfondo.');
  if(builder.abilityMethod==='pointBuy'&&(pointCost()>27||Object.values(builder.abilities).some(v=>v<8||v>15)))errors.push('La compra de puntos debe costar 27 puntos o menos y usar valores de 8 a 15.');
  if(builder.abilityMethod==='standard'&&ABILITIES.some(a=>!STANDARD.includes(builder.abilities[a])||STANDARD.filter(v=>v===builder.abilities[a]).length!==1))errors.push('El arreglo estándar debe usar cada puntuación una sola vez.');
  if(builder.abilityMethod==='roll'&&ABILITIES.some(a=>!Number.isInteger(builder.abilities[a])||builder.abilities[a]<3||builder.abilities[a]>18))errors.push('Debes tirar los dados para las seis características.');
  const increases=builder.increaseMode==='two'?[builder.increaseA,builder.increaseB]:[builder.increaseA,builder.increaseB,builder.increaseC];
  if(new Set(increases).size!==increases.length||!increases.every(a=>bg.abilities.includes(a)))errors.push('Los aumentos deben ser distintos y estar permitidos por el trasfondo.');
  const adjusted={...builder.abilities};if(builder.increaseMode==='two'){adjusted[builder.increaseA]+=2;adjusted[builder.increaseB]+=1;}else for(const a of increases)adjusted[a]+=1;
  if(ABILITIES.some(a=>adjusted[a]>20))errors.push('Los aumentos no pueden elevar una característica por encima de 20.');
  return {errors,adjusted};
}
function backgroundNeedsTool(name){return ['Animador','Artesano','Guardia','Noble','Soldado'].includes(name);}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const data=new FormData(form);
  builder.name=String(data.get('name')||builder.name).trim();
  builder.player=String(data.get('player')||'').trim();
  for(const key of ['concept','appearance','personality','ideals','bonds','flaws','age','height']) builder[key]=String(data.get(key)||'').trim();
  builder.alignment=String(data.get('alignment')||builder.alignment);
  const {errors,adjusted}=validateBuilder();
  if(errors.length){message.textContent=errors.join(' ');message.classList.add('error');return;}
  const bg=BACKGROUNDS[builder.background];
  const record={
    name:builder.name,player:builder.player,portrait:builder.portrait,age:builder.age,height:builder.height,appearance:builder.appearance,personality:builder.personality,ideals:builder.ideals,bonds:builder.bonds,flaws:builder.flaws,species:builder.species,speciesChoice:builder.speciesChoice,speciesSize:SPECIES_RULES[builder.species]?.size?builder.speciesSize:'',speciesMagicAbility:SPECIES_RULES[builder.species]?.magicAbility?builder.speciesMagicAbility:'',speciesTraits:SPECIES_RULES[builder.species]?.traits||'',
    speciesSkill:builder.speciesSkill,speciesExtraFeat:builder.species==='Humano'?builder.speciesExtraFeat:'',
    characterClass:builder.className,background:builder.background,backgroundFeat:bg.feat,
    backgroundSkills:bg.skills,classSkills:builder.classSkills,backgroundTool:bg.tool,backgroundToolChoice:builder.backgroundToolChoice,
    level:1,alignment:builder.alignment,concept:builder.concept,abilityMethod:builder.abilityMethod,
    abilities:adjusted,baseAbilities:{...builder.abilities},abilityIncreases:{mode:builder.increaseMode,choices:builder.increaseMode==='two'?[builder.increaseA,builder.increaseB]:[builder.increaseA,builder.increaseB,builder.increaseC]},
    skills:[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill].filter(Boolean))],
    createdWith:'characters-html-builder-v1'
  };
  try { await CharacterStorageHTML.save(record);localStorage.removeItem(DRAFT_KEY);message.classList.remove('error');message.textContent='Personaje validado y guardado en la biblioteca HTML independiente.';await renderLibrary();setTimeout(()=>showView('library'),500); }
  catch(error){message.textContent='No se pudo guardar: '+error.message;}
});
renderLibrary();applyStandard();renderBuilder();
