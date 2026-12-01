import { CharacterStorageHTML } from './storage.js';
import { loadCatalog } from './data-catalog.js';
import { CLASSES, SPECIES, SPECIES_CHOICES, BACKGROUNDS, ABILITIES, STANDARD, PRIORITY, POINT_COST, CLASS_SKILLS, STANDARD_SKILLS, SPECIES_RULES, SPECIES_SIZES, MAGIC_ABILITIES, ORIGIN_FEATS, FEAT_SKILLS, FEAT_ARTISAN_TOOLS, FEAT_INSTRUMENTS, FEAT_GEAR_CHOICES, CLASS_SPECIALS, CLASS_EQUIPMENT, WEAPON_MASTERY_OPTIONS, CLASS_TOOL_RULES, CLASS_ARMOR_PROFICIENCIES, CLASS_WEAPON_PROFICIENCIES, CLASS_SAVING_THROW_PROFICIENCIES, CLASS_SPELL_LISTS, CLASS_SPELL_COUNTS, SUGGESTED_CLASS_SPELLS, WARLOCK_TOME_RITUALS, BUILDER_LANGUAGES, STANDARD_LANGUAGES, BACKGROUND_EQUIPMENT } from './builder-data.js';
import { getBackgroundCharacteristics } from './background-characteristics.js';

const views = ['library','builder','character','progress'];
let activeCharacter = null;
let inventorySearch = '';
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');
const builderContent = document.querySelector('#builder-content');
const freshBuilder = () => ({
  name:'', player:'', portrait:'', age:'', height:'', appearance:'', personality:'', ideals:'', bonds:'', flaws:'', species:'Humano', speciesChoice:'', speciesSize:'Mediano', speciesMagicAbility:'Inteligencia', speciesSkill:'', speciesExtraFeat:'Habilidoso',
  className:'Guerrero', background:'Soldado', backgroundToolChoice:'', bardStartingInstrument:'', backgroundEquipmentChoice:'A', languages:[], abilityMethod:'standard',
  abilities:{Fuerza:15,Destreza:14,Constitución:13,Inteligencia:12,Sabiduría:10,Carisma:8},
  increaseMode:'two', increaseA:'Fuerza', increaseB:'Destreza', increaseC:'Constitución',
  classSkills:[], classToolsChoices:[], classExpertise:[], backgroundFeatChoices:[], speciesFeatChoices:[], backgroundMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, speciesMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, classSpellSelectionMode:'manual', classCantrips:[], classSpells:[], wizardSpellbook:[], warlockTomeCantrips:[], warlockTomeRituals:[], rogueLanguage:'', classSpecialChoice:'', classEquipmentChoice:'A', weaponMasteries:[], level:1, alignment:'Neutral', concept:''
});
let equipmentCatalog=[];
let equipmentCatalogStatus='Cargando catálogo de equipo…';
let builder = freshBuilder();
loadCatalog('items').then(rows=>{equipmentCatalog=rows;equipmentCatalogStatus='Catálogo de equipo disponible.';renderBuilder();}).catch(error=>{equipmentCatalogStatus='No se pudo cargar el catálogo de equipo: '+error.message;});
let rolled = {};
const DRAFT_KEY='dm-station-html-builder-draft-v1';
try { const saved=JSON.parse(localStorage.getItem(DRAFT_KEY)||'null'); if(saved&&saved.version===1&&saved.data&&typeof saved.data==='object') builder={...builder,...saved.data}; } catch {}
let draftSaveTimer;
function saveBuilderDraft(){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify({version:1,data:builder,rolled}));}catch{}},250);}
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
 const classTools=builder.className==='Monje'?builder.classToolsChoices:builder.className==='Bardo'?[builder.bardStartingInstrument].filter(Boolean):[];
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
      const open=document.createElement('button');open.type='button';open.className='primary';open.textContent='Abrir ficha';
      open.addEventListener('click',()=>openCharacter(character));
      const remove=document.createElement('button');remove.type='button';remove.className='delete-button';remove.textContent='Eliminar personaje';
      remove.addEventListener('click',async()=>{if(!confirm('¿Eliminar este personaje experimental?'))return;await CharacterStorageHTML.remove(character.id);await renderLibrary();});
      actions.append(open,remove);card.append(title,details,concept,actions);list.append(card);
    }
  } catch(error) { const box=document.createElement('div');box.className='empty-state';box.textContent='Error al abrir la biblioteca: '+error.message;list.replaceChildren(box); }
}
function buildStartingInventory(items=[]) {
  const merged=new Map();
  for(const item of items){
    const key=normalizeEquipmentName(item.name);
    if(!key)continue;
    const current=merged.get(key);
    if(current){current.quantity+=Math.max(1,Number(item.quantity)||1);current.source=[...new Set([...(current.source||'').split(' / '),item.source].filter(Boolean))].join(' / ');}
    else merged.set(key,{...item,id:key,quantity:Math.max(1,Number(item.quantity)||1)});
  }
  return [...merged.values()];
}
function characterInventory(character) {
  if (Array.isArray(character.inventory)) return character.inventory;
  return buildStartingInventory(character.startingEquipment || []);
}
function catalogItemFor(item) {
  return equipmentCatalog.find(entry=>normalizeEquipmentName(entry.name)===normalizeEquipmentName(item.catalogId||item.name))||null;
}
function ensureEquipmentState(character) {
  if(character.equipmentState&&typeof character.equipmentState==='object')return character.equipmentState;
  const inventory=characterInventory(character);
  const armor=inventory.find(item=>{const entry=catalogItemFor(item);return entry?.type==='Armadura'&&typeof entry.armorBase==='number';});
  character.equipmentState={weapons:[],armor:armor?.name||'',shield:''};
  return character.equipmentState;
}
const HTML_WEAPON_PROFILES = {
  'Garrote':{damage:'1d4',damageType:'contundente',category:'simple',ability:'strength',properties:'Ligera'},
  'Daga':{damage:'1d4',damageType:'perforante',category:'simple',ability:'finesse',properties:'Sutil, ligera, arrojadiza (6/18 m)'},
  'Garrote grande':{damage:'1d8',damageType:'contundente',category:'simple',ability:'strength',properties:'A dos manos'},
  'Hacha de mano':{damage:'1d6',damageType:'cortante',category:'simple',ability:'strength',properties:'Ligera, arrojadiza (6/18 m)'},
  'Jabalina':{damage:'1d6',damageType:'perforante',category:'simple',ability:'strength',properties:'Arrojadiza (9/36 m)'},
  'Martillo ligero':{damage:'1d4',damageType:'contundente',category:'simple',ability:'strength',properties:'Ligera, arrojadiza (6/18 m)'},
  'Maza':{damage:'1d6',damageType:'contundente',category:'simple',ability:'strength',properties:'—'},
  'Bastón':{damage:'1d6',damageType:'contundente',category:'simple',ability:'strength',properties:'Versátil (1d8)'},
  'Hoz':{damage:'1d4',damageType:'cortante',category:'simple',ability:'strength',properties:'Ligera'},
  'Lanza':{damage:'1d6',damageType:'perforante',category:'simple',ability:'strength',properties:'Arrojadiza (6/18 m), versátil (1d8)'},
  'Dardo':{damage:'1d4',damageType:'perforante',category:'simple',ability:'finesse',properties:'Arrojadiza (6/18 m)'},
  'Arco corto':{damage:'1d6',damageType:'perforante',category:'simple',ability:'dexterity',properties:'Munición (24/96 m), a dos manos'},
  'Ballesta ligera':{damage:'1d8',damageType:'perforante',category:'simple',ability:'dexterity',properties:'Munición (24/96 m), carga, a dos manos'},
  'Honda':{damage:'1d4',damageType:'contundente',category:'simple',ability:'dexterity',properties:'Munición (9/36 m)'},
  'Hacha de guerra':{damage:'1d8',damageType:'cortante',category:'martial',ability:'strength',properties:'Versátil (1d10)'},
  'Mangual':{damage:'1d8',damageType:'contundente',category:'martial',ability:'strength',properties:'—'},
  'Alabarda':{damage:'1d10',damageType:'cortante',category:'martial',ability:'strength',properties:'Pesada, alcance, a dos manos'},
  'Hacha a dos manos':{damage:'1d12',damageType:'cortante',category:'martial',ability:'strength',properties:'Pesada, a dos manos'},
  'Espadón':{damage:'2d6',damageType:'cortante',category:'martial',ability:'strength',properties:'Pesada, a dos manos'},
  'Guja':{damage:'1d10',damageType:'cortante',category:'martial',ability:'strength',properties:'Pesada, alcance, a dos manos'},
  'Lanza de caballería':{damage:'1d10',damageType:'perforante',category:'martial',ability:'strength',properties:'Alcance, especial'},
  'Espada larga':{damage:'1d8',damageType:'cortante',category:'martial',ability:'strength',properties:'Versátil (1d10)'},
  'Maza a dos manos':{damage:'2d6',damageType:'contundente',category:'martial',ability:'strength',properties:'Pesada, a dos manos'},
  'Lucero del alba':{damage:'1d8',damageType:'perforante',category:'martial',ability:'strength',properties:'—'},
  'Pica':{damage:'1d10',damageType:'perforante',category:'martial',ability:'strength',properties:'Pesada, alcance, a dos manos'},
  'Estoque':{damage:'1d8',damageType:'perforante',category:'martial',ability:'finesse',properties:'Sutil'},
  'Cimitarra':{damage:'1d6',damageType:'cortante',category:'martial',ability:'finesse',properties:'Sutil, ligera'},
  'Espada corta':{damage:'1d6',damageType:'perforante',category:'martial',ability:'finesse',properties:'Sutil, ligera'},
  'Tridente':{damage:'1d8',damageType:'perforante',category:'martial',ability:'strength',properties:'Arrojadiza (6/18 m), versátil (1d10)'},
  'Pico de guerra':{damage:'1d8',damageType:'perforante',category:'martial',ability:'strength',properties:'Versátil (1d10)'},
  'Martillo de guerra':{damage:'1d8',damageType:'contundente',category:'martial',ability:'strength',properties:'Versátil (1d10)'},
  'Látigo':{damage:'1d4',damageType:'cortante',category:'martial',ability:'finesse',properties:'Sutil, alcance'},
  'Arco largo':{damage:'1d8',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (45/180 m), pesada, a dos manos'},
  'Ballesta de mano':{damage:'1d6',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (9/36 m), ligera, carga'},
  'Ballesta pesada':{damage:'1d10',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (30/120 m), pesada, carga, a dos manos'},
  'Cerbatana':{damage:'1',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (7,5/30 m), carga'},
  'Mosquete':{damage:'1d12',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (12/36 m), carga, a dos manos'},
  'Pistola':{damage:'1d10',damageType:'perforante',category:'martial',ability:'dexterity',properties:'Munición (9/27 m), carga'}
};
function htmlClassWeaponSpecialProficiency(proficiencyText,profile) {
  if(proficiencyText.includes('armas marciales con propiedad ligera o sutil'))return profile.category==='martial'&&/sutil|ligera/i.test(profile.properties);
  if(proficiencyText.includes('armas marciales cuerpo a cuerpo ligeras'))return profile.category==='martial'&&/ligera/i.test(profile.properties);
  return false;
}
function htmlWeaponAttacks(character) {
  const names=ensureEquipmentState(character).weapons||[];
  if(!names.length)return '<p class="muted">No hay armas equipadas. Equipa un arma desde el inventario para calcular sus ataques.</p>';
  const level=Math.max(1,Number(character.level)||1),pb=Math.floor((level-1)/4)+2;
  const str=Math.floor(((Number(character.abilities?.Fuerza)||10)-10)/2),dex=Math.floor(((Number(character.abilities?.Destreza)||10)-10)/2);
  const profText=normalizeEquipmentName(character.weaponProficiencies||''),masteries=(character.weaponMasteries||[]).map(normalizeEquipmentName);
  return names.map(name=>{
    const p=HTML_WEAPON_PROFILES[name];
    if(!p)return '<article class="weapon-attack"><h4>'+esc(name)+'</h4><p class="muted">Perfil de ataque y daño no disponible en los datos de armas de la versión original.</p></article>';
    const mod=p.ability==='finesse'?Math.max(str,dex):p.ability==='dexterity'?dex:str,n=normalizeEquipmentName(name);
    const trained=(p.category==='simple'&&profText.includes('sencillas'))||(p.category==='martial'&&profText.includes('marciales'))||profText.includes(n)||htmlClassWeaponSpecialProficiency(profText,p);
    const bonus=mod+(trained?pb:0),damage=p.damage+(mod===0?'':(mod>0?'+':'')+mod);
    const range=p.properties.match(/(?:Munición|Arrojadiza)\\s*\\(([^)]+)\\)/i);
    const reach=range?range[1]:/alcance/i.test(p.properties)?'3 m':'1,5 m';
    const signed=value=>(value>=0?'+':'')+value;
    return '<article class="weapon-attack"><div class="weapon-attack-heading"><h4>'+esc(name)+'</h4><span class="weapon-attack-bonus">Ataque '+signed(bonus)+'</span></div><p><strong>Daño:</strong> '+esc(damage)+' '+esc(p.damageType)+'</p><p class="muted"><strong>Alcance:</strong> '+esc(reach)+' · '+esc(p.properties)+'</p>'+(trained?'':'<p class="validation">Sin competencia con esta arma</p>')+(masteries.includes(n)?'<span class="equipped-tag">Maestría elegida</span>':'')+'</article>';
  }).join('');
}
function equipmentArmorPreview(character) {
  const state=ensureEquipmentState(character),inventory=characterInventory(character);
  const armorEntry=inventory.map(item=>catalogItemFor(item)).find(entry=>entry&&normalizeEquipmentName(entry.name)===normalizeEquipmentName(state.armor));
  const dexterity=Number(character.abilities?.Destreza)||10,dexMod=Math.floor((dexterity-10)/2);
  const base=armorEntry&&typeof armorEntry.armorBase==='number'?armorEntry.armorBase:10;
  const dexBonus=armorEntry?Math.min(dexMod,Number.isFinite(armorEntry.armorMaxDex)?armorEntry.armorMaxDex:99):dexMod;
  const shieldBonus=state.shield?2:0;
  return {value:base+dexBonus+shieldBonus,armor:state.armor||'Sin armadura',shield:state.shield||'',dexBonus,shieldBonus};
}

async function openCharacter(character) {
  activeCharacter={...character,inventory:characterInventory(character),currencyGold:Number(character.currencyGold ?? character.startingCurrencyGold ?? 0)};
  ensureEquipmentState(activeCharacter);
  inventorySearch='';
  showView('character');
  renderCharacter();
}
async function saveActiveCharacter() {
  if(!activeCharacter)return;
  activeCharacter=await CharacterStorageHTML.save(activeCharacter);
  await renderLibrary();
}
function renderCharacter() {
  const root=document.querySelector('#character-content');
  if(!root||!activeCharacter)return;
  const inventory=characterInventory(activeCharacter);
  activeCharacter.inventory=inventory;
  const state=ensureEquipmentState(activeCharacter);
  const armorPreview=equipmentArmorPreview(activeCharacter);
  const query=normalizeEquipmentName(inventorySearch);
  const visible=inventory.filter(item=>!query||normalizeEquipmentName(item.name+' '+item.type+' '+item.description+' '+item.source).includes(query));
  const equippedWeapons=state.weapons||[];
  root.innerHTML='<div class="character-heading">'+
    (activeCharacter.portrait?'<img class="sheet-portrait" src="'+esc(activeCharacter.portrait)+'" alt="Retrato de '+esc(activeCharacter.name)+'">':'')+
    '<div><p class="eyebrow">FICHA DE PERSONAJE · NIVEL '+esc(activeCharacter.level||1)+'</p><h2>'+esc(activeCharacter.name)+'</h2><p class="muted">'+esc([activeCharacter.species,activeCharacter.characterClass,activeCharacter.background].filter(Boolean).join(' · '))+'</p></div></div>'+
    '<section class="equipment-summary"><div><p class="eyebrow">COMBATE</p><h3>Equipo equipado</h3><p><strong>Clase de armadura estimada: '+armorPreview.value+'</strong></p><p class="muted">Armadura: '+esc(armorPreview.armor)+' · Escudo: '+esc(armorPreview.shield||'Ninguno')+' · Destreza: '+(armorPreview.dexBonus>=0?'+':'')+armorPreview.dexBonus+' · Escudo: +'+armorPreview.shieldBonus+'</p><p class="muted">Estimación con la fórmula de armadura del catálogo. No incluye defensas especiales de clase, especie, dotes ni efectos mágicos.</p><p><strong>Armas equipadas:</strong> '+(equippedWeapons.length?equippedWeapons.map(esc).join(', '):'Ninguna')+'</p><div class="weapon-attacks"><h4>Ataques</h4>'+htmlWeaponAttacks(activeCharacter)+'</div></div></section>'+
    '<section class="inventory-panel"><div class="section-head"><div><p class="eyebrow">EQUIPO</p><h3>Inventario unificado</h3></div><span class="phase-tag">'+inventory.length+' tipos de objeto</span></div>'+
    '<p class="muted">El equipo de clase y trasfondo ya está cargado. Puedes añadir objetos del catálogo, ajustar cantidades, equipar armas y armaduras o retirar entradas.</p>'+
    '<label>Buscar en el inventario<input id="inventory-search" type="search" value="'+esc(inventorySearch)+'" placeholder="Nombre, tipo o descripción"></label>'+
    '<div class="currency-row"><label>Monedas de oro<input id="inventory-gold" type="number" min="0" step="1" value="'+Math.max(0,Number(activeCharacter.currencyGold)||0)+'"></label></div>'+
    '<div class="inventory-add-row"><label>Buscar objeto del catálogo<input id="catalog-search" type="search" placeholder="Buscar arma, armadura, herramienta…"></label><label>Objeto<select id="catalog-item"><option value="">Selecciona un objeto</option>'+equipmentCatalog.filter(item=>item&&item.name).slice().sort((a,b)=>a.name.localeCompare(b.name,'es')).map(item=>'<option value="'+esc(item.name)+'">'+esc(item.name)+' · '+esc(item.type||'Equipo')+'</option>').join('')+'</select></label><button class="primary" id="inventory-add" type="button">Añadir</button></div>'+
    (visible.length?'<div class="inventory-grid">'+visible.map(item=>{
      const catalog=catalogItemFor(item),type=catalog?.type||item.type||'Equipo';
      const canEquip=type==='Arma'||type==='Escudo'||(type==='Armadura'&&typeof catalog?.armorBase==='number');
      const isEquipped=type==='Arma'?equippedWeapons.some(name=>normalizeEquipmentName(name)===normalizeEquipmentName(item.name)):type==='Escudo'?normalizeEquipmentName(state.shield)===normalizeEquipmentName(item.name):type==='Armadura'?normalizeEquipmentName(state.armor)===normalizeEquipmentName(item.name):false;
      return '<article class="inventory-item"><div><h4>'+esc(item.name)+'</h4><p class="muted">'+esc(type)+' · ×'+Math.max(1,Number(item.quantity)||1)+(item.source?' · '+esc(item.source):'')+'</p>'+(item.description?'<p>'+esc(item.description)+'</p>':'')+(!item.resolved?'<p class="validation">Pendiente de identificar en el catálogo</p>':'')+(isEquipped?'<span class="equipped-tag">Equipado</span>':'')+'</div><div class="inventory-controls">'+(canEquip?'<button type="button" class="equip-button" data-equip="'+esc(item.id||item.name)+'">'+(isEquipped?'Desequipar':'Equipar')+'</button>':'')+'<button type="button" data-quantity="-1" data-item="'+esc(item.id||item.name)+'" aria-label="Restar una unidad">−</button><strong>×'+Math.max(1,Number(item.quantity)||1)+'</strong><button type="button" data-quantity="1" data-item="'+esc(item.id||item.name)+'" aria-label="Añadir una unidad">+</button><button type="button" class="delete-button" data-remove="'+esc(item.id||item.name)+'">Retirar</button></div></article>';
    }).join('')+'</div>':'<p class="empty-state">'+(inventory.length?'No hay objetos que coincidan con la búsqueda.':'El inventario está vacío.')+'</p>')+
    '</section>';
  root.querySelector('#inventory-search').addEventListener('input',event=>{inventorySearch=event.target.value;renderCharacter();const field=root.querySelector('#inventory-search');field.focus();field.setSelectionRange(field.value.length,field.value.length);});
  root.querySelector('#inventory-gold').addEventListener('change',async event=>{activeCharacter.currencyGold=Math.max(0,Math.floor(Number(event.target.value)||0));await saveActiveCharacter();});
  root.querySelector('#catalog-search').addEventListener('input',event=>{
    const select=root.querySelector('#catalog-item'),term=normalizeEquipmentName(event.target.value),current=select.value;
    const matches=equipmentCatalog.filter(item=>item&&item.name&&normalizeEquipmentName(item.name+' '+item.type+' '+item.description).includes(term)).slice(0,100);
    select.innerHTML='<option value="">Selecciona un objeto</option>'+matches.map(item=>'<option value="'+esc(item.name)+'">'+esc(item.name)+' · '+esc(item.type||'Equipo')+'</option>').join('');
    if(matches.some(item=>item.name===current))select.value=current;
  });
  root.querySelector('#inventory-add').addEventListener('click',async()=>{
    const name=root.querySelector('#catalog-item').value,item=equipmentCatalog.find(entry=>entry.name===name);
    if(!item)return;
    const existing=inventory.find(entry=>normalizeEquipmentName(entry.name)===normalizeEquipmentName(item.name));
    if(existing)existing.quantity=Math.max(1,Number(existing.quantity)||1)+1;
    else inventory.push({id:item.name,name:item.name,type:item.type||'Equipo',description:item.description||'',price:item.price||'',resolved:true,source:'Añadido',quantity:1,catalogId:item.name});
    activeCharacter.inventory=inventory;await saveActiveCharacter();renderCharacter();
  });
  root.querySelectorAll('[data-equip]').forEach(button=>button.addEventListener('click',async()=>{
    const item=inventory.find(entry=>(entry.id||entry.name)===button.dataset.equip);
    if(!item||Math.max(1,Number(item.quantity)||1)<1)return;
    const catalog=catalogItemFor(item),type=catalog?.type||item.type||'Equipo';
    if(type==='Arma'){
      const names=state.weapons||[],exists=names.some(name=>normalizeEquipmentName(name)===normalizeEquipmentName(item.name));
      state.weapons=exists?names.filter(name=>normalizeEquipmentName(name)!==normalizeEquipmentName(item.name)):[...names,item.name];
    }else if(type==='Escudo'){
      state.shield=normalizeEquipmentName(state.shield)===normalizeEquipmentName(item.name)?'':item.name;
    }else if(type==='Armadura'&&typeof catalog?.armorBase==='number'){
      state.armor=normalizeEquipmentName(state.armor)===normalizeEquipmentName(item.name)?'':item.name;
    }
    activeCharacter.equipmentState=state;await saveActiveCharacter();renderCharacter();
  }));
  root.querySelectorAll('[data-quantity]').forEach(button=>button.addEventListener('click',async()=>{
    const item=inventory.find(entry=>(entry.id||entry.name)===button.dataset.item);
    if(!item)return;
    item.quantity=Math.max(1,Number(item.quantity)||1)+Number(button.dataset.quantity);
    activeCharacter.inventory=inventory;await saveActiveCharacter();renderCharacter();
  }));
  root.querySelectorAll('[data-remove]').forEach(button=>button.addEventListener('click',async()=>{
    const index=inventory.findIndex(entry=>(entry.id||entry.name)===button.dataset.remove);
    if(index<0||!confirm('¿Retirar '+inventory[index].name+' del inventario?'))return;
    const removed=inventory[index],catalog=catalogItemFor(removed),type=catalog?.type||removed.type;
    if(type==='Arma')state.weapons=(state.weapons||[]).filter(name=>normalizeEquipmentName(name)!==normalizeEquipmentName(removed.name));
    if(type==='Armadura'&&normalizeEquipmentName(state.armor)===normalizeEquipmentName(removed.name))state.armor='';
    if(type==='Escudo'&&normalizeEquipmentName(state.shield)===normalizeEquipmentName(removed.name))state.shield='';
    inventory.splice(index,1);activeCharacter.inventory=inventory;activeCharacter.equipmentState=state;await saveActiveCharacter();renderCharacter();
  }));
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
  const bardStartingInstrumentMarkup=builder.className==='Bardo'&&builder.classEquipmentChoice==='A'?selectField('Instrumento musical inicial','bardStartingInstrument',['Chirimía','Cuerno','Dulcémele','Flauta','Flauta de pan','Gaita','Laúd','Lira','Tambor','Viola'],builder.bardStartingInstrument,'Selecciona el instrumento'):'';
  const classToolsMarkup=toolRule.count?'<p><strong>Competencias con herramientas:</strong> elige '+toolRule.count+'.</p><div class="check-grid">'+toolRule.options.filter(t=>!blockedTools.includes(t)||builder.classToolsChoices.includes(t)).map(t=>'<label class="check-option"><input type="checkbox" name="classToolsChoices" value="'+esc(t)+'" '+(builder.classToolsChoices.includes(t)?'checked':'')+' '+(!builder.classToolsChoices.includes(t)&&builder.classToolsChoices.length>=toolRule.count?'disabled':'')+'> '+esc(t)+'</label>').join('')+'</div><p class="validation">'+builder.classToolsChoices.length+' / '+toolRule.count+' seleccionadas</p>':'<p class="muted"><strong>Herramientas de clase:</strong> '+esc(toolRule.fixed.join(', ')||'Ninguna')+'</p>';
  const expertiseMarkup=builder.className==='Pícaro'?'<p><strong>Pericia:</strong> elige 2 habilidades en las que ya tengas competencia.</p><div class="check-grid">'+eligibleSkills.map(x=>'<label class="check-option"><input type="checkbox" name="classExpertise" value="'+esc(x)+'" '+(builder.classExpertise.includes(x)?'checked':'')+' '+(!builder.classExpertise.includes(x)&&builder.classExpertise.length>=2?'disabled':'')+'> '+esc(x)+'</label>').join('')+'</div><p class="validation">'+builder.classExpertise.length+' / 2 seleccionadas</p>':'';
  const classProficiencies='<p class="muted"><strong>Armaduras:</strong> '+esc(builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'?'Armaduras ligeras, medias y pesadas; escudos':builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armaduras ligeras y medias; escudos':CLASS_ARMOR_PROFICIENCIES[builder.className])+' · <strong>Armas:</strong> '+esc(builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'||builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armas sencillas y marciales':CLASS_WEAPON_PROFICIENCIES[builder.className])+' · <strong>Salvaciones:</strong> '+esc((CLASS_SAVING_THROW_PROFICIENCIES[builder.className]||[]).join(' y '))+'</p>';
  const featChoiceFields=(feat,source,selected)=>{if(feat.startsWith('Iniciado en la magia')){const spellClass=feat.match(/\(([^)]+)\)/)?.[1]||'';const list=CLASS_SPELL_LISTS[spellClass];const magic=builder[source+'Magic']||{cantrips:[],spell:'',ability:'Inteligencia'};if(!list)return '';return '<div class="builder-subsection"><p class="muted">Iniciado en la magia · '+esc(spellClass)+': elige dos trucos y un conjuro de nivel 1. Elige también la aptitud mágica.</p>'+checkboxGroup(source+'FeatMagicCantrips','Trucos de la dote',list.cantrips,magic.cantrips,2)+selectField('Conjuro de nivel 1',source+'FeatMagicSpell',list.level1,magic.spell,'Selecciona un conjuro')+selectField('Aptitud mágica de la dote',source+'FeatMagicAbility',MAGIC_ABILITIES,magic.ability)+'</div>';}const opts=featChoicesFor(feat);if(!opts.length)return '';return '<div class="field-grid"><p class="muted">Elige tres opciones distintas para '+esc(feat)+'.</p>'+[0,1,2].map(index=>{const blocked=featBlocked(source).concat(selected.filter((_,i)=>i!==index));return selectField('Elección '+(index+1),source+'FeatChoice'+index,opts.filter(x=>!blocked.includes(x)||x===selected[index]),selected[index]||'','Selecciona una opción');}).join('')+'</div>';};
  const speciesSize=speciesRule.size?selectField('Tamaño','speciesSize',SPECIES_SIZES,builder.speciesSize):'';
  const speciesMagic=speciesRule.magicAbility?selectField('Aptitud mágica del linaje','speciesMagicAbility',MAGIC_ABILITIES,builder.speciesMagicAbility):'';
  const skillBoxes=cls.options.map(skill=>'<label class="check-option"><input type="checkbox" name="classSkills" value="'+esc(skill)+'" '+(builder.classSkills.includes(skill)?'checked':'')+' '+(bg.skills.includes(skill)||skill===builder.speciesSkill||featSkills.includes(skill)?'disabled':'')+'> '+esc(skill)+(bg.skills.includes(skill)||featSkills.includes(skill)?' · ya obtenida por otra fuente':'')+'</label>').join('');
  const backgroundToolOptions=builder.background==='Animador'?['Chirimía','Cuerno','Dulcémele','Flauta','Flauta de pan','Gaita','Laúd','Lira','Tambor','Viola']:
    builder.background==='Artesano'?['Herramientas de albañil','Herramientas de alfarero','Herramientas de carpintero','Herramientas de cartógrafo','Herramientas de curtidor','Herramientas de ebanista','Herramientas de herrero','Herramientas de joyero','Herramientas de manitas','Herramientas de soplador de vidrio','Herramientas de tejedor','Herramientas de zapatero']:
    ['Guardia','Noble','Soldado'].includes(builder.background)?['Ajedrez dragón','Apuesta de los tres dragones','Dados','Naipes']:[];
  builderContent.innerHTML=
    '<div class="builder-progress"><span>01 · Identidad</span><span>02 · Clase</span><span>03 · Especie</span><span>04 · Trasfondo</span><span>05 · Características</span></div>'+
    '<section class="builder-section"><h3>Identidad y apariencia</h3><div class="portrait-editor">'+(builder.portrait?'<img class="builder-portrait" src="'+builder.portrait+'" alt="Retrato del personaje">':'<div class="portrait-placeholder">Sin retrato</div>')+'<label>Subir retrato<input name="portraitFile" type="file" accept="image/*"></label><button type="button" class="secondary" data-clear-portrait '+(!builder.portrait?'disabled':'')+'>Quitar retrato</button><small class="muted">Imagen de hasta 8 MB. Se guarda únicamente en esta versión HTML.</small></div><div class="field-grid"><label>Nombre<input name="name" maxlength="60" required value="'+esc(builder.name)+'" placeholder="Nombre del personaje"></label><label>Jugador<input name="player" maxlength="60" value="'+esc(builder.player)+'"></label><label>Edad<input name="age" maxlength="40" value="'+esc(builder.age)+'" placeholder="Edad"></label><label>Altura<input name="height" maxlength="40" value="'+esc(builder.height)+'" placeholder="Altura"></label><label>Nivel<input name="level" type="number" min="1" max="1" value="1" disabled></label>'+selectField('Alineamiento','alignment',['Legal bueno','Neutral bueno','Caótico bueno','Legal neutral','Neutral','Caótico neutral','Legal malvado','Neutral malvado','Caótico malvado'],builder.alignment)+'</div><label>Concepto<textarea name="concept" rows="2" maxlength="500" placeholder="Idea general del personaje">'+esc(builder.concept)+'</textarea></label><label>Apariencia<textarea name="appearance" rows="2" maxlength="500">'+esc(builder.appearance)+'</textarea></label></section>'+
    '<section class="builder-section"><h3>Clase</h3>'+selectField('Clase','className',CLASSES,builder.className)+'<p class="muted">Competencias iniciales y elecciones principales de clase.</p><p><strong>Habilidades de clase:</strong> elige '+cls.count+'.</p><div class="check-grid">'+skillBoxes+'</div><p class="validation">'+builder.classSkills.length+' / '+cls.count+' seleccionadas</p>'+classToolsMarkup+bardStartingInstrumentMarkup+expertiseMarkup+classProficiencies+classSpellMarkup+(special?selectField(special.label,'classSpecialChoice',special.options,builder.classSpecialChoice,'Selecciona una opción'):'')+warlockTomeMarkup+rogueLanguageMarkup+(classWeaponCount?'<p><strong>Maestrías con armas:</strong> elige '+classWeaponCount+'.</p><div class="check-grid">'+masteryOptions.map(w=>'<label class="check-option"><input type="checkbox" name="weaponMasteries" value="'+esc(w)+'" '+(builder.weaponMasteries.includes(w)?'checked':'')+' '+(!builder.weaponMasteries.includes(w)&&builder.weaponMasteries.length>=classWeaponCount?'disabled':'')+'> '+esc(w)+'</label>').join('')+'</div><p class="validation">'+builder.weaponMasteries.length+' / '+classWeaponCount+' seleccionadas</p>':'')+selectField('Equipo inicial','classEquipmentChoice',builder.className==='Guerrero'?['A','B','C']:['A','B'],builder.classEquipmentChoice).replace('>A</option>','>Paquete A</option>').replace('>B</option>','>Paquete B</option>')+'<p class="muted">'+esc(builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po en monedas; no recibes los objetos de A ni B.':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'')+'</p></section>'+
    '<section class="builder-section"><h3>Especie</h3>'+selectField('Especie','species',SPECIES,builder.species)+lineage+speciesSize+speciesMagic+
    '<p class="muted">'+esc(speciesRule.traits||'')+'</p>'+
    (speciesSkillOptions.length?selectField('Competencia adicional de especie','speciesSkill',speciesSkillOptions,builder.speciesSkill,'Selecciona una habilidad'):'')+
    (builder.species==='Humano'?selectField('Dote adicional de especie','speciesExtraFeat',humanFeatOptions,builder.speciesExtraFeat):'')+(builder.species==='Humano'?featChoiceFields(builder.speciesExtraFeat,'species',builder.speciesFeatChoices):'')+
    '</section>'+
    '<section class="builder-section"><h3>Trasfondo</h3>'+selectField('Trasfondo','background',Object.keys(BACKGROUNDS),builder.background)+
    '<p class="muted">Competencias: '+bg.skills.join(', ')+'. Dote de origen: '+bg.feat+'. Herramienta: '+bg.tool+'.</p>'+featChoiceFields(bg.feat,'background',builder.backgroundFeatChoices)+
    (backgroundToolOptions.length?selectField('Elección de herramienta','backgroundToolChoice',backgroundToolOptions,builder.backgroundToolChoice,'Selecciona una opción'):'')+
    '<div class="form-actions"><button type="button" class="secondary" data-generate-background>Generar personalidad, ideal, vínculo y defecto</button></div>'+
    '<div class="field-grid"><label>Rasgos de personalidad<textarea name="personality" rows="3">'+esc(builder.personality)+'</textarea></label><label>Ideal<textarea name="ideals" rows="2">'+esc(builder.ideals)+'</textarea></label><label>Vínculo<textarea name="bonds" rows="2">'+esc(builder.bonds)+'</textarea></label><label>Defecto<textarea name="flaws" rows="2">'+esc(builder.flaws)+'</textarea></label></div>'+
    '</section>'+backgroundEquipmentMarkup+languagesMarkup+startingItemsMarkup+renderAbilities();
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
function checkboxGroup(name,label,options,selected,count){if(!count)return '';return '<p><strong>'+esc(label)+':</strong> elige '+count+'.</p><div class="check-grid">'+options.map(x=>'<label class="check-option"><input type="checkbox" name="'+esc(name)+'" value="'+esc(x)+'" '+(selected.includes(x)?'checked':'')+' '+(!selected.includes(x)&&selected.length>=count?'disabled':'')+'> '+esc(x)+'</label>').join('')+'</div><p class="validation">'+selected.length+' / '+count+' seleccionados</p>';}
function featChoicesFor(feat){if(feat==='Habilidoso')return [...FEAT_SKILLS,...FEAT_GEAR_CHOICES];if(feat==='Fabricante')return FEAT_ARTISAN_TOOLS;if(feat==='Músico')return FEAT_INSTRUMENTS;return [];}
function featBlocked(source){const bg=BACKGROUNDS[builder.background];return source==='background'?[...bg.skills,builder.speciesSkill,...builder.speciesFeatChoices,...builder.classSkills]:[...bg.skills,builder.speciesSkill,...builder.backgroundFeatChoices,...builder.classSkills];}
function handleBuilderChange(event) {
  const el=event.target;
  if(el.name==='classSpellSelectionMode') {\n    builder.classSpellSelectionMode=el.value;\n    if(el.value==='suggested') applySuggestedClassSpells();\n  } else if(['classCantrips','classSpells','wizardSpellbook','warlockTomeCantrips','warlockTomeRituals','languages'].includes(el.name)) {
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
    const ability=el.dataset.ability,value=Number(el.value),other=ABILITIES.find(a=>a!==ability&&builder.abilities[a]===value);
    if(other){const old=builder.abilities[ability];builder.abilities[ability]=value;builder.abilities[other]=old;}
  } else if(el.name==='abilityMethod') {
    builder.abilityMethod=el.value;
    if(el.value==='standard') applyStandard();
    if(el.value==='pointBuy') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,8]));
    if(el.value==='roll') builder.abilities=Object.fromEntries(ABILITIES.map(a=>[a,0]));
  } else if(el.name==='bardStartingInstrument') {
    builder.bardStartingInstrument=el.value;
  } else if(el.name==='className') {
    builder.className=el.value;builder.bardStartingInstrument='';builder.classSpellSelectionMode='manual';builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.classCantrips=[];builder.classSpells=[];builder.wizardSpellbook=[];builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];builder.rogueLanguage='';builder.weaponMasteries=[];builder.classSpecialChoice=(CLASS_SPECIALS[el.value]?.options||[]).length===1?CLASS_SPECIALS[el.value].options[0]:'';builder.classEquipmentChoice='A';if(builder.abilityMethod==='standard')applyStandard();
  } else if(el.name==='background') {
    builder.background=el.value;builder.backgroundMagic={cantrips:[],spell:'',ability:'Inteligencia'};builder.classSkills=builder.classSkills.filter(skill=>!BACKGROUNDS[el.value].skills.includes(skill));builder.classToolsChoices=[];builder.classExpertise=[];builder.backgroundFeatChoices=[];builder.speciesFeatChoices=[];builder.backgroundToolChoice='';builder.increaseA=BACKGROUNDS[el.value].abilities[0];builder.increaseB=BACKGROUNDS[el.value].abilities[1];builder.increaseC=BACKGROUNDS[el.value].abilities[2];
  } else if(el.name==='species') {
    builder.species=el.value;builder.speciesMagic={cantrips:[],spell:'',ability:'Inteligencia'};builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.speciesFeatChoices=[];builder.speciesChoice='';builder.speciesSkill='';if(el.value==='Humano')builder.speciesExtraFeat='Habilidoso';builder.speciesSize='Mediano';builder.speciesMagicAbility='Inteligencia';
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
  const errors=[],bg=BACKGROUNDS[builder.background],cls=CLASS_SKILLS[builder.className];
  if(!builder.name.trim())errors.push('Escribe el nombre del personaje.');
  if(!CLASSES.includes(builder.className)||!SPECIES.includes(builder.species)||!BACKGROUNDS[builder.background])errors.push('Selecciona una clase, especie y trasfondo válidos.');
  if((SPECIES_CHOICES[builder.species]||[]).length&&!SPECIES_CHOICES[builder.species].includes(builder.speciesChoice))errors.push('Selecciona el linaje o legado de especie.');
  if(SPECIES_RULES[builder.species]?.size&&!SPECIES_SIZES.includes(builder.speciesSize))errors.push('Selecciona el tamaño de la especie.');
  if(SPECIES_RULES[builder.species]?.magicAbility&&!MAGIC_ABILITIES.includes(builder.speciesMagicAbility))errors.push('Selecciona la aptitud mágica del linaje.');
  if(builder.species==='Elfo'&&!['Percepción','Perspicacia','Supervivencia'].includes(builder.speciesSkill))errors.push('Elige una habilidad permitida por Elfo.');
  if(builder.species==='Humano'&&(!builder.speciesSkill||!STANDARD_SKILLS.includes(builder.speciesSkill)))errors.push('Elige la habilidad adicional de Humano.');
  if(builder.species==='Humano'&&(!ORIGIN_FEATS.includes(builder.speciesExtraFeat)||builder.speciesExtraFeat===bg.feat))errors.push('La dote adicional de Humano debe ser válida y distinta de la dote del trasfondo.');
  if(!validFeatChoices(bg.feat,builder.backgroundFeatChoices,'background'))errors.push('Completa las tres elecciones de la dote del trasfondo sin repetir competencias o herramientas.');
  if(builder.species==='Humano'&&!validFeatChoices(builder.speciesExtraFeat,builder.speciesFeatChoices,'species'))errors.push('Completa las tres elecciones de la dote adicional humana sin duplicados.');
  const requiredMasteries=builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0;
  if(builder.weaponMasteries.length!==requiredMasteries||new Set(builder.weaponMasteries).size!==requiredMasteries)errors.push('Selecciona el número requerido de maestrías con armas.');
  if(CLASS_SPECIALS[builder.className]?.options.length&&!CLASS_SPECIALS[builder.className].options.includes(builder.classSpecialChoice))errors.push('Selecciona la aptitud especial de clase.');
  const spellCounts=CLASS_SPELL_COUNTS[builder.className]||null,spellList=CLASS_SPELL_LISTS[builder.className]||null;
  if(spellCounts){
    const requiredCantrips=spellCounts.cantrips+((builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista')?1:0);\n    if(builder.classCantrips.length!==requiredCantrips||new Set(builder.classCantrips).size!==requiredCantrips||!builder.classCantrips.every(x=>spellList.cantrips.includes(x)))errors.push('Elige la cantidad correcta de trucos de clase.');
    if(builder.classSpells.length!==spellCounts.spells||new Set(builder.classSpells).size!==spellCounts.spells)errors.push('Elige la cantidad correcta de conjuros iniciales.');
    if(builder.className==='Mago'&&(builder.wizardSpellbook.length!==spellCounts.spellbook||new Set(builder.wizardSpellbook).size!==spellCounts.spellbook||!builder.wizardSpellbook.every(x=>spellList.level1.includes(x))||!builder.classSpells.every(x=>builder.wizardSpellbook.includes(x))))errors.push('El libro del Mago debe contener seis conjuros y los cuatro preparados deben pertenecer al libro.');
    else if(builder.className!=='Mago'&&!builder.classSpells.every(x=>spellList.level1.includes(x)))errors.push('Hay conjuros de clase que no pertenecen a su lista.');
  } else if(builder.classCantrips.length||builder.classSpells.length||builder.wizardSpellbook.length)errors.push('Esta clase no tiene elecciones de conjuros iniciales.');
  if(builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto del grimorio'&&(builder.warlockTomeCantrips.length!==3||new Set(builder.warlockTomeCantrips).size!==3||builder.warlockTomeRituals.length!==2||new Set(builder.warlockTomeRituals).size!==2))errors.push('El Pacto del grimorio requiere tres trucos y dos conjuros rituales.');
  if(builder.className!=='Brujo'&&(builder.warlockTomeCantrips.length||builder.warlockTomeRituals.length))errors.push('Las elecciones del grimorio solo corresponden al Pacto del grimorio del Brujo.');
  if(builder.languages.length!==2||new Set(builder.languages).size!==2||!builder.languages.every(x=>STANDARD_LANGUAGES.includes(x)))errors.push('Selecciona exactamente dos idiomas adicionales distintos.');
  if(builder.className==='Pícaro'&&(!BUILDER_LANGUAGES.includes(builder.rogueLanguage)||builder.rogueLanguage==='Jerga de ladrones'||builder.languages.includes(builder.rogueLanguage)))errors.push('Selecciona un idioma adicional de Pícaro que no esté repetido.');
  if(builder.className!=='Pícaro'&&builder.rogueLanguage)errors.push('El idioma adicional corresponde a la clase Pícaro.');
  if(!['A','B'].includes(builder.backgroundEquipmentChoice))errors.push('Selecciona el equipo del trasfondo.');
  if(!['A','B',...(builder.className==='Guerrero'?['C']:[])].includes(builder.classEquipmentChoice))errors.push('Selecciona el equipo inicial de clase.');
  if(builder.speciesSkill&&bg.skills.includes(builder.speciesSkill))errors.push('La habilidad de especie no puede repetir una competencia del trasfondo.');
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));
  if(builder.classSkills.length!==cls.count||new Set(builder.classSkills).size!==cls.count||!builder.classSkills.every(s=>cls.options.includes(s)&&!bg.skills.includes(s)&&s!==builder.speciesSkill&&!featSkills.includes(s)))errors.push('Elige exactamente '+cls.count+' habilidades de clase permitidas, sin duplicar las del trasfondo, especie o dotes.');
  const toolRule=CLASS_TOOL_RULES[builder.className]||{fixed:[],count:0,options:[]};
  const blockedTools=[backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool,...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>FEAT_GEAR_CHOICES.includes(x));
  if(builder.classToolsChoices.length!==toolRule.count||new Set(builder.classToolsChoices).size!==toolRule.count||!builder.classToolsChoices.every(t=>toolRule.options.includes(t)&&!blockedTools.includes(t)))errors.push('Completa las competencias con herramientas de clase sin repetir herramientas del trasfondo o de las dotes.');
  const eligibleSkills=[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))];
  if(builder.className==='Bardo'&&builder.classEquipmentChoice==='A'&&!builder.bardStartingInstrument)errors.push('Elige el instrumento musical incluido en el equipo inicial del Bardo.');
  if(builder.className==='Pícaro'&&(builder.classExpertise.length!==2||new Set(builder.classExpertise).size!==2||!builder.classExpertise.every(x=>eligibleSkills.includes(x))))errors.push('Elige dos pericias entre las habilidades en las que ya tienes competencia.');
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
function validFeatChoices(feat,choices,source){if(feat.startsWith('Iniciado en la magia')){const spellClass=feat.match(/\(([^)]+)\)/)?.[1]||'',list=CLASS_SPELL_LISTS[spellClass],magic=builder[source+'Magic'];return !!list&&magic.cantrips.length===2&&new Set(magic.cantrips).size===2&&magic.cantrips.every(x=>list.cantrips.includes(x))&&list.level1.includes(magic.spell)&&MAGIC_ABILITIES.includes(magic.ability)&&choices.length===0;}const opts=featChoicesFor(feat);if(!opts.length)return choices.length===0;const blocked=featBlocked(source);return choices.length===3&&new Set(choices).size===3&&choices.every(c=>opts.includes(c)&&!blocked.includes(c));}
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
    name:builder.name,player:builder.player,startingEquipment:getSelectedStartingEquipment().items,startingCurrencyGold:getSelectedStartingEquipment().currencyGold,inventory:buildStartingInventory(getSelectedStartingEquipment().items),currencyGold:getSelectedStartingEquipment().currencyGold,equipmentState:{weapons:[],armor:getSelectedStartingEquipment().items.find(item=>{const entry=equipmentCatalog.find(row=>normalizeEquipmentName(row.name)===normalizeEquipmentName(item.catalogId||item.name));return entry?.type==='Armadura'&&typeof entry.armorBase==='number';})?.name||'',shield:''},portrait:builder.portrait,age:builder.age,height:builder.height,appearance:builder.appearance,personality:builder.personality,ideals:builder.ideals,bonds:builder.bonds,flaws:builder.flaws,species:builder.species,speciesChoice:builder.speciesChoice,backgroundFeatChoices:builder.backgroundFeatChoices,speciesFeatChoices:builder.speciesFeatChoices,classSpecialChoice:builder.classSpecialChoice,classEquipmentChoice:builder.classEquipmentChoice,weaponMasteries:builder.weaponMasteries,speciesSize:SPECIES_RULES[builder.species]?.size?builder.speciesSize:'',speciesMagicAbility:SPECIES_RULES[builder.species]?.magicAbility?builder.speciesMagicAbility:'',speciesTraits:SPECIES_RULES[builder.species]?.traits||'',
    speciesSkill:builder.speciesSkill,speciesExtraFeat:builder.species==='Humano'?builder.speciesExtraFeat:'',
    classToolsChoices:builder.classToolsChoices,classExpertise:builder.classExpertise,bardStartingInstrument:builder.bardStartingInstrument,
    classSpellSelectionMode:builder.classSpellSelectionMode,classCantrips:builder.classCantrips,classSpells:builder.classSpells,wizardSpellbook:builder.wizardSpellbook,
    warlockTomeCantrips:builder.warlockTomeCantrips,warlockTomeRituals:builder.warlockTomeRituals,rogueLanguage:builder.rogueLanguage,languages:builder.languages,backgroundEquipmentChoice:builder.backgroundEquipmentChoice,backgroundEquipment:builder.backgroundEquipmentChoice==='B'?'50 po':(BACKGROUND_EQUIPMENT[builder.background]||''),
    backgroundMagic:builder.backgroundMagic,speciesMagic:builder.species==='Humano'?builder.speciesMagic:null,
    toolProficiencies:[...new Set([...(CLASS_TOOL_RULES[builder.className]?.fixed||[]),...builder.classToolsChoices,...builder.backgroundFeatChoices.filter(x=>FEAT_GEAR_CHOICES.includes(x)),...(builder.species==='Humano'?builder.speciesFeatChoices.filter(x=>FEAT_GEAR_CHOICES.includes(x)):[]),backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool].filter(x=>FEAT_GEAR_CHOICES.includes(x)))],
    armorProficiencies:builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'?'Armaduras ligeras, medias y pesadas; escudos':builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armaduras ligeras y medias; escudos':CLASS_ARMOR_PROFICIENCIES[builder.className],
    weaponProficiencies:builder.className==='Clérigo'&&builder.classSpecialChoice==='Protector'||builder.className==='Druida'&&builder.classSpecialChoice==='Guardián'?'Armas sencillas y marciales':CLASS_WEAPON_PROFICIENCIES[builder.className],
    savingThrowProficiencies:CLASS_SAVING_THROW_PROFICIENCIES[builder.className]||[],
    characterClass:builder.className,background:builder.background,backgroundFeat:bg.feat,
    backgroundSkills:bg.skills,classSkills:builder.classSkills,classEquipment:builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'',backgroundTool:bg.tool,backgroundToolChoice:builder.backgroundToolChoice,
    level:1,alignment:builder.alignment,concept:builder.concept,abilityMethod:builder.abilityMethod,
    abilities:adjusted,baseAbilities:{...builder.abilities},abilityIncreases:{mode:builder.increaseMode,choices:builder.increaseMode==='two'?[builder.increaseA,builder.increaseB]:[builder.increaseA,builder.increaseB,builder.increaseC]},
    skills:[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))],
    skillExpertise:builder.classExpertise,
    createdWith:'characters-html-builder-v1'
  };
  try { await CharacterStorageHTML.save(record);localStorage.removeItem(DRAFT_KEY);message.classList.remove('error');message.textContent='Personaje validado y guardado en la biblioteca HTML independiente.';await renderLibrary();setTimeout(()=>showView('library'),500); }
  catch(error){message.textContent='No se pudo guardar: '+error.message;}
});
renderLibrary();applyStandard();renderBuilder();
