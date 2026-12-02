import { CharacterStorageHTML } from './storage.js';
import { loadCatalog } from './data-catalog.js';
import { CLASSES, SPECIES, SPECIES_CHOICES, BACKGROUNDS, ABILITIES, STANDARD, PRIORITY, POINT_COST, CLASS_SKILLS, STANDARD_SKILLS, SPECIES_RULES, SPECIES_SIZES, MAGIC_ABILITIES, ORIGIN_FEATS, FEAT_SKILLS, FEAT_ARTISAN_TOOLS, FEAT_INSTRUMENTS, FEAT_GEAR_CHOICES, CLASS_SPECIALS, CLASS_EQUIPMENT, WEAPON_MASTERY_OPTIONS, CLASS_TOOL_RULES, CLASS_ARMOR_PROFICIENCIES, CLASS_WEAPON_PROFICIENCIES, CLASS_SAVING_THROW_PROFICIENCIES, CLASS_SPELL_LISTS, CLASS_SPELL_COUNTS, SUGGESTED_CLASS_SPELLS, WARLOCK_TOME_RITUALS, BUILDER_LANGUAGES, STANDARD_LANGUAGES, BACKGROUND_EQUIPMENT } from './builder-data.js';
import { getBackgroundCharacteristics } from './background-characteristics.js';

const views = ['library','builder'];
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');
const builderContent = document.querySelector('#builder-content');
const freshBuilder = () => ({
  name:'', player:'', portrait:'', age:'', height:'', appearance:'', personality:'', ideals:'', bonds:'', flaws:'', species:'Humano', speciesChoice:'', speciesSize:'', speciesMagicAbility:'', speciesSkill:'', speciesExtraFeat:'Habilidoso',
  className:'Guerrero', background:'Soldado', backgroundToolChoice:'', bardStartingInstrument:'', backgroundEquipmentChoice:'A', languages:[], abilityMethod:'standard',
  abilities:{Fuerza:15,Destreza:14,Constitución:13,Inteligencia:12,Sabiduría:10,Carisma:8},
  increaseMode:'two', increaseA:'Fuerza', increaseB:'Destreza', increaseC:'Constitución',
  classSkills:[], classToolsChoices:[], classExpertise:[], backgroundFeatChoices:[], speciesFeatChoices:[], backgroundMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, speciesMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, classSpellSelectionMode:'manual', classCantrips:[], classSpells:[], wizardSpellbook:[], warlockTomeCantrips:[], warlockTomeRituals:[], rogueLanguage:'', classSpecialChoice:'', classEquipmentChoice:'A', weaponMasteries:[], level:1, alignment:'Neutral', concept:''
});

const BUILDER_PORTRAITS_HTML=["../characters/images/character-creation/portraits/639070266970320833.jpeg","../characters/images/character-creation/portraits/639070267139930862.jpeg","../characters/images/character-creation/portraits/639070267193750910.jpeg","../characters/images/character-creation/portraits/639070269959165197.jpeg","../characters/images/character-creation/portraits/639070270110695147.jpeg","../characters/images/character-creation/portraits/639070270840984613.jpeg","../characters/images/character-creation/portraits/639072090877075612.jpeg","../characters/images/character-creation/portraits/639072098466851421.jpeg","../characters/images/character-creation/portraits/639072100478929903.jpeg","../characters/images/character-creation/portraits/639072103406347859.jpeg","../characters/images/character-creation/portraits/639072107842480654.jpeg","../characters/images/character-creation/portraits/639072108270370305.jpeg","../characters/images/character-creation/portraits/639072109379739573.jpeg","../characters/images/character-creation/portraits/639072112442597473.jpeg","../characters/images/character-creation/portraits/639072112892317110.jpeg","../characters/images/character-creation/portraits/639072113229156846.jpeg","../characters/images/character-creation/portraits/639072115814308193.jpeg","../characters/images/character-creation/portraits/639072117449627684.jpeg","../characters/images/character-creation/portraits/639072117702987484.jpeg","../characters/images/character-creation/portraits/639072117997127381.jpeg","../characters/images/character-creation/portraits/639072118704577094.jpeg","../characters/images/character-creation/portraits/639072119394411503.jpeg","../characters/images/character-creation/portraits/639072119827491179.jpeg","../characters/images/character-creation/portraits/639072120183101085.jpeg","../characters/images/character-creation/portraits/639072120444780925.jpeg","../characters/images/character-creation/portraits/639072123668479547.jpeg","../characters/images/character-creation/portraits/639072123912304111.jpeg","../characters/images/character-creation/portraits/639072124121244015.jpeg","../characters/images/character-creation/portraits/639072124456863781.jpeg","../characters/images/character-creation/portraits/639072124707933596.jpeg","../characters/images/character-creation/portraits/639072124917793464.jpeg","../characters/images/character-creation/portraits/639072125390683223.jpeg","../characters/images/character-creation/portraits/639072125710212972.jpeg","../characters/images/character-creation/portraits/639072126302182560.jpeg","../characters/images/character-creation/portraits/639072126568672436.jpeg","../characters/images/character-creation/portraits/639072126792582192.jpeg","../characters/images/character-creation/portraits/639072127061342064.jpeg","../characters/images/character-creation/portraits/639072127521141744.jpeg","../characters/images/character-creation/portraits/639072127957881507.jpeg","../characters/images/character-creation/portraits/639072128127071375.jpeg","../characters/images/character-creation/portraits/639072128306821314.jpeg","../characters/images/character-creation/portraits/639072128983500840.jpeg","../characters/images/character-creation/portraits/639072129281180747.jpeg","../characters/images/character-creation/portraits/639072130484049877.jpeg","../characters/images/character-creation/portraits/639072130929899667.jpeg","../characters/images/character-creation/portraits/639072131179469486.jpeg","../characters/images/character-creation/portraits/639072131400059443.jpeg","../characters/images/character-creation/portraits/639072131762569143.jpeg","../characters/images/character-creation/portraits/639072132961127889.jpeg","../characters/images/character-creation/portraits/639072133188576031.jpeg","../characters/images/character-creation/portraits/639072133395984350.jpeg","../characters/images/character-creation/portraits/639072137759779179.jpeg","../characters/images/character-creation/portraits/639072138166468878.jpeg","../characters/images/character-creation/portraits/639072138890758308.jpeg","../characters/images/character-creation/portraits/639072139238188163.jpeg","../characters/images/character-creation/portraits/639072139542013980.jpeg","../characters/images/character-creation/portraits/639072139913103638.jpeg","../characters/images/character-creation/portraits/639072140293553350.jpeg","../characters/images/character-creation/portraits/639072140732292962.jpeg","../characters/images/character-creation/portraits/639072141443162405.jpeg","../characters/images/character-creation/portraits/639072141841732062.jpeg","../characters/images/character-creation/portraits/639072142121061304.jpeg","../characters/images/character-creation/portraits/639072142541201055.jpeg","../characters/images/character-creation/portraits/639072142762970753.jpeg","../characters/images/character-creation/portraits/639072143138090442.jpeg","../characters/images/character-creation/portraits/639072143361330220.jpeg","../characters/images/character-creation/portraits/639072144376649277.jpeg","../characters/images/character-creation/portraits/639072149165265211.jpeg","../characters/images/character-creation/portraits/639072149985094462.jpeg","../characters/images/character-creation/portraits/639072150216814245.jpeg","../characters/images/character-creation/portraits/639072150492474063.jpeg","../characters/images/character-creation/portraits/639072150759823789.jpeg","../characters/images/character-creation/portraits/639072153275287243.jpeg","../characters/images/character-creation/portraits/639072153487877242.jpeg","../characters/images/character-creation/portraits/639072153710447004.jpeg","../characters/images/character-creation/portraits/639072153988526896.jpeg","../characters/images/character-creation/portraits/639072154233916682.jpeg","../characters/images/character-creation/portraits/639072154519466585.jpeg","../characters/images/character-creation/portraits/639072159471433944.jpeg","../characters/images/character-creation/portraits/639072159875795387.jpeg","../characters/images/character-creation/portraits/639072161088751945.jpeg","../characters/images/character-creation/portraits/639072161305491793.jpeg","../characters/images/character-creation/portraits/639072161542101594.jpeg","../characters/images/character-creation/portraits/639072162340470838.jpeg","../characters/images/character-creation/portraits/639072162783130368.jpeg","../characters/images/character-creation/portraits/639072163022260181.jpeg","../characters/images/character-creation/portraits/639072163365149849.jpeg","../characters/images/character-creation/portraits/639072163584549682.jpeg","../characters/images/character-creation/portraits/639072163797049491.jpeg","../characters/images/character-creation/portraits/639072164025119400.jpeg","../characters/images/character-creation/portraits/639072164913448469.jpeg","../characters/images/character-creation/portraits/639111910758639526.jpeg","../characters/images/character-creation/portraits/639168965939690985.jpeg","../characters/images/character-creation/portraits/639168966418240702.jpeg","../characters/images/character-creation/portraits/639168966685640591.jpeg","../characters/images/character-creation/portraits/639238001089571221.jpeg","../characters/images/character-creation/portraits/639293156774210233.jpeg","../characters/images/character-creation/portraits/639293157053596364.jpeg","../characters/images/character-creation/portraits/639293165991373829.jpeg","../characters/images/character-creation/portraits/639293166234683833.jpeg","../characters/images/character-creation/portraits/639293166849899910.jpeg","../characters/images/character-creation/portraits/639293167099525192.jpeg","../characters/images/character-creation/portraits/639293167399807899.jpeg","../characters/images/character-creation/portraits/po_Dusty_F_H.webp","../characters/images/character-creation/portraits/po_Irieni_H.webp","../characters/images/character-creation/portraits/po_annis_h.webp","../characters/images/character-creation/portraits/po_dabuus_H.webp","../characters/images/character-creation/portraits/po_dw_m_501_h.webp","../characters/images/character-creation/portraits/po_dw_m_502_h.webp","../characters/images/character-creation/portraits/po_dw_m_504_h.webp","../characters/images/character-creation/portraits/po_el_f_504_h.webp","../characters/images/character-creation/portraits/po_el_f_506_h.webp","../characters/images/character-creation/portraits/po_el_f_507_h.webp","../characters/images/character-creation/portraits/po_el_f_509_h.webp","../characters/images/character-creation/portraits/po_el_f_515_h.webp","../characters/images/character-creation/portraits/po_el_f_517_h.webp","../characters/images/character-creation/portraits/po_el_f_518_h.webp","../characters/images/character-creation/portraits/po_el_f_519_h.webp","../characters/images/character-creation/portraits/po_el_m_504_h.webp","../characters/images/character-creation/portraits/po_el_m_505_h.webp","../characters/images/character-creation/portraits/po_el_m_506_h.webp","../characters/images/character-creation/portraits/po_fell_h.webp","../characters/images/character-creation/portraits/po_glamis_h.webp","../characters/images/character-creation/portraits/po_gn_m_502_h.webp","../characters/images/character-creation/portraits/po_grnhag_h.webp","../characters/images/character-creation/portraits/po_ha_f_502_h.webp","../characters/images/character-creation/portraits/po_ha_f_503_h.webp","../characters/images/character-creation/portraits/po_ha_m_503_h.webp","../characters/images/character-creation/portraits/po_hu_f_503_h.webp","../characters/images/character-creation/portraits/po_hu_f_505_h.webp","../characters/images/character-creation/portraits/po_hu_f_508_h.webp","../characters/images/character-creation/portraits/po_hu_f_510_h.webp","../characters/images/character-creation/portraits/po_hu_f_511_h.webp","../characters/images/character-creation/portraits/po_hu_f_513_h.webp","../characters/images/character-creation/portraits/po_hu_f_515_h.webp","../characters/images/character-creation/portraits/po_hu_f_516_h.webp","../characters/images/character-creation/portraits/po_hu_f_517_h.webp","../characters/images/character-creation/portraits/po_hu_f_518_h.webp","../characters/images/character-creation/portraits/po_hu_f_522_h.webp","../characters/images/character-creation/portraits/po_hu_f_526_h.webp","../characters/images/character-creation/portraits/po_hu_f_529_H.webp","../characters/images/character-creation/portraits/po_hu_m_501_h.webp","../characters/images/character-creation/portraits/po_hu_m_502_h.webp","../characters/images/character-creation/portraits/po_hu_m_503_h.webp","../characters/images/character-creation/portraits/po_hu_m_505_h.webp","../characters/images/character-creation/portraits/po_hu_m_506_h.webp","../characters/images/character-creation/portraits/po_hu_m_507_h.webp","../characters/images/character-creation/portraits/po_hu_m_509_h.webp","../characters/images/character-creation/portraits/po_hu_m_510_h.webp","../characters/images/character-creation/portraits/po_hu_m_511_h.webp","../characters/images/character-creation/portraits/po_hu_m_512_h.webp","../characters/images/character-creation/portraits/po_hu_m_515_h.webp","../characters/images/character-creation/portraits/po_hu_m_517_h.webp","../characters/images/character-creation/portraits/po_hu_m_518_h.webp","../characters/images/character-creation/portraits/po_hu_m_519_h.webp","../characters/images/character-creation/portraits/po_hu_m_520_h.webp","../characters/images/character-creation/portraits/po_hu_m_521_h.webp","../characters/images/character-creation/portraits/po_hu_m_523_h.webp","../characters/images/character-creation/portraits/po_hu_m_524_h.webp","../characters/images/character-creation/portraits/po_hu_m_525_h.webp","../characters/images/character-creation/portraits/po_hu_m_526_h.webp","../characters/images/character-creation/portraits/po_hu_m_528_h.webp","../characters/images/character-creation/portraits/po_hu_m_529_h.webp","../characters/images/character-creation/portraits/po_hu_m_530_h.webp","../characters/images/character-creation/portraits/po_hu_m_532_H.webp","../characters/images/character-creation/portraits/po_or_m_502_h.webp","../characters/images/character-creation/portraits/po_or_m_503_h.webp","../characters/images/character-creation/portraits/po_or_m_504_h.webp","../characters/images/character-creation/portraits/po_or_m_506_H.webp","../characters/images/character-creation/portraits/po_orcwar_h.webp","../characters/images/character-creation/portraits/po_sormen_h.webp","../characters/images/character-creation/portraits/po_undead503_h.webp","../characters/images/character-creation/portraits/po_undead504_h.webp","../characters/images/character-creation/portraits/tokens definitivos.png","../characters/images/character-creation/portraits/tokens definitivos.webp","../characters/images/character-creation/portraits/vendedor.png"];
const SPECIES_ART_HTML={'Aasimar':'aasimar.webp','Dracónido':'dragones.webp','Enano':'enanos.webp','Elfo':'elfos.webp','Gnomo':'gnomo.webp','Goliat':'golat.webp','Mediano':'medianos.webp','Humano':'humanos.webp','Orco':'orcos.webp','Tiefling':'tieflings.webp'};
let equipmentCatalog=[];
let equipmentCatalogStatus='Cargando catálogo de equipo…';
let builderStep=0;
let classSlideIndex=0;
let classChosen=false;
let backgroundSlideIndex=14;
let backgroundSetup=false;
let backgroundChosen=false;
let portraitGalleryOpen=false;
let nameGender='Hombre';
let builder = freshBuilder();
loadCatalog('items').then(rows=>{equipmentCatalog=rows;equipmentCatalogStatus='Catálogo de equipo disponible.';renderBuilder();}).catch(error=>{equipmentCatalogStatus='No se pudo cargar el catálogo de equipo: '+error.message;});
let rolled = {};
const DRAFT_KEY='dm-station-html-builder-draft-v1';
try { const saved=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null'); if(saved&&saved.version===1&&saved.data&&typeof saved.data==='object'){builder={...builder,...saved.data};rolled=saved.rolled&&typeof saved.rolled==='object'?saved.rolled:{};builderStep=Math.max(0,Math.min(11,Number(saved.step)||0));classSlideIndex=Math.max(0,Math.min(11,Number(saved.classSlide??0)));classChosen=Boolean(saved.classChosen);backgroundSlideIndex=Math.max(0,Math.min(15,Number(saved.backgroundSlide??14)));backgroundSetup=Boolean(saved.backgroundSetup);backgroundChosen=Boolean(saved.backgroundChosen);} } catch {}
let draftSaveTimer;
function saveBuilderDraft(){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify({version:1,data:builder,rolled,step:builderStep,classSlide:classSlideIndex,classChosen,backgroundSlide:backgroundSlideIndex,backgroundSetup,backgroundChosen}));}catch{}},250);}
function normalizeEquipmentName(value){return String(value||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\\s+/g,' ').trim();}
function resolveStartingItem(rawName,selectedTools=[]){
 const raw=String(rawName||'').trim();
 const clean=raw.replace(/^(un|una|el|la|los|las|unos|unas)\\s+/i,'').trim();
 const normalized=normalizeEquipmentName(clean);
 const aliases={
  'dagas':'Daga','hachas de mano':'Hacha de mano','jabalinas':'Jabalina','bolsas':'Bolsa','disfraces':'Disfraz',
  'flechas':'Munición','virotes':'Munición','hojas de pergamino':'Pergamino','frascos de aceite':'Aceite',
  'instrumento musical':'Instrumento musical','juego elegido':'Juego','juego a eleccion':'Juego',
  'herramientas de artesano elegidas':'Herramientas de artesano',
  'herramientas de artesano o instrumento musical elegido':'Herramientas de artesano',
  'libro de conocimiento oculto':'Libro','libro de historia':'Libro','libro de filosofia':'Libro','libro de oraciones':'Libro','libro de conjuros':'Libro',
  'canalizador arcano orbe':'Canalizador arcano','canalizador arcano cristal':'Canalizador arcano',
  'canalizador arcano baston':'Canalizador arcano','canalizador druidico baston':'Canalizador druídico',
  'canalizador druidico rama de muerdago':'Canalizador druídico','cuerno':'Cuerno (instrumento musical)'
 };
 let candidate=aliases[normalized]||clean,selection='';
 const pickSelected=(test)=>selectedTools.find(x=>test(x));
 if(normalized==='instrumento musical'){
  const selected=pickSelected(x=>FEAT_INSTRUMENTS.includes(x));
  if(selected){candidate=selected==='Cuerno'?'Cuerno (instrumento musical)':selected;selection=selected;}
 }
 if(normalized==='juego elegido'||normalized==='juego a eleccion'){
  const selected=pickSelected(x=>['Ajedrez dragón','Apuesta de los tres dragones','Dados','Naipes'].includes(x));
  if(selected){candidate=selected;selection=selected;}
 }
 if(normalized==='herramientas de artesano elegidas'||normalized==='herramientas de artesano o instrumento musical elegido'){
  const selected=pickSelected(x=>FEAT_ARTISAN_TOOLS.includes(x)||FEAT_INSTRUMENTS.includes(x));
  if(selected){candidate=selected==='Cuerno'?'Cuerno (instrumento musical)':selected;selection=selected;}
 }
 const found=equipmentCatalog.find(item=>normalizeEquipmentName(item.name)===normalizeEquipmentName(candidate));
 if(!found)return {name:selection||candidate,catalogId:null,description:'Entrada no identificada en el catálogo; requiere revisión.',type:'Pendiente',price:'',resolved:false,originalName:raw,selection};
 const variant=/^(libro de |canalizador )/i.test(clean)?clean:'';
 return {name:found.name,catalogId:found.name,description:found.description||'',type:found.type||'',price:found.price||'',resolved:true,originalName:raw,variant,selection};
}
function parseStartingEquipment(packageText,selectedTools=[]){
 const text=String(packageText||'');
 const currency=[...text.matchAll(/(\\d+)\\s*po\\b/gi)].reduce((sum,m)=>sum+Number(m[1]||0),0);
 const entries=[];
 for(let part of text.split(',')){
  part=part.trim();if(!part||/\\d+\\s*po\\b/i.test(part))continue;
  const qm=part.match(/^(\\d+)\\s+(.+)$/);const quantity=qm?Math.max(1,Number(qm[1])):1;
  let rawName=qm?qm[2]:part;
  const item=resolveStartingItem(rawName,selectedTools);
  const existing=entries.find(x=>x.name===item.name&&x.resolved===item.resolved&&x.variant===item.variant&&x.selection===item.selection);
  if(existing)existing.quantity+=quantity;else entries.push({...item,quantity});
 }
 return {items:entries,currencyGold:currency};
}
function getSelectedStartingEquipment(){
 const bgText=builder.backgroundEquipmentChoice==='B'?'':(BACKGROUND_EQUIPMENT[builder.background]||'');
 const classText=builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'';
 const bgTools=[builder.backgroundToolChoice].filter(Boolean);
 const classTools=['Monje','Bardo'].includes(builder.className)?builder.classToolsChoices:[];
 const bg=parseStartingEquipment(bgText,bgTools),cl=parseStartingEquipment(classText,classTools);
 return {items:[...bg.items.map(x=>({...x,source:'Trasfondo'})),...cl.items.map(x=>({...x,source:'Clase'}))],currencyGold:bg.currencyGold+cl.currencyGold,unresolved:[...bg.items,...cl.items].filter(x=>!x.resolved)};
}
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
    } else if(builder.abilityMethod==='free') {
      control='<input type="number" min="1" max="20" step="1" data-ability="'+ability+'" value="'+builder.abilities[ability]+'">';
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
  return '<section class="builder-section"><h3>Características</h3><div data-wizard-group="ability-scores"><p class="muted">Elige un método de generación. Los aumentos del trasfondo se aplican después y no pueden superar 20.</p>'+
    selectField('Método','abilityMethod',['standard','pointBuy','roll','free'],builder.abilityMethod).replace('>standard</option>','>Arreglo estándar</option>').replace('>pointBuy</option>','>Compra de puntos</option>').replace('>roll</option>','>Tirar dados</option>').replace('>free</option>','>Asignación libre</option>')+
    '<div class="ability-grid">'+scores+'</div>'+
    (builder.abilityMethod==='pointBuy'?'<p class="validation '+(pointCost()>27?'error':'')+'">Coste: '+pointCost()+' / 27 puntos. Valores permitidos: 8 a 15.</p>':'')+
    (builder.abilityMethod==='roll'?'<p class="muted">Tira 4d6 y descarta el dado más bajo para cada característica. Puedes repetir una tirada antes de guardar.</p>':'')+'</div><div data-wizard-group="ability-increases"><h4>Aumentos de característica del trasfondo</h4>'+increases+'</div></section>';
}
const BUILDER_STEPS=['Retrato','Clase','Trasfondo','Especie','Características','Aumentos','Competencias','Equipo inicial','Magia y conjuros','Idiomas','Detalles del personaje','Revisión'];
function builderStepForError(error){
 const e=error.toLowerCase();
 if(/clase, especie y trasfondo válidos/.test(e))return 1;
 if(/trasfondo|dote del trasfondo|herramienta indicada/.test(e))return 2;
 if(/especie|humano|elfo|linaje|dote adicional|nombre del personaje/.test(e))return 3;
 if(/puntuación|compra de puntos|arreglo estándar|dados para las seis|característica/.test(e)&&!/aumentos|aumento/.test(e))return 4;
 if(/aumentos/.test(e))return 5;
 if(/habilidad de clase|habilidades de clase|competencia|herramientas de clase|pericias|maestrías|duplicad|aptitud especial de clase/.test(e))return 6;
 if(/equipo|instrumento musical inicial/.test(e))return 7;
 if(/conjuro|truco|grimorio|magia/.test(e))return 8;
 if(/idioma/.test(e))return 9;
 if(/alineamiento|personalidad|ideal|vínculo|defecto|apariencia|jugador/.test(e))return 10;
 if(/clase/.test(e))return 1;
 return 11;
}
function builderStepSections(){
 const sections=[...builderContent.querySelectorAll(':scope > .builder-section')];
 const find=name=>sections.find(x=>x.querySelector('h3')?.textContent.trim()===name);
 return {identity:find('Detalles del personaje'),cl:find('Clase'),sp:find('Especie'),bg:find('Trasfondo'),ability:find('Características'),language:find('Idiomas'),equipment:sections.filter(x=>/Equipo inicial/.test(x.querySelector('h3')?.textContent||'')),backgroundEquipment:sections.filter(x=>/Equipo del trasfondo/.test(x.querySelector('h3')?.textContent||''))};
}
function renderBuilderNavigation(){
 const nav=document.createElement('div');nav.className='builder-wizard';
 nav.innerHTML='<div class="builder-wizard-meta"><strong>Paso '+(builderStep+1)+' de 12</strong><span>'+BUILDER_STEPS[builderStep]+'</span></div><div class="builder-wizard-track">'+BUILDER_STEPS.map((name,i)=>'<button type="button" data-step="'+i+'" '+(i>builderStep?'disabled':'')+' class="'+(i===builderStep?'current':i<builderStep?'done':'')+'"><b>'+(i+1)+'</b><small>'+name+'</small></button>').join('')+'</div>';
 builderContent.prepend(nav);
 nav.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{const target=Number(button.dataset.step);if(target<=builderStep){if(target===1)classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));if(target===2){backgroundSetup=false;backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));}builderStep=target;renderBuilder();saveBuilderDraft();}}));
}
function setBuilderStepVisibility(){
 const g=builderStepSections();
 const nameLabel=g.identity?.querySelector('input[name="name"]')?.closest('label');
 if(nameLabel&&g.sp&&!g.sp.contains(nameLabel))g.sp.insertBefore(nameLabel,g.sp.children[1]||null);
 const personalGrid=g.bg?.querySelector('textarea[name="personality"]')?.closest('.field-grid');
 if(personalGrid&&g.identity&&!g.identity.contains(personalGrid))g.identity.querySelector('[data-wizard-group="identity-details"]')?.append(personalGrid);
 const generateButton=g.bg?.querySelector('[data-generate-background]')?.parentElement;
 if(generateButton&&g.identity&&!g.identity.contains(generateButton))g.identity.querySelector('[data-wizard-group="identity-details"]')?.append(generateButton);
 const hide=el=>{if(el)el.hidden=true;},show=el=>{if(el)el.hidden=false;};
 Object.values(g).flat().filter(Boolean).forEach(hide);
 const groups=(section,names,visible)=>{section?.querySelectorAll('[data-wizard-group]').forEach(el=>el.hidden=true);if(visible)(Array.isArray(names)?names:[names]).forEach(name=>show(section?.querySelector('[data-wizard-group="'+name+'"]')));};
 if(builderStep===0){show(g.identity);groups(g.identity,'identity-concept',true);}
 if(builderStep===1){show(g.cl);groups(g.cl,'class-pick',true);}
 if(builderStep===2){show(g.bg);groups(g.bg,['background-pick','background-choices'],true);const pick=g.bg?.querySelector('[data-wizard-group="background-pick"]'),choices=g.bg?.querySelector('[data-wizard-group="background-choices"]');if(pick)pick.hidden=backgroundSetup;if(choices)choices.hidden=!backgroundSetup;}
 if(builderStep===3)show(g.sp);
 if(builderStep===4||builderStep===5){show(g.ability);groups(g.ability,builderStep===4?'ability-scores':'ability-increases',true);}
 if(builderStep===6){show(g.cl);groups(g.cl,['class-skills','class-mastery'],true);}
 if(builderStep===7){show(g.cl);groups(g.cl,'class-equipment',true);g.equipment.forEach(show);g.backgroundEquipment.forEach(show);}
 if(builderStep===8){show(g.cl);groups(g.cl,'class-magic',true);}
 if(builderStep===9){show(g.language);show(g.cl);groups(g.cl,'class-language',true);}
 if(builderStep===10){show(g.identity);groups(g.identity,'identity-details',true);}
 if(builderStep===11){
  const summary=document.createElement('section');summary.className='builder-section builder-review';
  const adjusted=validateBuilder().adjusted;
  const starting=getSelectedStartingEquipment();
  const reviewRows=[
   ['Alineamiento',builder.alignment],
   ['Características finales',ABILITIES.map(a=>a+' '+(adjusted?.[a]??builder.abilities[a])).join(' · ')],
   ['Aumentos del trasfondo',builder.increaseMode==='two'?'+2 '+builder.increaseA+', +1 '+builder.increaseB:'+1 '+[builder.increaseA,builder.increaseB,builder.increaseC].join(', ')],
   ['Habilidades del trasfondo',BACKGROUNDS[builder.background]?.skills?.join(', ')],
   ['Habilidad de especie',builder.speciesSkill],
   ['Dote del trasfondo',BACKGROUNDS[builder.background]?.feat],
   ['Elecciones de la dote',builder.backgroundFeatChoices.join(', ')||builder.backgroundMagic.cantrips.concat(builder.backgroundMagic.spell?[builder.backgroundMagic.spell]:[]).join(', ')],
   ['Dote adicional humana',builder.species==='Humano'?builder.speciesExtraFeat:''],
   ['Elecciones de la dote adicional',builder.speciesFeatChoices.join(', ')||builder.speciesMagic.cantrips.concat(builder.speciesMagic.spell?[builder.speciesMagic.spell]:[]).join(', ')],
   ['Competencias de clase',builder.classSkills.join(', ')],
   ['Competencias con herramientas',builder.classToolsChoices.join(', ')],
   ['Pericias',builder.classExpertise.join(', ')],
   ['Aptitud especial de clase',builder.classSpecialChoice],
   ['Maestrías con armas',builder.weaponMasteries.join(', ')],
   ['Herramienta del trasfondo',builder.backgroundToolChoice||BACKGROUNDS[builder.background]?.tool],
   ['Equipo inicial',starting.items.map(x=>x.name).join(', ')||'Pendiente'],
   ['Oro inicial',starting.currencyGold+' po'],
   ['Trucos de clase',builder.classCantrips.join(', ')],
   ['Conjuros de clase',builder.classSpells.join(', ')],
   ['Libro de conjuros',builder.wizardSpellbook.join(', ')],
   ['Trucos del grimorio',builder.warlockTomeCantrips.join(', ')],
   ['Rituales del grimorio',builder.warlockTomeRituals.join(', ')],
   ['Idiomas adicionales',[...builder.languages,builder.className==='Pícaro'&&builder.rogueLanguage?builder.rogueLanguage:''].filter(Boolean).join(', ')],
   ['Personalidad',builder.personality],['Ideal',builder.ideals],['Vínculo',builder.bonds],['Defecto',builder.flaws],['Apariencia',builder.appearance]
  ];
  summary.innerHTML='<h3>Revisión del personaje</h3><p><strong>'+esc(builder.name||'Sin nombre')+'</strong> · '+esc(builder.className)+' · '+esc(builder.species)+' · '+esc(builder.background)+'</p>'+reviewRows.filter(([,value])=>String(value??'').trim()).map(([label,value])=>'<p><strong>'+esc(label)+':</strong> '+esc(value)+'</p>').join('')+(starting.unresolved.length?'<p class="validation">Hay elementos del equipo inicial que requieren revisión: '+esc(starting.unresolved.map(x=>x.raw).join(', '))+'</p>':'')+'<p>Comprueba las elecciones antes de crear el personaje.</p>';
  builderContent.append(summary);
 }
}
function chooseBuilderClass(next){
 if(builder.className!==next){builder.className=next;builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.classSpellSelectionMode='manual';builder.classCantrips=[];builder.classSpells=[];builder.wizardSpellbook=[];builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];builder.rogueLanguage='';builder.weaponMasteries=[];builder.classSpecialChoice=(CLASS_SPECIALS[next]?.options||[]).length===1?CLASS_SPECIALS[next].options[0]:'';builder.classEquipmentChoice='A';if(builder.abilityMethod==='standard')applyStandard();}
 classChosen=true;
}
function chooseBuilderBackground(value){
 const nextFeat=BACKGROUNDS[value].feat;
 if(builder.species==='Humano'&&builder.speciesExtraFeat===nextFeat){builder.speciesExtraFeat=ORIGIN_FEATS.find(feat=>feat!==nextFeat)||'';builder.speciesFeatChoices=[];builder.speciesMagic={cantrips:[],spell:'',ability:builder.speciesMagic?.ability||'Inteligencia'};}
 builder.background=value;builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.backgroundToolChoice=(BACKGROUND_TOOL_OPTIONS[value]?.length===1?BACKGROUND_TOOL_OPTIONS[value][0]:'');builder.backgroundFeatChoices=[];builder.backgroundMagic={cantrips:[],spell:'',ability:builder.backgroundMagic?.ability||'Inteligencia'};builder.feat=nextFeat;builder.increaseA=BACKGROUNDS[value].abilities[0];builder.increaseB=BACKGROUNDS[value].abilities[1];builder.increaseC=BACKGROUNDS[value].abilities[2];
}
function builderWizardNext(){
 if(builderStep===1){chooseBuilderClass(CLASSES[classSlideIndex]);}
 if(builderStep===2&&!backgroundSetup){chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);backgroundChosen=true;backgroundSetup=true;renderBuilder();saveBuilderDraft();return;}
 if(builderStep<11){
  const stepErrors=validateBuilder().errors.filter(error=>builderStepForError(error)===builderStep);
  if(stepErrors.length){message.textContent=stepErrors.join(' ');message.classList.add('error');return;}
 }
 if(builderStep===11){
  const {errors}=validateBuilder();
  if(errors.length){builderStep=builderStepForError(errors[0]);message.textContent=errors.join(' ');message.classList.add('error');renderBuilder();return;}
  form.requestSubmit();return;
 }
 builderStep=Math.min(11,builderStep+1);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();
}

function renderBuilder() {
  const bg=BACKGROUNDS[builder.background], speciesOptions=SPECIES_CHOICES[builder.species]||[], cls=CLASS_SKILLS[builder.className];
  const speciesSkillOptions=builder.species==='Elfo'?['Percepción','Perspicacia','Supervivencia']:builder.species==='Humano'?STANDARD_SKILLS:[];
  const lineage=speciesOptions.length?selectField('Linaje / legado','speciesChoice',speciesOptions,builder.speciesChoice,'Selecciona una opción'):'';
  const speciesRule=SPECIES_RULES[builder.species]||{};
  const special=CLASS_SPECIALS[builder.className]||null;
  const featOptions=featChoicesFor(bg.feat);
  const humanFeatOptions=ORIGIN_FEATS.filter(f=>f!==bg.feat);
  const classWeaponCount=builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0;
  const masteryOptions=WEAPON_MASTERY_OPTIONS.filter(w=>builder.className==='Bárbaro'?!['Arco corto','Arco largo','Ballesta de mano','Ballesta pesada','Ballesta ligera','Cerbatana','Honda','Mosquete','Pistola','Dardo'].includes(w):builder.className==='Pícaro'?['Bastón','Daga','Garrote','Garrote grande','Hacha de mano','Hoz','Jabalina','Lanza','Martillo ligero','Maza','Arco corto','Ballesta ligera','Dardo','Honda','Cimitarra','Espada corta','Estoque','Látigo','Ballesta de mano'].includes(w):true);
  const toolRule=CLASS_TOOL_RULES[builder.className]||{fixed:[],count:0,options:[]};
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));
  const eligibleSkills=[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))];
  const backgroundTool=/a elección|a elegir/i.test(bg.tool||'')?builder.backgroundToolChoice:(bg.tool||'');
  const blockedTools=[backgroundTool,...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>FEAT_GEAR_CHOICES.includes(x));
  const spellCounts=CLASS_SPELL_COUNTS[builder.className]||null;
  const spellList=CLASS_SPELL_LISTS[builder.className]||null;
  const bonusCantrip=(builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista');\n  const requiredCantrips=(spellCounts?.cantrips||0)+(bonusCantrip?1:0);\n  const classCantripsMarkup=spellCounts&&spellCounts.cantrips?checkboxGroup('classCantrips','Trucos de clase',spellList.cantrips,builder.classCantrips,requiredCantrips):'';
  const wizardBookMarkup=builder.className==='Mago'?checkboxGroup('wizardSpellbook','Libro de conjuros: elige 6',spellList.level1,builder.wizardSpellbook,spellCounts.spellbook):'';
  const classSpellOptions=builder.className==='Mago'?builder.wizardSpellbook:spellList?.level1||[];
  const classSpellsMarkup=spellCounts&&spellCounts.spells?checkboxGroup('classSpells',builder.className==='Mago'?'Conjuros preparados (elige 4 del libro)':'Conjuros de nivel 1',classSpellOptions,builder.classSpells,spellCounts.spells):'';
  const classSpellModeMarkup=spellCounts?'<div class="builder-subsection"><h4>Selección de magia</h4><p class="muted">Puedes elegir cada conjuro manualmente o cargar una propuesta inicial editable.</p><label class="check-option"><input type="radio" name="classSpellSelectionMode" value="manual" '+(builder.classSpellSelectionMode==='manual'?'checked':'')+'> Elegir manualmente</label><label class="check-option"><input type="radio" name="classSpellSelectionMode" value="suggested" '+(builder.classSpellSelectionMode==='suggested'?'checked':'')+'> Usar selección sugerida</label></div>':'';\n  const classSpellMarkup=spellCounts?'<div class="builder-subsection"><h4>Magia inicial</h4>'+classSpellModeMarkup+classCantripsMarkup+wizardBookMarkup+classSpellsMarkup+'</div>':'';
  const allClassCantrips=[...new Set(Object.values(CLASS_SPELL_LISTS).flatMap(x=>x.cantrips))].sort();
  const warlockTomeMarkup=builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto del grimorio'?'<div class="builder-subsection"><p class="muted">Libro de las sombras: elige tres trucos y dos conjuros de nivel 1 con la etiqueta Ritual.</p>'+checkboxGroup('warlockTomeCantrips','Trucos del grimorio',allClassCantrips,builder.warlockTomeCantrips,3)+checkboxGroup('warlockTomeRituals','Conjuros rituales',WARLOCK_TOME_RITUALS,builder.warlockTomeRituals,2)+'</div>':'';
  const rogueLanguageMarkup='';
  const languageOptions=STANDARD_LANGUAGES;
  const languagesMarkup='<section class="builder-section"><h3>Idiomas</h3><p class="muted">El personaje conoce común y elige dos idiomas adicionales.</p>'+checkboxGroup('languages','Idiomas adicionales',languageOptions,builder.languages,2)+(builder.className==='Pícaro'?selectField('Idioma adicional de Pícaro (además de Jerga de ladrones)','rogueLanguage',BUILDER_LANGUAGES.filter(x=>x!=='Jerga de ladrones'&&!builder.languages.includes(x)),builder.rogueLanguage,'Selecciona un idioma'):'')+'</section>';
  const selectedStarting=getSelectedStartingEquipment();
  const startingItemsMarkup='<section class="builder-section"><h3>Equipo inicial desglosado</h3><p class="muted">'+esc(equipmentCatalogStatus)+'</p><p class="muted">Los paquetes elegidos se convierten en objetos individuales contrastados con el catálogo original.</p>'+(selectedStarting.items.length?'<ul class="starting-equipment-list">'+selectedStarting.items.map(item=>'<li><strong>'+esc(item.name)+'</strong> × '+item.quantity+' <span class="muted">· '+esc(item.source)+(item.resolved?'':' · revisar identificación')+'</span></li>').join('')+'</ul>':'<p class="muted">No hay objetos en los paquetes elegidos.</p>')+'<p><strong>Monedas incluidas:</strong> '+selectedStarting.currencyGold+' po</p>'+(selectedStarting.unresolved.length?'<p class="validation">'+selectedStarting.unresolved.length+' entradas requieren revisión de identificación.</p>':'')+'</section>';
  const backgroundEquipmentMarkup='<section class="builder-section"><h3>Equipo del trasfondo</h3><p class="muted">Elige el paquete de objetos o las monedas indicadas por el trasfondo.</p>'+selectField('Equipo del trasfondo','backgroundEquipmentChoice',['A','B'],builder.backgroundEquipmentChoice).replace('>A</option>','>Paquete A — Equipo</option>').replace('>B</option>','>Paquete B — 50 po</option>')+'<p class="muted">'+esc(builder.backgroundEquipmentChoice==='B'?'50 po en monedas; no recibes los objetos del paquete A.':(BACKGROUND_EQUIPMENT[builder.background]||''))+'</p></section>';
  const classToolsMarkup=toolRule.count?'<p><strong>Competencias con herramientas:</strong> elige '+toolRule.count+'.</p><div class="check-grid">'+toolRule.options.filter(t=>!blockedTools.includes(t)||builder.classToolsChoices.includes(t)).map(t=>'<label class="check-option"><input type="checkbox" name="classToolsChoices" value="'+esc(t)+'" '+(builder.classToolsChoices.includes(t)?'checked':'')+' '+(!builder.classToolsChoices.includes(t)&&builder.classToolsChoices.length>=toolRule.count?'disabled':'')+'> '+esc(t)+'</label>').join('')+'</div><p class="validation">'+builder.classToolsChoices.length+' / '+toolRule.count+' seleccionadas</p>':'<p class="muted"><strong>Herramientas de clase:</strong> '+esc(toolRule.fixed.join(', ')||'Ninguna')+'</p>';
  const expertiseMarkup=builder.className==='Pícaro'?'<p><strong>Pericia:</strong> elige 2 habilidades en las que ya tengas competencia.</p><div class="check-grid">'+eligibleSkills.map(x=>'<label class="check-option"><input type="checkbox" name="classExpertise" value="'+esc(x)+'" '+(builder.classExpertise.includes(x)?'checked':'')+' '+(!builder.classExpertise.includes(x)&&builder.classExpertise.length>=2?'disabled':'')+'> '+esc(x)+'</label>').join('')+'</div><p class="validation">'+builder.classExpertise.length+' / 2 seleccionadas</p>':'';
  const classProficiencies='<p class="muted"><strong>Armaduras:</strong> '+esc(builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'?'Armaduras ligeras, medias y pesadas; escudos':builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armaduras ligeras y medias; escudos':CLASS_ARMOR_PROFICIENCIES[builder.className])+' · <strong>Armas:</strong> '+esc(builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'||builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armas sencillas y marciales':CLASS_WEAPON_PROFICIENCIES[builder.className])+' · <strong>Salvaciones:</strong> '+esc((CLASS_SAVING_THROW_PROFICIENCIES[builder.className]||[]).join(' y '))+'</p>';
  const featChoiceFields=(feat,source,selected)=>{if(feat.startsWith('Iniciado en la magia')){const spellClass=feat.match(/\(([^)]+)\)/)?.[1]||'';const list=CLASS_SPELL_LISTS[spellClass];const magic=builder[source+'Magic']||{cantrips:[],spell:'',ability:'Inteligencia'};if(!list)return '';return '<div class="builder-subsection"><p class="muted">Iniciado en la magia · '+esc(spellClass)+': elige dos trucos y un conjuro de nivel 1. Elige también la aptitud mágica.</p>'+checkboxGroup(source+'FeatMagicCantrips','Trucos de la dote',list.cantrips,magic.cantrips,2)+selectField('Conjuro de nivel 1',source+'FeatMagicSpell',list.level1,magic.spell,'Selecciona un conjuro')+selectField('Aptitud mágica de la dote',source+'FeatMagicAbility',MAGIC_ABILITIES,magic.ability)+'</div>';}const opts=featChoicesFor(feat);if(!opts.length)return '';return '<div class="field-grid"><p class="muted">Elige tres opciones distintas para '+esc(feat)+'.</p>'+[0,1,2].map(index=>{const blocked=featBlocked(source).concat(selected.filter((_,i)=>i!==index));return selectField('Elección '+(index+1),source+'FeatChoice'+index,opts.filter(x=>!blocked.includes(x)||x===selected[index]),selected[index]||'','Selecciona una opción');}).join('')+'</div>';};
  const speciesSize=speciesRule.size?selectField('Tamaño','speciesSize',SPECIES_SIZES,builder.speciesSize,'Selecciona un tamaño'):'';
  const speciesMagic=speciesRule.magicAbility?selectField('Aptitud mágica del linaje','speciesMagicAbility',MAGIC_ABILITIES,builder.speciesMagicAbility,'Selecciona una aptitud mágica'):'';
  const skillBoxes=cls.options.map(skill=>'<label class="check-option"><input type="checkbox" name="classSkills" value="'+esc(skill)+'" '+(builder.classSkills.includes(skill)?'checked':'')+' '+(bg.skills.includes(skill)||skill===builder.speciesSkill||featSkills.includes(skill)?'disabled':'')+'> '+esc(skill)+(bg.skills.includes(skill)||featSkills.includes(skill)?' · ya obtenida por otra fuente':'')+'</label>').join('');
  const backgroundToolOptions=backgroundToolOptionsForRender(builder.background);
  builderContent.innerHTML=
    '<div class="builder-progress"><span>01 · Concepto</span><span>02 · Clase</span><span>03 · Trasfondo</span><span>04 · Especie</span><span>05 · Características</span><span>06 · Aumentos</span><span>07 · Competencias</span><span>08 · Equipo</span><span>09 · Magia</span><span>10 · Idiomas</span><span>11 · Detalles</span><span>12 · Revisión</span></div>'+
    '<section class="builder-section"><h3>Detalles del personaje</h3><div data-wizard-group="identity-concept"><div class="portrait-editor">'+(builder.portrait&&!portraitGalleryOpen?'<div class="builder-portrait-selected"><img class="builder-portrait" src="'+builder.portrait+'" alt="Retrato seleccionado"><span>Retrato seleccionado</span><button type="button" class="secondary" data-open-portrait-gallery>Cambiar retrato</button></div>':'<div class="portrait-placeholder">Sin retrato seleccionado</div><label>Subir retrato<input name="portraitFile" type="file" accept="image/*"></label>'+(builder.portrait?'<button type="button" class="secondary" data-clear-portrait>Quitar retrato</button>':'')+'<small class="muted">Elige un retrato de la galería o sube una imagen de hasta 8 MB.</small><div class="portrait-picker-grid">'+BUILDER_PORTRAITS_HTML.map(path=>'<button type="button" class="portrait-picker-option '+(builder.portrait===path?'selected':'')+'" data-portrait="'+esc(path)+'" aria-label="Elegir retrato"><img src="'+esc(path)+'" alt="" loading="lazy"></button>').join('')+'</div>')+'</div></div><div data-wizard-group="identity-details"><div class="field-grid"><label>Edad<input name="age" maxlength="40" value="'+esc(builder.age)+'" placeholder="Edad"></label><label>Altura<input name="height" maxlength="40" value="'+esc(builder.height)+'" placeholder="Altura"></label>'+selectField('Alineamiento','alignment',['Legal bueno','Neutral bueno','Caótico bueno','Legal neutral','Neutral','Caótico neutral','Legal malvado','Neutral malvado','Caótico malvado'],builder.alignment)+'</div><label>Apariencia<textarea name="appearance" rows="2" maxlength="500">'+esc(builder.appearance)+'</textarea></label></div></section>'+
    '<section class="builder-section"><h3>Clase</h3><div data-wizard-group="class-pick"><section class="builder-class-flyer" aria-label="Información de la clase '+esc(CLASSES[classSlideIndex])+'"><div class="builder-class-topline"><span>MANUAL DEL JUGADOR</span><span>CLASE DE AVENTURERO</span></div><div class="builder-class-title-row"><button type="button" class="builder-class-arrow" data-class-prev aria-label="Clase anterior">‹</button><h4 class="builder-class-title">'+esc(CLASSES[classSlideIndex])+'</h4><button type="button" class="builder-class-arrow" data-class-next aria-label="Clase siguiente">›</button></div><div class="builder-class-select-row"><div class="builder-class-tags"><span>'+esc(CLASS_PRIMARY[CLASSES[classSlideIndex]])+'</span><span>Salvaciones: '+esc(CLASS_SAVES[CLASSES[classSlideIndex]])+'</span><span>Dado de golpe: d'+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+'</span></div></div><div class="builder-class-content"><aside class="builder-class-learn"><button type="button" class="builder-class-emblem-button '+(classChosen&&builder.className===CLASSES[classSlideIndex]?'chosen':'')+'" data-choose-class aria-label="Elegir la clase '+esc(CLASSES[classSlideIndex])+'"><span class="builder-class-emblem-frame"><img class="builder-class-emblem" src="../characters/images/character-creation/classes/individual/class-emblem-'+CLASS_EMBLEMS[CLASSES[classSlideIndex]]+'.webp" alt="" loading="lazy"></span></button><span>CONOCE LA CLASE</span><h5>Acerca del '+esc(CLASSES[classSlideIndex])+'</h5><p class="builder-class-flyer-description">'+esc(CLASS_GUIDANCE[CLASSES[classSlideIndex]])+'</p><button type="button" class="builder-flyer-select builder-class-select-action '+(classChosen&&builder.className===CLASSES[classSlideIndex]?'chosen':'')+'" data-choose-class aria-pressed="'+(classChosen&&builder.className===CLASSES[classSlideIndex])+'">'+(classChosen&&builder.className===CLASSES[classSlideIndex]?'Clase seleccionada':'Elegir esta clase')+'</button></aside><div class="builder-class-information"><section class="builder-class-info-section"><span>CARACTERÍSTICA PRINCIPAL</span><h5>¿Qué hace destacar esta clase?</h5><strong>'+esc(CLASS_PRIMARY[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>ESTILO DE JUEGO</span><h5>¿Cómo afronta los desafíos?</h5><strong>'+esc(CLASS_PLAYSTYLE[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>SALVACIONES</span><h5>¿Qué resistencias has entrenado?</h5><strong>'+esc(CLASS_SAVES[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>DADO DE GOLPE</span><h5>Resistencia inicial</h5><strong>d'+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+' · PG iniciales: '+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+' + modificador de Constitución</strong></section></div></div></section></div><div data-wizard-group="class-skills">'+'<p class="muted">Competencias iniciales y elecciones principales de clase.</p><p><strong>Habilidades de clase:</strong> elige '+cls.count+'.</p><div class="check-grid">'+skillBoxes+'</div><p class="validation">'+builder.classSkills.length+' / '+cls.count+' seleccionadas</p>' +classToolsMarkup+expertiseMarkup+classProficiencies+(special?selectField(special.label,'classSpecialChoice',special.options,builder.classSpecialChoice,'Selecciona una opción'):'')+'</div><div data-wizard-group="class-magic">'+classSpellMarkup+warlockTomeMarkup+'</div><div data-wizard-group="class-language">'+rogueLanguageMarkup+'</div><div data-wizard-group="class-mastery">'+(classWeaponCount?'<p><strong>Maestrías con armas:</strong> elige '+classWeaponCount+'.</p><div class="check-grid">'+masteryOptions.map(w=>'<label class="check-option"><input type="checkbox" name="weaponMasteries" value="'+esc(w)+'" '+(builder.weaponMasteries.includes(w)?'checked':'')+' '+(!builder.weaponMasteries.includes(w)&&builder.weaponMasteries.length>=classWeaponCount?'disabled':'')+'> '+esc(w)+'</label>').join('')+'</div><p class="validation">'+builder.weaponMasteries.length+' / '+classWeaponCount+' seleccionadas</p>':'')+'</div><div data-wizard-group="class-equipment">'+selectField('Equipo inicial','classEquipmentChoice',builder.className==='Guerrero'?['A','B','C']:['A','B'],builder.classEquipmentChoice).replace('>A</option>','>Paquete A</option>').replace('>B</option>','>Paquete B</option>')+'<p class="muted">'+esc(builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po en monedas; no recibes los objetos de A ni B.':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'')+'</p></div></section>'+
    '<section class="builder-section"><h3>Especie</h3><div class="species-preview"><img src="../characters/images/character-creation/'+(SPECIES_ART_HTML[builder.species]||'humanos.webp')+'" alt="Ilustración de '+esc(builder.species)+'" loading="lazy"><div><strong>'+esc(builder.species)+'</strong><p>'+esc(speciesRule.traits||'')+'</p></div></div><div class="builder-name-block"><label>Nombre del personaje<input name="name" maxlength="60" required value="'+esc(builder.name)+'" placeholder="Escribe el nombre de tu aventurero"></label><div class="name-generator-controls"><label>Estilo de nombre<select name="nameGender"><option value="Hombre" '+(nameGender==='Hombre'?'selected':'')+'>Masculino</option><option value="Mujer" '+(nameGender==='Mujer'?'selected':'')+'>Femenino</option><option value="Otro" '+(nameGender==='Otro'?'selected':'')+'>Neutro</option></select></label><button type="button" class="secondary name-generator-button" data-generate-name>Generar sugerencia</button></div><p class="hint">El nombre se define aquí y se conserva durante toda la creación. Puedes generar una sugerencia local.</p></div>'+selectField('Especie','species',SPECIES,builder.species)+lineage+speciesSize+speciesMagic+
    '<p class="muted">'+esc(speciesRule.traits||'')+'</p>'+
    (speciesSkillOptions.length?selectField('Competencia adicional de especie','speciesSkill',speciesSkillOptions,builder.speciesSkill,'Selecciona una habilidad'):'')+
    (builder.species==='Humano'?selectField('Dote adicional de especie','speciesExtraFeat',humanFeatOptions,builder.speciesExtraFeat):'')+(builder.species==='Humano'?featChoiceFields(builder.speciesExtraFeat,'species',builder.speciesFeatChoices):'')+
    '</section>'+
    '<section class="builder-section"><h3>Trasfondo</h3><div data-wizard-group="background-pick" '+(backgroundSetup?'hidden':'')+'><section class="builder-background-flyer '+(backgroundChosen&&builder.background===Object.keys(BACKGROUNDS)[backgroundSlideIndex]?'chosen':'')+'" aria-label="Información del trasfondo '+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'"><div class="builder-background-topline"><span>MANUAL DEL JUGADOR</span><span>'+(backgroundSlideIndex+1)+' / '+Object.keys(BACKGROUNDS).length+'</span></div><div class="builder-background-title-row"><button type="button" class="builder-class-arrow" data-background-prev aria-label="Trasfondo anterior">‹</button><h4 class="builder-background-title">'+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'</h4><button type="button" class="builder-class-arrow" data-background-next aria-label="Trasfondo siguiente">›</button></div><div class="builder-background-ability-chips">'+BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].abilities.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div class="builder-background-content"><aside class="builder-background-learn"><span>CONOCE EL TRASFONDO</span><h5>Acerca de '+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'</h5><p class="builder-background-description">'+esc(BACKGROUND_GUIDANCE[Object.keys(BACKGROUNDS)[backgroundSlideIndex]]||'')+'</p></aside><div class="builder-background-information"><section class="builder-background-info-section"><span>CARACTERÍSTICAS</span><h5>¿En qué destaca tu trasfondo?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].abilities.join(' · '))+'</strong></section><section class="builder-background-info-section"><span>DOTE DE ORIGEN</span><h5>¿Qué aprendiste?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].feat)+'</strong></section><section class="builder-background-info-section"><span>COMPETENCIAS EN HABILIDADES</span><h5>¿Qué sabes hacer?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].skills.join(' · '))+'</strong></section><section class="builder-background-info-section"><span>COMPETENCIA EN HERRAMIENTAS</span><h5>¿Qué herramientas utilizas?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].tool)+'</strong></section><section class="builder-background-info-section builder-background-equipment-section"><span>EQUIPO INICIAL</span><h5>¿Qué has conseguido?</h5><strong>'+esc(BACKGROUND_EQUIPMENT[Object.keys(BACKGROUNDS)[backgroundSlideIndex]]||'')+'</strong></section></div></div><button type="button" class="builder-flyer-select builder-background-select-action '+(backgroundChosen&&builder.background===Object.keys(BACKGROUNDS)[backgroundSlideIndex]?'chosen':'')+'" data-choose-background>'+(backgroundChosen&&builder.background===Object.keys(BACKGROUNDS)[backgroundSlideIndex]?'Trasfondo seleccionado':'Elegir este trasfondo')+'</button></section></div><div data-wizard-group="background-choices" '+(!backgroundSetup?'hidden':'')+'><p class="muted">Competencias: '+bg.skills.join(', ')+'. Dote de origen: '+bg.feat+'. Herramienta: '+bg.tool+'.</p>'+featChoiceFields(bg.feat,'background',builder.backgroundFeatChoices)+'
    (backgroundToolOptions.length?selectField('Elección de herramienta','backgroundToolChoice',backgroundToolOptions,builder.backgroundToolChoice,'Selecciona una opción'):'')+
    '<div class="form-actions"><button type="button" class="secondary" data-generate-background>Generar personalidad, ideal, vínculo y defecto</button></div>'+
    '<div class="field-grid"><label>Rasgos de personalidad<textarea name="personality" rows="3">'+esc(builder.personality)+'</textarea></label><label>Ideal<textarea name="ideals" rows="2">'+esc(builder.ideals)+'</textarea></label><label>Vínculo<textarea name="bonds" rows="2">'+esc(builder.bonds)+'</textarea></label><label>Defecto<textarea name="flaws" rows="2">'+esc(builder.flaws)+'</textarea></label></div>'+
    '</div></section>'+backgroundEquipmentMarkup+languagesMarkup+startingItemsMarkup+renderAbilities();
  renderBuilderNavigation();
  setBuilderStepVisibility();
  const actions=document.createElement('div');actions.className='builder-wizard-actions';
  actions.innerHTML=(builderStep>0?'<button type="button" class="secondary" data-wizard-back>Anterior</button>':'<span></span>')+'<button type="button" class="primary" data-wizard-next>'+(builderStep===11?'Crear personaje':'Siguiente')+'</button>';
  builderContent.append(actions);
  actions.querySelector('[data-wizard-back]')?.addEventListener('click',()=>{builderStep=Math.max(0,builderStep-1);if(builderStep===1){classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));}if(builderStep===2){backgroundSetup=false;backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));}renderBuilder();saveBuilderDraft();});
  actions.querySelector('[data-wizard-next]')?.addEventListener('click',builderWizardNext);
  builderContent.querySelectorAll('select,input:not([type=file]),textarea').forEach(el=>el.addEventListener('change',handleBuilderChange));
  builderContent.querySelector('[data-class-prev]')?.addEventListener('click',()=>{classSlideIndex=(classSlideIndex+11)%12;renderBuilder();});
  builderContent.querySelector('[data-class-next]')?.addEventListener('click',()=>{classSlideIndex=(classSlideIndex+1)%12;renderBuilder();});
  builderContent.querySelectorAll('[data-choose-class]').forEach(el=>el.addEventListener('click',()=>{chooseBuilderClass(CLASSES[classSlideIndex]);renderBuilder();saveBuilderDraft();}));
  builderContent.querySelector('[data-background-prev]')?.addEventListener('click',()=>{backgroundSlideIndex=(backgroundSlideIndex+15)%16;renderBuilder();});
  builderContent.querySelector('[data-background-next]')?.addEventListener('click',()=>{backgroundSlideIndex=(backgroundSlideIndex+1)%16;renderBuilder();});
  builderContent.querySelector('[data-choose-background]')?.addEventListener('click',()=>{chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);backgroundChosen=true;backgroundSetup=true;renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-generate-background]')?.addEventListener('click',()=>{const generated=getBackgroundCharacteristics(builder.background,builder.alignment);if(generated)Object.assign(builder,generated);renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-generate-name]')?.addEventListener('click',()=>{const names=['Aldren','Brina','Caelan','Darian','Elira','Faelan','Galen','Ilyra','Kael','Liora','Maeron','Neris','Orin','Sylva','Thalen','Vaela'];const surnames=['Valdoria','Piedra Gris','Viento Norte','de la Aurora','Hojaplata','Umbría','del Roble','Río Claro'];builder.name=names[Math.floor(Math.random()*names.length)]+' '+surnames[Math.floor(Math.random()*surnames.length)];renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-open-portrait-gallery]')?.addEventListener('click',()=>{portraitGalleryOpen=true;renderBuilder();});
  builderContent.querySelector('[data-clear-portrait]')?.addEventListener('click',()=>{builder.portrait='';portraitGalleryOpen=false;renderBuilder();saveBuilderDraft();});
  builderContent.querySelectorAll('[data-portrait]').forEach(el=>el.addEventListener('click',()=>{builder.portrait=el.dataset.portrait;portraitGalleryOpen=false;renderBuilder();saveBuilderDraft();}));
  builderContent.querySelector('input[name="portraitFile"]')?.addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')||file.size>8*1024*1024){message.textContent='Selecciona una imagen válida de hasta 8 MB.';message.classList.add('error');return;}const reader=new FileReader();reader.onload=()=>{builder.portrait=String(reader.result);portraitGalleryOpen=false;renderBuilder();saveBuilderDraft();};reader.onerror=()=>{message.textContent='No se pudo leer la imagen.';message.classList.add('error');};reader.readAsDataURL(file);});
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
function checkboxGroup(name,label,options,selected,count){if(!count)return '';return '<p><strong>'+esc(label)+':</strong> elige '+count+'.</p><div class="check-grid">'+options.map(x=>'<label class="check-option"><input type="checkbox" name="'+esc(name)+'" value="'+esc(x)+'" '+(selected.includes(x)?'checked':'')+' '+(!selected.includes(x)&&selected.length>=count?'disabled':'')+'> '+esc(x)+'</label>').join('')+'</div><p class="validation">'+selected.length+' / '+count+' seleccionados</p>';}
const BACKGROUND_GUIDANCE = {
    'Acólito':'Creciste al servicio de un templo, santuario o comunidad religiosa. Aprendiste sus ritos, estudiaste sus enseñanzas y atendiste a quienes buscaban orientación o consuelo. Tu experiencia te ha dado una conexión profunda con las creencias y tradiciones de tu fe.',
    'Animador':'Te ganabas la vida actuando ante públicos: cantando, tocando música, contando historias o realizando proezas. Sabes captar la atención, adaptarte a distintas audiencias y abrirte camino gracias a tu talento escénico. Estás acostumbrado a viajar y a vivir del ingenio.',
    'Artesano':'Aprendiste un oficio y dedicaste años a crear, reparar o perfeccionar objetos. Conoces el valor del trabajo bien hecho, las herramientas y los materiales, y sabes tratar con clientes y otros profesionales. Tu habilidad práctica te permite encontrar soluciones donde otros solo ven problemas.',
    'Campesino':'Tu vida transcurrió entre cultivos, animales y tareas que exigían constancia. Conoces el esfuerzo físico, los ciclos de la naturaleza y la importancia de una comunidad que trabaja unida. Has aprendido a resistir las dificultades y a aprovechar lo que ofrece la tierra.',
    'Charlatán':'Sobreviviste gracias a la labia, el engaño y una identidad cuidadosamente construida. Sabes leer a las personas, improvisar historias convincentes y cambiar de apariencia o actitud cuando la situación lo exige. Para ti, casi cualquier obstáculo puede superarse con una buena mentira.',
    'Comerciante':'Recorriste caminos y mercados negociando mercancías, estableciendo contactos y buscando oportunidades. Sabes reconocer el valor de los bienes, tratar con clientes y evaluar riesgos antes de cerrar un trato. Tu experiencia te ha enseñado que la información y las relaciones pueden valer tanto como el oro.',
    'Criminal':'Te moviste en los bajos fondos, donde la discreción, la rapidez y la confianza se ganan con dificultad. Conoces los códigos de las calles, los métodos para evitar problemas y las personas a las que acudir cuando necesitas algo fuera de la ley. Has aprendido a detectar peligros antes de que sea demasiado tarde.',
    'Ermitaño':'Pasaste largos periodos apartado de la sociedad, dedicado a la contemplación, el estudio o una búsqueda personal. La soledad te enseñó a depender de tus propios recursos y a observar el mundo con otra perspectiva. Regresas a la vida aventurera llevando contigo conocimientos y convicciones poco comunes.',
    'Erudito':'Dedicabas tus días al estudio de textos, teorías y conocimientos transmitidos por generaciones. Te especializaste en comprender el pasado, investigar fenómenos y relacionar ideas que otros consideran inconexas. Tu curiosidad te impulsa a buscar respuestas incluso cuando hacerlo resulta peligroso.',
    'Escriba':'Trabajaste registrando información, copiando documentos y organizando conocimientos para otros. La precisión, la paciencia y la atención al detalle son parte de tu oficio. Sabes encontrar información útil en archivos y reconocer la importancia de una palabra escrita.',
    'Guardia':'Tu trabajo consistía en vigilar personas, edificios o lugares importantes y responder ante cualquier amenaza. Aprendiste a mantener la atención, reconocer comportamientos sospechosos y actuar con rapidez cuando surgía un peligro. La disciplina y la observación forman parte de tu rutina.',
    'Guía':'Conoces rutas, terrenos y señales que pasan inadvertidas para quienes no están acostumbrados a viajar. Has conducido a otros a través de regiones salvajes, encontrando agua, refugio y caminos seguros. Sabes que sobrevivir depende tanto de la preparación como de entender el entorno.',
    'Marinero':'Pasaste buena parte de tu vida a bordo de embarcaciones, enfrentando tormentas, largas travesías y trabajos exigentes. Conoces las tareas de cubierta, la vida en puerto y la camaradería necesaria para mantener una tripulación unida. El mar te enseñó a adaptarte cuando no tienes control sobre las circunstancias.',
    'Noble':'Naciste o fuiste incorporado a una familia de posición e influencia. Recibiste educación, conociste las normas de etiqueta y aprendiste cómo funcionan las alianzas, las herencias y las disputas de poder. Estás familiarizado con los privilegios de tu posición, pero también con las obligaciones y rivalidades que conlleva.',
    'Soldado':'Recibiste entrenamiento militar y formaste parte de una fuerza organizada. Conoces la disciplina, las órdenes, la vida en campaña y la cooperación necesaria para sobrevivir en combate. La experiencia te enseñó a mantenerte firme bajo presión y a confiar en quienes luchan a tu lado.',
    'Vagabundo':'Creciste viajando o viviendo en los márgenes de la sociedad, dependiendo de tu ingenio para encontrar comida y refugio. Aprendiste a pasar desapercibido, reconocer oportunidades y desconfiar de los caminos fáciles. La libertad tiene un precio, y sabes cómo sobrevivir cuando nadie espera ayudarte.'
  };
const CLASS_GUIDANCE = {
    'Bárbaro':'Guerrero feroz que recurre a una furia primitiva para superar sus límites. Combate en primera línea, soporta castigos que derribarían a otros aventureros y convierte su fuerza y resistencia en sus mayores ventajas. Es ideal para quien quiere enfrentarse directamente a los peligros y proteger al grupo mediante pura determinación.',
    'Bardo':'Artista, narrador y portador de magia que encuentra poder en las palabras, la música y la creatividad. Puede inspirar a sus aliados, confundir a sus enemigos y adaptarse a muchas situaciones gracias a una combinación de conjuros, conocimientos y habilidades. Es una clase versátil, especialmente útil cuando el grupo necesita soluciones distintas al combate.',
    'Brujo':'Ha obtenido poderes mágicos mediante un pacto con una entidad sobrenatural, aunque la naturaleza de ese vínculo y sus condiciones pueden variar. Sus dones le permiten lanzar magia singular y desarrollar capacidades vinculadas a su patrón. Es una clase para quien busca un personaje marcado por un acuerdo misterioso y poderes que tienen un origen extraordinario.',
    'Clérigo':'Sirve a una deidad, filosofía o fuerza divina y canaliza ese vínculo en forma de magia sagrada. Puede sanar heridas, proteger a sus compañeros y enfrentarse a sus enemigos con energía divina, además de desempeñar distintos papeles según sus elecciones. Es mucho más que un sanador: puede convertirse en un defensor resistente o en una poderosa figura ofensiva.',
    'Druida':'Guardián de los ciclos naturales que obtiene su magia de la conexión con la naturaleza. Puede invocar fuerzas elementales, controlar el terreno, sanar y, mediante su vínculo con el mundo vivo, adoptar formas animales. Su repertorio le permite adaptarse a los desafíos y actuar como protector, explorador o lanzador de conjuros.',
    'Explorador':'Rastreador y viajero acostumbrado a sobrevivir en territorios salvajes y peligrosos. Combina conocimiento del entorno, percepción, sigilo y técnicas de combate para perseguir amenazas y mantener a salvo a sus compañeros. Puede especializarse en luchar a distancia o cuerpo a cuerpo, y destaca cuando el grupo necesita orientación, vigilancia y supervivencia.',
    'Guerrero':'Combatiente entrenado para dominar una amplia variedad de armas, armaduras y técnicas de combate. Su preparación le permite mantenerse firme en primera línea, proteger espacios importantes y responder con eficacia a distintos enemigos. Es una de las clases más adaptables en batalla y puede orientarse hacia la defensa, la fuerza bruta o la precisión marcial.',
    'Hechicero':'La magia forma parte de su propio ser: puede proceder de un linaje extraordinario, una influencia sobrenatural o un acontecimiento que transformó su esencia. No depende del estudio ni de un pacto para conjurar; aprende a controlar un poder innato que puede alterar y potenciar mediante su talento mágico. Es ideal para quien quiere interpretar a un lanzador de conjuros cuyo poder nace de su interior.',
    'Mago':'Estudioso de los secretos arcanos que obtiene su poder mediante años de investigación, práctica y aprendizaje. Su libro de conjuros le permite reunir una gran variedad de opciones y prepararse para afrontar amenazas muy diferentes. Aunque suele depender del conocimiento y la planificación más que de la resistencia física, su dominio de la magia le ofrece respuestas para casi cualquier desafío.',
    'Monje':'Combatiente ascético que entrena cuerpo y mente hasta convertirlos en instrumentos extraordinarios. Su disciplina le permite moverse con rapidez, golpear con técnicas marciales y canalizar una energía interior para superar sus límites. Destaca por su movilidad y capacidad para entrar y salir del peligro, controlando el ritmo del enfrentamiento.',
    'Paladín':'Guerrero que ha asumido un juramento sagrado y obtiene de él la fuerza para defender sus ideales. Une habilidad con armas y armaduras, resistencia y magia divina, pudiendo proteger a sus aliados y castigar a quienes considera una amenaza. Sus decisiones y su juramento definen tanto sus poderes como el compromiso que guía al personaje.',
    'Pícaro':'Especialista en sigilo, precisión y aprovechamiento de cualquier ventaja. Confía en su astucia, reflejos y amplio repertorio de habilidades para infiltrarse, descubrir secretos, desactivar peligros y atacar en el momento oportuno. No necesita imponerse por fuerza: observa, prepara el terreno y convierte una pequeña oportunidad en un golpe decisivo.'
  };

const CLASS_EMBLEMS = {
    'Bárbaro':'06','Bardo':'03','Brujo':'02','Clérigo':'07','Druida':'08','Explorador':'12',
    'Guerrero':'09','Hechicero':'01','Mago':'04','Monje':'10','Paladín':'11','Pícaro':'05'
  };

const CLASS_PLAYSTYLE = {
    'Bárbaro':'Fuerza bruta · Resistencia · Combate cuerpo a cuerpo',
    'Bardo':'Apoyo · Versatilidad · Magia e inspiración',
    'Brujo':'Magia de pacto · Poder sobrenatural · Recursos limitados',
    'Clérigo':'Magia divina · Curación y apoyo · Combate',
    'Druida':'Magia natural · Transformación · Adaptabilidad',
    'Explorador':'Exploración · Rastreo · Combate a distancia',
    'Guerrero':'Dominio de armas · Defensa · Adaptabilidad táctica',
    'Hechicero':'Magia innata · Poder concentrado · Metamagia',
    'Mago':'Estudio arcano · Variedad de conjuros · Preparación',
    'Monje':'Movilidad · Artes marciales · Disciplina',
    'Paladín':'Defensa · Juramentos · Poder sagrado',
    'Pícaro':'Sigilo · Precisión · Habilidades y pericia'
  };

const CLASS_HIT_DIE = {'Bárbaro':12,'Guerrero':10,'Paladín':10,'Explorador':10,'Bardo':8,'Brujo':8,'Clérigo':8,'Druida':8,'Hechicero':6,'Mago':6,'Monje':8,'Pícaro':8};

const CLASS_SAVES = {
    'Bárbaro':'Fuerza y Constitución','Bardo':'Destreza y Carisma','Brujo':'Sabiduría y Carisma',
    'Clérigo':'Sabiduría y Carisma','Druida':'Inteligencia y Sabiduría','Explorador':'Fuerza y Destreza',
    'Guerrero':'Fuerza y Constitución','Hechicero':'Constitución y Carisma','Mago':'Inteligencia y Sabiduría',
    'Monje':'Fuerza y Destreza','Paladín':'Sabiduría y Carisma','Pícaro':'Destreza e Inteligencia'
  };

const CLASS_PRIMARY = {'Bárbaro':'Fuerza','Bardo':'Carisma','Brujo':'Carisma','Clérigo':'Sabiduría','Druida':'Sabiduría','Explorador':'Destreza o Sabiduría','Guerrero':'Fuerza o Destreza','Hechicero':'Carisma','Mago':'Inteligencia','Monje':'Destreza y Sabiduría','Paladín':'Fuerza y Carisma','Pícaro':'Destreza'};

function featChoicesFor(feat){if(feat==='Habilidoso')return [...FEAT_SKILLS,...FEAT_GEAR_CHOICES];if(feat==='Fabricante')return FEAT_ARTISAN_TOOLS;if(feat==='Músico')return FEAT_INSTRUMENTS;return [];}
function featBlocked(source){const bg=BACKGROUNDS[builder.background],fixedTools=CLASS_TOOL_RULES[builder.className]?.fixed||[],backgroundTool=backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool;return source==='background'?[...bg.skills,builder.speciesSkill,...builder.speciesFeatChoices,backgroundTool,...builder.classSkills,...builder.classToolsChoices,...fixedTools]:[...bg.skills,builder.speciesSkill,backgroundTool,...builder.backgroundFeatChoices,...builder.classSkills,...builder.classToolsChoices,...fixedTools];}
function handleBuilderChange(event) {
  const el=event.target;
  if(el.name==='nameGender') {nameGender=el.value;}
  else if(el.name==='classSpellSelectionMode') {\n    builder.classSpellSelectionMode=el.value;\n    if(el.value==='suggested') applySuggestedClassSpells();\n  } else if(['classCantrips','classSpells','wizardSpellbook','warlockTomeCantrips','warlockTomeRituals','languages'].includes(el.name)) {
    builder[el.name]=[...builderContent.querySelectorAll('input[name="'+el.name+'"]:checked')].map(x=>x.value);
    const bonus=(builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista');const count=el.name==='classCantrips'?(CLASS_SPELL_COUNTS[builder.className]?.cantrips||0)+(bonus?1:0):el.name==='classSpells'?(CLASS_SPELL_COUNTS[builder.className]?.spells||0):el.name==='wizardSpellbook'?(CLASS_SPELL_COUNTS[builder.className]?.spellbook||0):el.name==='warlockTomeCantrips'?3:el.name==='languages'?2:2;
    builder[el.name]=builder[el.name].slice(0,count);
  } else if(/^backgroundFeatMagicCantrips$|^speciesFeatMagicCantrips$/.test(el.name)) {
    const source=el.name.startsWith('background')?'background':'species';
    builder[source+'Magic'].cantrips=[...builderContent.querySelectorAll('input[name="'+el.name+'"]:checked')].map(x=>x.value).slice(0,2);
  } else if(/^backgroundFeatMagicSpell$|^speciesFeatMagicSpell$/.test(el.name)) {
    const source=el.name.startsWith('background')?'background':'species';builder[source+'Magic'].spell=el.value;
  } else if(/^backgroundFeatMagicAbility$|^speciesFeatMagicAbility$/.test(el.name)) {
    const source=el.name.startsWith('background')?'background':'species';builder[source+'Magic'].ability=el.value;
  } else if(el.name==='classSkills') {
    builder.classSkills=[...builderContent.querySelectorAll('input[name="classSkills"]:checked')].map(x=>x.value);
  } else if(el.name==='weaponMasteries') {
    builder.weaponMasteries=[...builderContent.querySelectorAll('input[name="weaponMasteries"]:checked')].map(x=>x.value).slice(0,builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0);
  } else if(el.name==='classToolsChoices') {
    builder.classToolsChoices=[...builderContent.querySelectorAll('input[name="classToolsChoices"]:checked')].map(x=>x.value).slice(0,CLASS_TOOL_RULES[builder.className]?.count||0);
  } else if(el.name==='classExpertise') {
    builder.classExpertise=[...builderContent.querySelectorAll('input[name="classExpertise"]:checked')].map(x=>x.value).slice(0,2);
  } else if(/^backgroundFeatChoice[0-2]$/.test(el.name)) {
    const index=Number(el.name.slice(-1));builder.backgroundFeatChoices[index]=el.value;builder.backgroundFeatChoices=builder.backgroundFeatChoices.filter(Boolean);
  } else if(/^speciesFeatChoice[0-2]$/.test(el.name)) {
    const index=Number(el.name.slice(-1));builder.speciesFeatChoices[index]=el.value;builder.speciesFeatChoices=builder.speciesFeatChoices.filter(Boolean);
  } else if(el.dataset.ability) {
    const ability=el.dataset.ability,value=Number(el.value);
    if(builder.abilityMethod==='free')builder.abilities[ability]=Math.max(1,Math.min(20,Number.isFinite(value)?value:1));
    else {const other=ABILITIES.find(a=>a!==ability&&builder.abilities[a]===value);if(other){const old=builder.abilities[ability];builder.abilities[ability]=value;builder.abilities[other]=old;}}
  } else if(el.name==='abilityMethod') {
    builder.abilityMethod=el.value;
    if(el.value==='standard') applyStandard();
    if(el.value==='pointBuy') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,8]));
    if(el.value==='roll') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,0]));
  } else if(el.name==='bardStartingInstrument') {
    builder.bardStartingInstrument=el.value;
  } else if(el.name==='className') {
    builder.className=el.value;builder.bardStartingInstrument='';builder.classSpellSelectionMode='manual';builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.classSpellSelectionMode='manual';builder.classCantrips=[];builder.classSpells=[];builder.wizardSpellbook=[];builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];builder.rogueLanguage='';builder.weaponMasteries=[];builder.classSpecialChoice=(CLASS_SPECIALS[el.value]?.options||[]).length===1?CLASS_SPECIALS[el.value].options[0]:'';builder.classEquipmentChoice='A';if(builder.abilityMethod==='standard')applyStandard();
  } else if(el.name==='background') {
    builder.background=el.value;builder.backgroundMagic={cantrips:[],spell:'',ability:'Inteligencia'};builder.classSkills=builder.classSkills.filter(skill=>!BACKGROUNDS[el.value].skills.includes(skill));builder.classToolsChoices=[];builder.classExpertise=[];builder.backgroundFeatChoices=[];builder.speciesFeatChoices=[];builder.backgroundToolChoice='';builder.increaseA=BACKGROUNDS[el.value].abilities[0];builder.increaseB=BACKGROUNDS[el.value].abilities[1];builder.increaseC=BACKGROUNDS[el.value].abilities[2];
  } else if(el.name==='species') {
    builder.species=el.value;builder.speciesMagic={cantrips:[],spell:'',ability:'Inteligencia'};builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.speciesFeatChoices=[];builder.speciesChoice='';builder.speciesSkill='';if(el.value==='Humano')builder.speciesExtraFeat='Habilidoso';builder.speciesSize='';builder.speciesMagicAbility='';
  } else if(el.name==='increaseMode') {
    builder.increaseMode=el.value;const allowed=BACKGROUNDS[builder.background].abilities;builder.increaseA=allowed[0];builder.increaseB=allowed[1];builder.increaseC=allowed[2];
  } else if(el.name==='speciesSkill') {
    builder.speciesSkill=el.value;builder.classSkills=builder.classSkills.filter(skill=>skill!==el.value);
  } else if(el.name) {builder[el.name]=el.type==='number'?Number(el.value):el.value;if(el.name==='speciesExtraFeat'){builder.speciesFeatChoices=[];builder.speciesMagic={cantrips:[],spell:'',ability:'Inteligencia'};}if(el.name==='classSpecialChoice'){builder.classSpecialChoice=el.value;if(builder.classSpellSelectionMode==='suggested')applySuggestedClassSpells();if(el.value!=='Pacto del grimorio'){builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];}}if(el.name==='rogueLanguage')builder.rogueLanguage=el.value;
  if(el.name==='backgroundEquipmentChoice')builder.backgroundEquipmentChoice=el.value;
  if(el.name==='classEquipmentChoice')builder.classEquipmentChoice=el.value;}
  message.textContent='';renderBuilder();saveBuilderDraft();
}
function applySuggestedClassSpells() {
  const suggested=SUGGESTED_CLASS_SPELLS[builder.className];
  if(!suggested)return;
  const extra=(builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista');
  builder.classCantrips=[...suggested.cantrips];
  if(extra&&suggested.extraCantrip&&!builder.classCantrips.includes(suggested.extraCantrip))builder.classCantrips.push(suggested.extraCantrip);
  builder.classSpells=[...suggested.spells];
  builder.wizardSpellbook=builder.className==='Mago'?[...(suggested.spellbook||[])]:[];
}
function applyStandard() {
  const priority=PRIORITY[builder.className]||PRIORITY.Guerrero;
  builder.abilities=Object.fromEntries(priority.map((ability,index)=>[ability,STANDARD[index]]));
}
function validateBuilder() {
  const errors=[];
  const validClass=CLASSES.includes(builder.className);
  const validSpecies=SPECIES.includes(builder.species);
  const validBackground=Object.hasOwn(BACKGROUNDS,builder.background);
  if(!validClass||!validSpecies||!validBackground){
    errors.push('Selecciona una clase, especie y trasfondo válidos.');
    return {errors,adjusted:{...builder.abilities}};
  }
  const bg=BACKGROUNDS[builder.background],cls=CLASS_SKILLS[builder.className];
  if(!builder.name.trim())errors.push('Escribe el nombre del personaje.');
  if((SPECIES_CHOICES[builder.species]||[]).length&&!SPECIES_CHOICES[builder.species].includes(builder.speciesChoice))errors.push('Selecciona el linaje o legado de especie.');
  if(SPECIES_RULES[builder.species]?.size&&!SPECIES_SIZES.includes(builder.speciesSize))errors.push('Selecciona el tamaño de la especie.');
  if(SPECIES_RULES[builder.species]?.magicAbility&&!MAGIC_ABILITIES.includes(builder.speciesMagicAbility))errors.push('Selecciona la aptitud mágica del linaje.');
  if(builder.species==='Elfo'&&(!['Percepción','Perspicacia','Supervivencia'].includes(builder.speciesSkill)||bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].includes(builder.speciesSkill)))errors.push('Elige una habilidad permitida por Elfo que no repita una competencia del trasfondo o una dote.');
  if(builder.species==='Humano'&&(!builder.speciesSkill||!STANDARD_SKILLS.includes(builder.speciesSkill)||bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].includes(builder.speciesSkill)))errors.push('Elige una habilidad adicional de Humano que no repita una competencia del trasfondo o una dote.');
  if(builder.species==='Humano'&&(!ORIGIN_FEATS.includes(builder.speciesExtraFeat)||builder.speciesExtraFeat===bg.feat))errors.push('La dote adicional de Humano debe ser válida y distinta de la dote del trasfondo.');
  if(!validFeatChoices(bg.feat,builder.backgroundFeatChoices,'background'))errors.push('Completa las tres elecciones de la dote del trasfondo sin repetir competencias o herramientas.');
  if(builder.species==='Humano'&&!validFeatChoices(builder.speciesExtraFeat,builder.speciesFeatChoices,'species'))errors.push('Completa las tres elecciones de la dote adicional humana sin duplicados.');
  const requiredMasteries=builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0;
  const allowedMasteries=WEAPON_MASTERY_OPTIONS.filter(w=>builder.className==='Bárbaro'?!['Arco corto','Arco largo','Ballesta de mano','Ballesta pesada','Ballesta ligera','Cerbatana','Honda','Mosquete','Pistola','Dardo'].includes(w):builder.className==='Pícaro'?['Bastón','Daga','Garrote','Garrote grande','Hacha de mano','Hoz','Jabalina','Lanza','Martillo ligero','Maza','Arco corto','Ballesta ligera','Dardo','Honda','Cimitarra','Espada corta','Estoque','Látigo','Ballesta de mano'].includes(w):true);
  if(builder.weaponMasteries.length!==requiredMasteries||new Set(builder.weaponMasteries).size!==requiredMasteries||!builder.weaponMasteries.every(w=>allowedMasteries.includes(w)))errors.push('Selecciona el número requerido de maestrías con armas permitidas para tu clase.');
  if(CLASS_SPECIALS[builder.className]?.options.length&&!CLASS_SPECIALS[builder.className].options.includes(builder.classSpecialChoice))errors.push('Selecciona la aptitud especial de clase.');
  const spellCounts=CLASS_SPELL_COUNTS[builder.className]||null,spellList=CLASS_SPELL_LISTS[builder.className]||null;
  if(spellCounts){
    const requiredCantrips=spellCounts.cantrips+((builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista')?1:0);\n    if(builder.classCantrips.length!==requiredCantrips||new Set(builder.classCantrips).size!==requiredCantrips||!builder.classCantrips.every(x=>spellList.cantrips.includes(x)))errors.push('Elige la cantidad correcta de trucos de clase.');
    if(builder.classSpells.length!==spellCounts.spells||new Set(builder.classSpells).size!==spellCounts.spells)errors.push('Elige la cantidad correcta de conjuros iniciales.');
    if(builder.className==='Mago'&&(builder.wizardSpellbook.length!==spellCounts.spellbook||new Set(builder.wizardSpellbook).size!==spellCounts.spellbook||!builder.wizardSpellbook.every(x=>spellList.level1.includes(x))||!builder.classSpells.every(x=>builder.wizardSpellbook.includes(x))))errors.push('El libro del Mago debe contener seis conjuros y los cuatro preparados deben pertenecer al libro.');
    else if(builder.className!=='Mago'&&!builder.classSpells.every(x=>spellList.level1.includes(x)))errors.push('Hay conjuros de clase que no pertenecen a su lista.');
  } else if(builder.classCantrips.length||builder.classSpells.length||builder.wizardSpellbook.length)errors.push('Esta clase no tiene elecciones de conjuros iniciales.');
  if(builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto del grimorio'&&(builder.warlockTomeCantrips.length!==3||new Set(builder.warlockTomeCantrips).size!==3||!builder.warlockTomeCantrips.every(x=>WARLOCK_TOME_CANTRIPS.includes(x)&&!builder.classCantrips.includes(x))||builder.warlockTomeRituals.length!==2||new Set(builder.warlockTomeRituals).size!==2||!builder.warlockTomeRituals.every(x=>WARLOCK_TOME_RITUALS.includes(x)&&!builder.classSpells.includes(x))))errors.push('El Pacto del grimorio requiere tres trucos y dos conjuros rituales.');
  if(builder.className!=='Brujo'&&(builder.warlockTomeCantrips.length||builder.warlockTomeRituals.length))errors.push('Las elecciones del grimorio solo corresponden al Pacto del grimorio del Brujo.');
  if(builder.languages.length!==2||new Set(builder.languages).size!==2||!builder.languages.every(x=>STANDARD_LANGUAGES.includes(x)))errors.push('Selecciona exactamente dos idiomas adicionales distintos.');
  if(builder.className==='Pícaro'&&(!BUILDER_LANGUAGES.includes(builder.rogueLanguage)||builder.rogueLanguage==='Jerga de ladrones'||builder.languages.includes(builder.rogueLanguage)))errors.push('Selecciona un idioma adicional de Pícaro que no esté repetido.');
  if(builder.className!=='Pícaro'&&builder.rogueLanguage)errors.push('El idioma adicional corresponde a la clase Pícaro.');
  if(!['Legal bueno','Neutral bueno','Caótico bueno','Legal neutral','Neutral','Caótico neutral','Legal malvado','Neutral malvado','Caótico malvado'].includes(builder.alignment))errors.push('Selecciona un alineamiento válido.');
   if(!['A','B'].includes(builder.backgroundEquipmentChoice))errors.push('Selecciona el equipo del trasfondo.');
  if(!['A','B',...(builder.className==='Guerrero'?['C']:[])].includes(builder.classEquipmentChoice))errors.push('Selecciona el equipo inicial de clase.');
  if(builder.speciesSkill&&(bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].some(choice=>STANDARD_SKILLS.includes(choice)&&choice===builder.speciesSkill)))errors.push('La habilidad de especie no puede repetir una competencia del trasfondo o de una dote.');
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));
  if(builder.classSkills.length!==cls.count||new Set(builder.classSkills).size!==cls.count||!builder.classSkills.every(s=>cls.options.includes(s)&&!bg.skills.includes(s)&&s!==builder.speciesSkill&&!featSkills.includes(s)))errors.push('Elige exactamente '+cls.count+' habilidades de clase permitidas, sin duplicar las del trasfondo, especie o dotes.');
  const toolRule=CLASS_TOOL_RULES[builder.className]||{fixed:[],count:0,options:[]};
  const blockedTools=[...(CLASS_TOOL_RULES[builder.className]?.fixed||[]),backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool,...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>FEAT_GEAR_CHOICES.includes(x));
  if(builder.classToolsChoices.length!==toolRule.count||new Set(builder.classToolsChoices).size!==toolRule.count||!builder.classToolsChoices.every(t=>toolRule.options.includes(t)&&!blockedTools.includes(t)))errors.push('Completa las competencias con herramientas de clase sin repetir herramientas del trasfondo o de las dotes.');
  const eligibleSkills=[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))];
  if(builder.className==='Pícaro'&&(builder.classExpertise.length!==2||new Set(builder.classExpertise).size!==2||!builder.classExpertise.every(x=>eligibleSkills.includes(x))))errors.push('Elige dos pericias entre las habilidades en las que ya tienes competencia.');
  if(backgroundNeedsTool(builder.background)&&!backgroundToolOptionsForRender(builder.background).includes(builder.backgroundToolChoice))errors.push('Selecciona una herramienta válida entre las opciones del trasfondo.');
  if(builder.abilityMethod==='pointBuy'&&(pointCost()!==27||Object.values(builder.abilities).some(v=>v<8||v>15)))errors.push('La compra de puntos debe sumar exactamente 27 puntos y usar valores de 8 a 15.');
  if(builder.abilityMethod==='standard'&&ABILITIES.some(a=>!STANDARD.includes(builder.abilities[a])||STANDARD.filter(v=>v===builder.abilities[a]).length!==1))errors.push('El arreglo estándar debe usar cada puntuación una sola vez.');
  if(builder.abilityMethod==='roll'&&ABILITIES.some(a=>!Number.isInteger(builder.abilities[a])||builder.abilities[a]<3||builder.abilities[a]>18||!Array.isArray(rolled[a])||rolled[a].length!==4||!rolled[a].every(value=>Number.isInteger(value)&&value>=1&&value<=6)||JSON.stringify(rolled[a])!==JSON.stringify([...rolled[a]].sort((x,y)=>x-y))||rolled[a].slice(1).reduce((sum,value)=>sum+value,0)!==builder.abilities[a]))errors.push('Debes tirar los dados para las seis características y conservar el resultado válido de cada tirada.');
  if(builder.abilityMethod==='free'&&ABILITIES.some(a=>!Number.isInteger(builder.abilities[a])||builder.abilities[a]<1||builder.abilities[a]>20))errors.push('La asignación libre requiere valores enteros entre 1 y 20 para las seis características.');
  const increases=builder.increaseMode==='two'?[builder.increaseA,builder.increaseB]:[builder.increaseA,builder.increaseB,builder.increaseC];
  if(!['two','three'].includes(builder.increaseMode)||new Set(increases).size!==increases.length||!increases.every(a=>bg.abilities.includes(a)))errors.push('Los aumentos deben ser distintos y estar permitidos por el trasfondo.');
  const adjusted={...builder.abilities};if(builder.increaseMode==='two'){adjusted[builder.increaseA]+=2;adjusted[builder.increaseB]+=1;}else for(const a of increases)adjusted[a]+=1;
  if(ABILITIES.some(a=>adjusted[a]>20))errors.push('Los aumentos no pueden elevar una característica por encima de 20.');
  return {errors,adjusted};
}
function validFeatChoices(feat,choices,source){if(feat.startsWith('Iniciado en la magia')){const spellClass=feat.match(/\(([^)]+)\)/)?.[1]||'',list=CLASS_SPELL_LISTS[spellClass],magic=builder[source+'Magic'];return !!list&&magic.cantrips.length===2&&new Set(magic.cantrips).size===2&&magic.cantrips.every(x=>list.cantrips.includes(x))&&list.level1.includes(magic.spell)&&MAGIC_ABILITIES.includes(magic.ability)&&choices.length===0;}const opts=featChoicesFor(feat);if(!opts.length)return choices.length===0;const blocked=featBlocked(source);return choices.length===3&&new Set(choices).size===3&&choices.every(c=>opts.includes(c)&&!blocked.includes(c));}
function backgroundToolOptionsForRender(name){
 if(name==='Animador')return FEAT_INSTRUMENTS;
 if(name==='Artesano')return FEAT_ARTISAN_TOOLS.filter(tool=>!['Suministros de alquimista','Suministros de cervecero','Suministros de calígrafo','Suministros de pintor','Útiles de cocinero'].includes(tool));
 if(['Guardia','Noble','Soldado'].includes(name))return ['Ajedrez dragón','Apuesta de los tres dragones','Dados','Naipes'];
 return [];
}
function backgroundNeedsTool(name){return backgroundToolOptionsForRender(name).length>0;}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const data=new FormData(form);
  builder.name=String(data.get('name')||builder.name).trim();
  builder.player=String(data.get('player')||'').trim();
  for(const key of ['concept','appearance','personality','ideals','bonds','flaws','age','height']) builder[key]=String(data.get(key)||'').trim();
  builder.alignment=String(data.get('alignment')||builder.alignment);
  const {errors,adjusted}=validateBuilder();
  if(errors.length){builderStep=builderStepForError(errors[0]);message.textContent=errors.join(' ');message.classList.add('error');renderBuilder();return;}
  const bg=BACKGROUNDS[builder.background];
  const record={
    name:builder.name,startingEquipment:getSelectedStartingEquipment().items,startingCurrencyGold:getSelectedStartingEquipment().currencyGold,portrait:builder.portrait,age:builder.age,height:builder.height,appearance:builder.appearance,personality:builder.personality,ideals:builder.ideals,bonds:builder.bonds,flaws:builder.flaws,species:builder.species,speciesChoice:builder.speciesChoice,backgroundFeatChoices:builder.backgroundFeatChoices,speciesFeatChoices:builder.speciesFeatChoices,classSpecialChoice:builder.classSpecialChoice,classEquipmentChoice:builder.classEquipmentChoice,weaponMasteries:builder.weaponMasteries,speciesSize:SPECIES_RULES[builder.species]?.size?builder.speciesSize:'',speciesMagicAbility:SPECIES_RULES[builder.species]?.magicAbility?builder.speciesMagicAbility:'',speciesTraits:SPECIES_RULES[builder.species]?.traits||'',
    speciesSkill:builder.speciesSkill,speciesExtraFeat:builder.species==='Humano'?builder.speciesExtraFeat:'',
    classToolsChoices:builder.classToolsChoices,classExpertise:builder.classExpertise,bardStartingInstrument:builder.className==='Bardo'&&builder.classToolsChoices.length?builder.classToolsChoices[0]:'',
    classSpellSelectionMode:builder.classSpellSelectionMode,classCantrips:builder.classCantrips,classSpells:builder.classSpells,wizardSpellbook:builder.wizardSpellbook,
    warlockTomeCantrips:builder.warlockTomeCantrips,warlockTomeRituals:builder.warlockTomeRituals,rogueLanguage:builder.rogueLanguage,languages:builder.languages,backgroundEquipmentChoice:builder.backgroundEquipmentChoice,backgroundEquipment:builder.backgroundEquipmentChoice==='B'?'50 po':(BACKGROUND_EQUIPMENT[builder.background]||''),
    backgroundMagic:builder.backgroundMagic,speciesMagic:builder.species==='Humano'?builder.speciesMagic:null,
    toolProficiencies:[...new Set([...(CLASS_TOOL_RULES[builder.className]?.fixed||[]),...builder.classToolsChoices,...builder.backgroundFeatChoices.filter(x=>FEAT_GEAR_CHOICES.includes(x)),...(builder.species==='Humano'?builder.speciesFeatChoices.filter(x=>FEAT_GEAR_CHOICES.includes(x)):[]),backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool].filter(x=>FEAT_GEAR_CHOICES.includes(x)))],
    armorProficiencies:builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'?'Armaduras ligeras, medias y pesadas; escudos':builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armaduras ligeras y medias; escudos':CLASS_ARMOR_PROFICIENCIES[builder.className],
    weaponProficiencies:builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'||builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armas sencillas y marciales':CLASS_WEAPON_PROFICIENCIES[builder.className],
    savingThrowProficiencies:CLASS_SAVING_THROW_PROFICIENCIES[builder.className]||[],
    characterClass:builder.className,background:builder.background,backgroundFeat:bg.feat,
    backgroundSkills:bg.skills,classSkills:builder.classSkills,classEquipment:builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'',backgroundTool:bg.tool,backgroundToolChoice:builder.backgroundToolChoice,
    level:1,alignment:builder.alignment,abilityMethod:builder.abilityMethod,
    abilities:adjusted,baseAbilities:{...builder.abilities},abilityIncreases:{mode:builder.increaseMode,choices:builder.increaseMode==='two'?[builder.increaseA,builder.increaseB]:[builder.increaseA,builder.increaseB,builder.increaseC]},
    skills:[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))],
    skillExpertise:builder.classExpertise,
    createdWith:'characters-html-builder-v1'
  };
  try { await CharacterStorageHTML.save(record);localStorage.removeItem(DRAFT_KEY);message.classList.remove('error');message.textContent='Personaje validado y guardado en la biblioteca HTML independiente.';await renderLibrary();setTimeout(()=>showView('library'),500); }
  catch(error){message.textContent='No se pudo guardar: '+error.message;}
});
renderLibrary();applyStandard();renderBuilder();
