import { CharacterStorageHTML } from './storage.js';
import { loadCatalog } from './data-catalog.js';
import { CLASSES, SPECIES, SPECIES_CHOICES, BACKGROUNDS, ABILITIES, STANDARD, PRIORITY, POINT_COST, CLASS_SKILLS, STANDARD_SKILLS, SPECIES_RULES, SPECIES_SIZES, MAGIC_ABILITIES, ORIGIN_FEATS, FEAT_SKILLS, FEAT_ARTISAN_TOOLS, FEAT_INSTRUMENTS, FEAT_GEAR_CHOICES, CLASS_SPECIALS, CLASS_EQUIPMENT, WEAPON_MASTERY_OPTIONS, CLASS_TOOL_RULES, CLASS_ARMOR_PROFICIENCIES, CLASS_WEAPON_PROFICIENCIES, CLASS_SAVING_THROW_PROFICIENCIES, CLASS_SPELL_LISTS, CLASS_SPELL_COUNTS, SUGGESTED_CLASS_SPELLS, WARLOCK_TOME_RITUALS, BUILDER_LANGUAGES, STANDARD_LANGUAGES, BACKGROUND_EQUIPMENT } from './builder-data.js';
import { getBackgroundCharacteristics } from './background-characteristics.js';
import { CLASS_FEATURES_LEVEL_1 } from './class-features.js';

const guestInvite=(()=>{const params=new URLSearchParams(location.search);const invite=params.get('invite'),token=new URLSearchParams(location.hash.slice(1)).get('token');return invite&&token?{invite,token}:null})();

const views = ['library','builder','sheet'];
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');
let activeCharacterId=null;
let htmlCreatorSceneContext={campaignId:null,sceneId:null};
const builderContent = document.querySelector('#builder-content');
const freshBuilder = () => ({
  name:'', player:'', portrait:'', age:'', height:'', appearance:'', personality:'', ideals:'', bonds:'', flaws:'', species:'', speciesChoice:'', speciesSize:'', speciesMagicAbility:'', speciesSkill:'', speciesExtraFeat:'Habilidoso',
  className:'Guerrero', background:'Soldado', backgroundToolChoice:'', bardStartingInstrument:'', backgroundEquipmentChoice:'A', languages:[], abilityMethod:'standard',
  abilities:{Fuerza:15,Destreza:14,Constitución:13,Inteligencia:12,Sabiduría:10,Carisma:8},
  increaseMode:'two', increaseA:'Fuerza', increaseB:'Destreza', increaseC:'Constitución',
  classSkills:[], classToolsChoices:[], classExpertise:[], backgroundFeatChoices:[], speciesFeatChoices:[], backgroundMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, speciesMagic:{cantrips:[],spell:'',ability:'Inteligencia'}, classSpellSelectionMode:'manual', classCantrips:[], classSpells:[], wizardSpellbook:[], warlockTomeCantrips:[], warlockTomeRituals:[], rogueLanguage:'', classSpecialChoice:'', classEquipmentChoice:'A', weaponMasteries:[], level:1, alignment:'Neutral', concept:''
});

const BUILDER_PORTRAITS_HTML=["../characters/public/images/character-creation/portraits/639070266970320833.jpeg","../characters/public/images/character-creation/portraits/639070267139930862.jpeg","../characters/public/images/character-creation/portraits/639070267193750910.jpeg","../characters/public/images/character-creation/portraits/639070269959165197.jpeg","../characters/public/images/character-creation/portraits/639070270110695147.jpeg","../characters/public/images/character-creation/portraits/639070270840984613.jpeg","../characters/public/images/character-creation/portraits/639072090877075612.jpeg","../characters/public/images/character-creation/portraits/639072098466851421.jpeg","../characters/public/images/character-creation/portraits/639072100478929903.jpeg","../characters/public/images/character-creation/portraits/639072103406347859.jpeg","../characters/public/images/character-creation/portraits/639072107842480654.jpeg","../characters/public/images/character-creation/portraits/639072108270370305.jpeg","../characters/public/images/character-creation/portraits/639072109379739573.jpeg","../characters/public/images/character-creation/portraits/639072112442597473.jpeg","../characters/public/images/character-creation/portraits/639072112892317110.jpeg","../characters/public/images/character-creation/portraits/639072113229156846.jpeg","../characters/public/images/character-creation/portraits/639072115814308193.jpeg","../characters/public/images/character-creation/portraits/639072117449627684.jpeg","../characters/public/images/character-creation/portraits/639072117702987484.jpeg","../characters/public/images/character-creation/portraits/639072117997127381.jpeg","../characters/public/images/character-creation/portraits/639072118704577094.jpeg","../characters/public/images/character-creation/portraits/639072119394411503.jpeg","../characters/public/images/character-creation/portraits/639072119827491179.jpeg","../characters/public/images/character-creation/portraits/639072120183101085.jpeg","../characters/public/images/character-creation/portraits/639072120444780925.jpeg","../characters/public/images/character-creation/portraits/639072123668479547.jpeg","../characters/public/images/character-creation/portraits/639072123912304111.jpeg","../characters/public/images/character-creation/portraits/639072124121244015.jpeg","../characters/public/images/character-creation/portraits/639072124456863781.jpeg","../characters/public/images/character-creation/portraits/639072124707933596.jpeg","../characters/public/images/character-creation/portraits/639072124917793464.jpeg","../characters/public/images/character-creation/portraits/639072125390683223.jpeg","../characters/public/images/character-creation/portraits/639072125710212972.jpeg","../characters/public/images/character-creation/portraits/639072126302182560.jpeg","../characters/public/images/character-creation/portraits/639072126568672436.jpeg","../characters/public/images/character-creation/portraits/639072126792582192.jpeg","../characters/public/images/character-creation/portraits/639072127061342064.jpeg","../characters/public/images/character-creation/portraits/639072127521141744.jpeg","../characters/public/images/character-creation/portraits/639072127957881507.jpeg","../characters/public/images/character-creation/portraits/639072128127071375.jpeg","../characters/public/images/character-creation/portraits/639072128306821314.jpeg","../characters/public/images/character-creation/portraits/639072128983500840.jpeg","../characters/public/images/character-creation/portraits/639072129281180747.jpeg","../characters/public/images/character-creation/portraits/639072130484049877.jpeg","../characters/public/images/character-creation/portraits/639072130929899667.jpeg","../characters/public/images/character-creation/portraits/639072131179469486.jpeg","../characters/public/images/character-creation/portraits/639072131400059443.jpeg","../characters/public/images/character-creation/portraits/639072131762569143.jpeg","../characters/public/images/character-creation/portraits/639072132961127889.jpeg","../characters/public/images/character-creation/portraits/639072133188576031.jpeg","../characters/public/images/character-creation/portraits/639072133395984350.jpeg","../characters/public/images/character-creation/portraits/639072137759779179.jpeg","../characters/public/images/character-creation/portraits/639072138166468878.jpeg","../characters/public/images/character-creation/portraits/639072138890758308.jpeg","../characters/public/images/character-creation/portraits/639072139238188163.jpeg","../characters/public/images/character-creation/portraits/639072139542013980.jpeg","../characters/public/images/character-creation/portraits/639072139913103638.jpeg","../characters/public/images/character-creation/portraits/639072140293553350.jpeg","../characters/public/images/character-creation/portraits/639072140732292962.jpeg","../characters/public/images/character-creation/portraits/639072141443162405.jpeg","../characters/public/images/character-creation/portraits/639072141841732062.jpeg","../characters/public/images/character-creation/portraits/639072142121061304.jpeg","../characters/public/images/character-creation/portraits/639072142541201055.jpeg","../characters/public/images/character-creation/portraits/639072142762970753.jpeg","../characters/public/images/character-creation/portraits/639072143138090442.jpeg","../characters/public/images/character-creation/portraits/639072143361330220.jpeg","../characters/public/images/character-creation/portraits/639072144376649277.jpeg","../characters/public/images/character-creation/portraits/639072149165265211.jpeg","../characters/public/images/character-creation/portraits/639072149985094462.jpeg","../characters/public/images/character-creation/portraits/639072150216814245.jpeg","../characters/public/images/character-creation/portraits/639072150492474063.jpeg","../characters/public/images/character-creation/portraits/639072150759823789.jpeg","../characters/public/images/character-creation/portraits/639072153275287243.jpeg","../characters/public/images/character-creation/portraits/639072153487877242.jpeg","../characters/public/images/character-creation/portraits/639072153710447004.jpeg","../characters/public/images/character-creation/portraits/639072153988526896.jpeg","../characters/public/images/character-creation/portraits/639072154233916682.jpeg","../characters/public/images/character-creation/portraits/639072154519466585.jpeg","../characters/public/images/character-creation/portraits/639072159471433944.jpeg","../characters/public/images/character-creation/portraits/639072159875795387.jpeg","../characters/public/images/character-creation/portraits/639072161088751945.jpeg","../characters/public/images/character-creation/portraits/639072161305491793.jpeg","../characters/public/images/character-creation/portraits/639072161542101594.jpeg","../characters/public/images/character-creation/portraits/639072162340470838.jpeg","../characters/public/images/character-creation/portraits/639072162783130368.jpeg","../characters/public/images/character-creation/portraits/639072163022260181.jpeg","../characters/public/images/character-creation/portraits/639072163365149849.jpeg","../characters/public/images/character-creation/portraits/639072163584549682.jpeg","../characters/public/images/character-creation/portraits/639072163797049491.jpeg","../characters/public/images/character-creation/portraits/639072164025119400.jpeg","../characters/public/images/character-creation/portraits/639072164913448469.jpeg","../characters/public/images/character-creation/portraits/639111910758639526.jpeg","../characters/public/images/character-creation/portraits/639168965939690985.jpeg","../characters/public/images/character-creation/portraits/639168966418240702.jpeg","../characters/public/images/character-creation/portraits/639168966685640591.jpeg","../characters/public/images/character-creation/portraits/639238001089571221.jpeg","../characters/public/images/character-creation/portraits/639293156774210233.jpeg","../characters/public/images/character-creation/portraits/639293157053596364.jpeg","../characters/public/images/character-creation/portraits/639293165991373829.jpeg","../characters/public/images/character-creation/portraits/639293166234683833.jpeg","../characters/public/images/character-creation/portraits/639293166849899910.jpeg","../characters/public/images/character-creation/portraits/639293167099525192.jpeg","../characters/public/images/character-creation/portraits/639293167399807899.jpeg","../characters/public/images/character-creation/portraits/po_Dusty_F_H.webp","../characters/public/images/character-creation/portraits/po_Irieni_H.webp","../characters/public/images/character-creation/portraits/po_annis_h.webp","../characters/public/images/character-creation/portraits/po_dabuus_H.webp","../characters/public/images/character-creation/portraits/po_dw_m_501_h.webp","../characters/public/images/character-creation/portraits/po_dw_m_502_h.webp","../characters/public/images/character-creation/portraits/po_dw_m_504_h.webp","../characters/public/images/character-creation/portraits/po_el_f_504_h.webp","../characters/public/images/character-creation/portraits/po_el_f_506_h.webp","../characters/public/images/character-creation/portraits/po_el_f_507_h.webp","../characters/public/images/character-creation/portraits/po_el_f_509_h.webp","../characters/public/images/character-creation/portraits/po_el_f_515_h.webp","../characters/public/images/character-creation/portraits/po_el_f_517_h.webp","../characters/public/images/character-creation/portraits/po_el_f_518_h.webp","../characters/public/images/character-creation/portraits/po_el_f_519_h.webp","../characters/public/images/character-creation/portraits/po_el_m_504_h.webp","../characters/public/images/character-creation/portraits/po_el_m_505_h.webp","../characters/public/images/character-creation/portraits/po_el_m_506_h.webp","../characters/public/images/character-creation/portraits/po_fell_h.webp","../characters/public/images/character-creation/portraits/po_glamis_h.webp","../characters/public/images/character-creation/portraits/po_gn_m_502_h.webp","../characters/public/images/character-creation/portraits/po_grnhag_h.webp","../characters/public/images/character-creation/portraits/po_ha_f_502_h.webp","../characters/public/images/character-creation/portraits/po_ha_f_503_h.webp","../characters/public/images/character-creation/portraits/po_ha_m_503_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_503_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_505_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_508_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_510_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_511_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_513_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_515_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_516_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_517_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_518_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_522_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_526_h.webp","../characters/public/images/character-creation/portraits/po_hu_f_529_H.webp","../characters/public/images/character-creation/portraits/po_hu_m_501_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_502_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_503_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_505_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_506_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_507_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_509_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_510_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_511_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_512_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_515_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_517_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_518_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_519_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_520_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_521_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_523_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_524_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_525_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_526_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_528_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_529_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_530_h.webp","../characters/public/images/character-creation/portraits/po_hu_m_532_H.webp","../characters/public/images/character-creation/portraits/po_or_m_502_h.webp","../characters/public/images/character-creation/portraits/po_or_m_503_h.webp","../characters/public/images/character-creation/portraits/po_or_m_504_h.webp","../characters/public/images/character-creation/portraits/po_or_m_506_H.webp","../characters/public/images/character-creation/portraits/po_orcwar_h.webp","../characters/public/images/character-creation/portraits/po_sormen_h.webp","../characters/public/images/character-creation/portraits/po_undead503_h.webp","../characters/public/images/character-creation/portraits/po_undead504_h.webp","../characters/public/images/character-creation/portraits/tokens definitivos.png","../characters/public/images/character-creation/portraits/tokens definitivos.webp","../characters/public/images/character-creation/portraits/vendedor.png"];
const SPECIES_ART_HTML={'Aasimar':'aasimar.webp','Dracónido':'dragones.webp','Enano':'enanos.webp','Elfo':'elfos.webp','Gnomo':'gnomo.webp','Goliat':'golat.webp','Mediano':'medianos.webp','Humano':'humanos.webp','Orco':'orcos.webp','Tiefling':'tieflings.webp'};
let equipmentCatalog=[];
let equipmentCatalogStatus='Cargando catálogo de equipo…';
let builderStep=0;
let classSlideIndex=0;
let classChosen=false;
let speciesSlideIndex=0;
let speciesSetup=false;
let speciesChosen=false;
let backgroundSlideIndex=14;
let backgroundSetup=false;
let backgroundChosen=false;
let portraitGalleryOpen=false;
let nameGender='Hombre';
let builder = freshBuilder();
loadCatalog('items').then(rows=>{equipmentCatalog=rows;equipmentCatalogStatus='Catálogo de equipo disponible.';renderBuilder();}).catch(error=>{equipmentCatalogStatus='No se pudo cargar el catálogo de equipo: '+error.message;});
let rolled = {};
const DRAFT_KEY_BASE='dm-station-html-builder-draft-v2';
const draftKeyForCampaign=campaignId=>campaignId?DRAFT_KEY_BASE+':'+encodeURIComponent(campaignId):DRAFT_KEY_BASE;
let draftLoadedForCampaignId=null;
function restoreBuilderDraft(campaignId){
  builder=freshBuilder();rolled={};
  builderStep=0;classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));classChosen=false;speciesSlideIndex=0;speciesSetup=false;speciesChosen=false;
  backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));backgroundSetup=false;backgroundChosen=false;portraitGalleryOpen=false;nameGender='Hombre';
  try{
    const saved=JSON.parse(localStorage.getItem(draftKeyForCampaign(campaignId))||'null');
    if(saved&&saved.version===1&&saved.data&&typeof saved.data==='object'){
      builder={...builder,...saved.data};
      rolled=saved.rolled&&typeof saved.rolled==='object'?saved.rolled:{};
      builderStep=(()=>{const oldStep=Math.max(0,Math.min(11,Number(saved.step)||0));return [0,2,3,1,5,6,7,8,9,4,10,11][oldStep];})();
      classSlideIndex=Math.max(0,Math.min(11,Number(saved.classSlide??Math.max(0,CLASSES.indexOf(builder.className)))));
      classChosen=saved.classChosen===undefined?builderStep>=2:Boolean(saved.classChosen);
      speciesSlideIndex=Math.max(0,Math.min(9,Number(saved.speciesSlide??Math.max(0,SPECIES.indexOf(builder.species)))));
      speciesSetup=saved.speciesSetup===undefined?builderStep>=3:Boolean(saved.speciesSetup);
      speciesChosen=saved.speciesChosen===undefined?builderStep>=3:Boolean(saved.speciesChosen);
      backgroundSlideIndex=Math.max(0,Math.min(15,Number(saved.backgroundSlide??Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background)))));
      backgroundSetup=saved.backgroundSetup===undefined?builderStep>=2:Boolean(saved.backgroundSetup);
      backgroundChosen=saved.backgroundChosen===undefined?builderStep>=2:Boolean(saved.backgroundChosen);
    }
  }catch{}
  draftLoadedForCampaignId=campaignId??null;
}
restoreBuilderDraft(htmlCreatorSceneContext.campaignId);
let draftSaveTimer;
function persistBuilderDraftNow(){
  clearTimeout(draftSaveTimer);
  try{
    localStorage.setItem(draftKeyForCampaign(htmlCreatorSceneContext.campaignId),JSON.stringify({version:1,data:builder,rolled,step:builderStep,classSlide:classSlideIndex,classChosen,speciesSlide:speciesSlideIndex,speciesSetup,speciesChosen,backgroundSlide:backgroundSlideIndex,backgroundSetup,backgroundChosen}));
    return true;
  }catch(error){
    console.error('No se pudo guardar el borrador del creador:',error);
    if(message){message.textContent='No se pudo guardar el borrador en este dispositivo. Comprueba el espacio disponible y vuelve a intentarlo.';message.classList.add('error');}
    return false;
  }
}
function saveBuilderDraft(){clearTimeout(draftSaveTimer);draftSaveTimer=setTimeout(()=>{draftSaveTimer=null;persistBuilderDraftNow();},250);}
function normalizeEquipmentName(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function resolveStartingItem(rawName,selectedTools=[]){
 const raw=String(rawName||'').trim();
 const clean=raw.replace(/^(un|una|el|la|los|las|unos|unas)\s+/i,'').trim();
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
 const currency=[...text.matchAll(/(\d+)\s*po\b/gi)].reduce((sum,m)=>sum+Number(m[1]||0),0);
 const equipmentText=text.replace(/\s+y\s+\d+\s*po\b/gi,'').replace(/\d+\s*po\b/gi,'').replace(/\s+y\s+/gi,', ');
 const entries=[];
 for(let part of equipmentText.split(',')){
  part=part.trim().replace(/[.;:]$/,'');if(!part)continue;
  const qm=part.match(/^(\d+)\s+(.+)$/);const quantity=qm?Math.max(1,Number(qm[1])):1;
  let rawName=qm?qm[2]:part;
  const item=resolveStartingItem(rawName,selectedTools);
  const existing=entries.find(x=>x.name===item.name&&x.resolved===item.resolved&&x.variant===item.variant&&x.selection===item.selection);
  if(existing)existing.quantity+=quantity;else entries.push({...item,quantity});
 }
 return {items:entries,currencyGold:currency};
}
function getSelectedStartingEquipment(){
 const bgText=builder.backgroundEquipmentChoice==='B'?'50 po':(BACKGROUND_EQUIPMENT[builder.background]||'');
 const classText=builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'';
 const bgTools=[builder.backgroundToolChoice].filter(Boolean);
 const classTools=['Monje','Bardo'].includes(builder.className)?builder.classToolsChoices:[];
 const bg=parseStartingEquipment(bgText,bgTools),cl=parseStartingEquipment(classText,classTools);
 return {items:[...bg.items.map(x=>({...x,source:'Trasfondo'})),...cl.items.map(x=>({...x,source:'Clase'}))],currencyGold:bg.currencyGold+cl.currencyGold,unresolved:[...bg.items,...cl.items].filter(x=>!x.resolved)};
}
function esc(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function readCharacters(options={}) {
  return CharacterStorageHTML.list({campaignId:htmlCreatorSceneContext.campaignId,...options});
}
function openCharacterSheet(id) {
  flushSheetAutosave();
  activeCharacterId=id;
  showView('sheet');
}
let libraryRenderRequestId=0;
function isCurrentLibraryResult(requestId,campaignId,latestRequestId,currentCampaignId){return requestId===latestRequestId&&campaignId===currentCampaignId;}
async function renderLibrary() {
  const requestId=++libraryRenderRequestId,campaignId=htmlCreatorSceneContext.campaignId;
  list.replaceChildren();
  try {
    const characters = await readCharacters({includeUnassigned:Boolean(campaignId)});
    if(!isCurrentLibraryResult(requestId,campaignId,libraryRenderRequestId,htmlCreatorSceneContext.campaignId))return;
    const campaignCharacters = htmlCreatorSceneContext.campaignId
      ? characters.filter(character => character.campaignId === htmlCreatorSceneContext.campaignId)
      : characters.filter(character => character.campaignId == null);
    const unassignedCharacters = htmlCreatorSceneContext.campaignId
      ? characters.filter(character => character.campaignId == null)
      : [];

    if (!campaignCharacters.length && !unassignedCharacters.length) {
      const empty=document.createElement('div');
      empty.className='empty-state';
      empty.textContent=htmlCreatorSceneContext.campaignId?'Esta campaña todavía no tiene personajes. Crea uno para añadirlo a su biblioteca.':'Abre el creador desde una campaña de DM Station para acceder a su biblioteca. Los personajes antiguos sin campaña se muestran aquí.';
      list.append(empty);
      return;
    }

    const appendCard = (character, unassigned = false) => {
      const card=document.createElement('article');card.className='character-card';
      const title=document.createElement('h3');title.textContent=character.name;
      if(character.portrait){const portrait=document.createElement('img');portrait.className='library-portrait';portrait.loading='lazy';portrait.decoding='async';portrait.src=character.portrait;portrait.alt='Retrato de '+character.name;card.append(portrait);}
      const details=document.createElement('p');details.textContent=[character.species||'Especie pendiente',character.characterClass||'Clase pendiente','Nivel '+character.level].join(' · ');
      const concept=document.createElement('p');concept.textContent=character.concept||'Sin concepto registrado.';
      const actions=document.createElement('div');actions.className='card-actions';

      if(unassigned){
        const assign=document.createElement('button');assign.type='button';assign.className='primary';assign.textContent='Asignar a esta campaña';
        assign.addEventListener('click',async()=>{
          assign.disabled=true;
          try{
            await CharacterStorageHTML.assignToCampaign(character.id,htmlCreatorSceneContext.campaignId);
            await renderLibrary();
            await publishHtmlCharacters();
          }catch(error){assign.disabled=false;message.textContent='No se pudo asignar el personaje: '+error.message;}
        });
        actions.append(assign);
      }else{
        const open=document.createElement('button');open.type='button';open.className='primary';open.textContent='Abrir hoja';open.addEventListener('click',()=>openCharacterSheet(character.id));
        actions.append(open);
      }

      const remove=document.createElement('button');remove.type='button';remove.className='delete-button';remove.textContent='Eliminar personaje';
      remove.addEventListener('click',async()=>{
        if(!await showCreatorDialog('¿Eliminar a '+(character.name||'este personaje')+'?',{kind:'confirm',title:'Eliminar personaje'}))return;
        await CharacterStorageHTML.remove(character.id);
        await renderLibrary();
        await publishHtmlCharacters();
      });
      actions.append(remove);
      card.append(title,details,concept,actions);list.append(card);
    };

    campaignCharacters.forEach(character=>appendCard(character,false));
    if(unassignedCharacters.length){
      const heading=document.createElement('h2');heading.className='library-section-heading';heading.textContent='Personajes sin campaña';
      const note=document.createElement('p');note.className='library-section-note';note.textContent='Son personajes guardados antes de separar las bibliotecas. Asígnalos aquí si pertenecen a esta campaña; seguirán sin asignar hasta que elijas una.';
      list.append(heading,note);
      unassignedCharacters.forEach(character=>appendCard(character,true));
    }
  } catch(error) {
    if(!isCurrentLibraryResult(requestId,campaignId,libraryRenderRequestId,htmlCreatorSceneContext.campaignId))return;
    const box=document.createElement('div');box.className='empty-state';box.textContent='Error al abrir la biblioteca: '+error.message;list.replaceChildren(box);
  }
}
function showCreatorDialog(message,{kind='alert',title='DM Station'}={}) {
 return new Promise(resolve=>{
  const overlay=document.createElement('div');overlay.className='creator-dialog-overlay';
  overlay.innerHTML='<section class="creator-dialog" role="dialog" aria-modal="true" aria-labelledby="creator-dialog-title"><h2 id="creator-dialog-title"></h2><p class="creator-dialog-message"></p><div class="creator-dialog-actions"></div></section>';
  overlay.querySelector('h2').textContent=title;overlay.querySelector('.creator-dialog-message').textContent=message;
  const actions=overlay.querySelector('.creator-dialog-actions');
  const finish=value=>{overlay.remove();resolve(value)};
  if(kind==='confirm'){const cancel=document.createElement('button');cancel.type='button';cancel.className='creator-dialog-secondary';cancel.textContent='Cancelar';cancel.onclick=()=>finish(false);actions.append(cancel);}
  const accept=document.createElement('button');accept.type='button';accept.className='creator-dialog-primary';accept.textContent='Aceptar';accept.onclick=()=>finish(kind==='confirm');actions.append(accept);
  overlay.addEventListener('click',e=>{if(e.target===overlay)finish(false)});
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();finish(false)}});
  document.body.append(overlay);accept.focus();
 });
}
function creatorDialogStyles(){
 if(document.querySelector('#creator-dialog-styles'))return;
 const style=document.createElement('style');style.id='creator-dialog-styles';style.textContent='.creator-dialog-overlay{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:20px;background:rgba(5,7,15,.78);backdrop-filter:blur(5px)}.creator-dialog{width:min(440px,100%);padding:24px;border:1px solid rgba(196,174,116,.45);border-radius:14px;background:#171a27;color:#f3f0e8;box-shadow:0 24px 80px #000b}.creator-dialog h2{margin:0 0 12px;font-size:1.2rem;color:#e5d2a0}.creator-dialog-message{margin:0;line-height:1.55;white-space:pre-wrap}.creator-dialog-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:24px}.creator-dialog-actions button{padding:9px 18px;border-radius:8px;border:1px solid #82734f;cursor:pointer}.creator-dialog-primary{background:#b79a5b;color:#17140e;font-weight:700}.creator-dialog-secondary{background:#292d3c;color:#eee}';
 document.head.append(style);
}
creatorDialogStyles();

function showView(name) {
  if(name!=='sheet'&&document.querySelector('#sheet')?.classList.contains('active'))flushSheetAutosave();
  for(const view of views) document.querySelector('#'+view).classList.toggle('active',view===name);
  document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===name));
  if(name==='builder') renderBuilder();
  if(name==='sheet') renderCharacterSheet();
}
async function startBuilder(){
 if(document.querySelector('#builder')?.classList.contains('active')){renderBuilder();return;}
 let hasDraft=false;try{hasDraft=Boolean(localStorage.getItem(draftKeyForCampaign(htmlCreatorSceneContext.campaignId)));}catch{}
 if(hasDraft&&await showCreatorDialog('Hay un borrador de creación guardado en este dispositivo. ¿Quieres continuar donde lo dejaste?\n\nSi eliges cancelar, comenzarás una creación nueva.',{kind:'confirm',title:'Recuperar borrador'})){showView('builder');return;}
 if(hasDraft)try{localStorage.removeItem(draftKeyForCampaign(htmlCreatorSceneContext.campaignId));}catch{}
 builder=freshBuilder();builderStep=0;classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));classChosen=false;speciesSlideIndex=0;speciesSetup=false;speciesChosen=false;backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));backgroundSetup=false;backgroundChosen=false;portraitGalleryOpen=false;nameGender='Hombre';rolled={};
 showView('builder');saveBuilderDraft();
}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>button.dataset.view==='builder'?startBuilder():showView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>{if(button.dataset.go==='builder'){startBuilder();return;}if(button.dataset.go==='library'&&document.querySelector('#builder')?.classList.contains('active'))persistBuilderDraftNow();showView(button.dataset.go);}));

function options(values,selected) { return values.map(v=>'<option value="'+esc(v)+'" '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join(''); }
function selectField(label,name,values,selected,empty='') {
  return '<label>'+label+'<select name="'+name+'">'+(empty?'<option value="">'+empty+'</option>':'')+options(values,selected)+'</select></label>';
}
function pointCost() { return Object.values(builder.abilities).reduce((sum,v)=>sum+(POINT_COST[v]??99),0); }
function abilityColorKey(name){return ({'Fuerza':'strength','Destreza':'dexterity','Constitución':'constitution','Inteligencia':'intelligence','Sabiduría':'wisdom','Carisma':'charisma'})[name]||'';}
function renderAbilities() {
  const allowed=BACKGROUNDS[builder.background].abilities;
  let scores='';
  for(const ability of ABILITIES) {
    const abilityIndex=ABILITIES.indexOf(ability),controlId='ability-score-'+abilityIndex,labelId='ability-name-'+abilityIndex;
    let control='';
    if(builder.abilityMethod==='standard') {
      control='<select id="'+controlId+'" aria-label="Puntuación de '+ability+'" data-ability="'+ability+'">'+options(STANDARD,builder.abilities[ability])+'</select>';
    } else if(builder.abilityMethod==='free') {
      control='<input id="'+controlId+'" type="number" min="1" max="20" step="1" aria-label="Puntuación de '+ability+'" data-ability="'+ability+'" value="'+builder.abilities[ability]+'">';
    } else if(builder.abilityMethod==='pointBuy') {
      control='<div class="score-stepper" role="group" aria-labelledby="'+labelId+'"><button type="button" aria-label="Restar 1 a '+ability+'" data-adjust="'+ability+'" data-delta="-1">−</button><strong>'+builder.abilities[ability]+'</strong><button type="button" aria-label="Sumar 1 a '+ability+'" data-adjust="'+ability+'" data-delta="1">+</button></div>';
    } else {
      control='<div class="score-stepper" role="group" aria-labelledby="'+labelId+'"><strong>'+ (builder.abilities[ability]||'—') +'</strong><button type="button" aria-label="Tirar 4d6 para '+ability+'" data-roll="'+ability+'">Tirar 4d6</button></div>';
    }
    scores+='<div class="ability-row" data-ability-color="'+abilityColorKey(ability)+'"><span id="'+labelId+'">'+ability+'</span>'+control+'</div>';
  }
  const increases='<div class="choice-grid">'+selectField('Modo de aumentos','increaseMode',['two','three'],builder.increaseMode).replace('>two</option>','>Dos características: +2 y +1</option>').replace('>three</option>','>Tres características: +1 cada una</option>')+
    selectField('Primer aumento','increaseA',allowed,builder.increaseA)+
    (builder.increaseMode==='two'?selectField('Segundo aumento (+1)','increaseB',allowed,builder.increaseB):selectField('Segundo aumento','increaseB',allowed,builder.increaseB))+
    (builder.increaseMode==='three'?selectField('Tercer aumento','increaseC',allowed,builder.increaseC):'')+'</div>';
  return '<section class="builder-section"><h3>Características</h3><div data-wizard-group="ability-scores"><p class="muted">Elige un método de generación. Los aumentos del trasfondo se aplican después y no pueden superar 20.</p>'+
    selectField('Método','abilityMethod',['standard','pointBuy','roll','free'],builder.abilityMethod).replace('>standard</option>','>Arreglo estándar</option>').replace('>pointBuy</option>','>Compra de puntos</option>').replace('>roll</option>','>Tirar dados</option>').replace('>free</option>','>Asignación libre</option>')+
    '<div class="ability-grid">'+scores+'</div>'+
    (builder.abilityMethod==='pointBuy'?'<p class="validation '+(pointCost()>27?'error':'')+'">Coste: '+pointCost()+' / 27 puntos. Valores permitidos: 8 a 15.</p>':'')+
    (builder.abilityMethod==='roll'?'<p class="muted">Tira 4d6 y descarta el dado más bajo para cada característica. Puedes repetir una tirada antes de guardar.</p>':'')+'</div><div data-wizard-group="ability-increases"><h4>Aumentos de característica del trasfondo</h4>'+increases+selectField('Alineamiento','alignment',['Legal bueno','Neutral bueno','Caótico bueno','Legal neutral','Neutral','Caótico neutral','Legal malvado','Neutral malvado','Caótico malvado'],builder.alignment)+'</div></section>';
}
const BUILDER_STEPS=['Retrato','Trasfondo','Especie','Clase y competencias','Idiomas','Características','Aumentos y alineamiento','Maestrías con armas','Equipo inicial','Magia y conjuros','Detalles del personaje','Revisión'];
function builderStepForError(error){
 const e=error.toLowerCase();
 if(/maestrías/.test(e))return 7;
 if(/habilidad de clase|habilidades de clase|herramientas de clase|pericias|aptitud especial de clase|clase válida/.test(e))return 3;
 if(/especie|humano|elfo|linaje|dote adicional/.test(e))return 2;
 if(/trasfondo|dote del trasfondo|herramienta indicada|herramienta válida|equipo del trasfondo/.test(e))return 1;
 if(/idioma/.test(e))return 4;
 if(/puntuación|compra de puntos|arreglo estándar|dados para las seis|característica/.test(e)&&!/aumentos|aumento/.test(e))return 5;
 if(/aumentos|aumento|alineamiento/.test(e))return 6;
 if(/equipo|instrumento musical inicial/.test(e))return 8;
 if(/conjuro|truco|grimorio|magia/.test(e))return 9;
 if(/nombre del personaje|personalidad|ideal|vínculo|defecto|apariencia|jugador/.test(e))return 10;
 if(/competencia|duplicad/.test(e))return 3;
 if(/clase/.test(e))return 3;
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
 nav.querySelectorAll('[data-step]').forEach(button=>button.addEventListener('click',()=>{const target=Number(button.dataset.step);if(target<=builderStep){if(target===1)backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));if(target===2)speciesSlideIndex=Math.max(0,SPECIES.indexOf(builder.species));if(target===3)classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));builderStep=target;renderBuilder();saveBuilderDraft();}}));
}
function setBuilderStepVisibility(){
 const g=builderStepSections();
 const classSkillGroup=g.cl?.querySelector('[data-wizard-group="class-skills"]');
 let classSkillSection=null;
 if(classSkillGroup){
  classSkillSection=document.createElement('section');
  classSkillSection.className='builder-section builder-class-skills-section';
  const heading=document.createElement('h3');heading.textContent='Competencias de clase';
  classSkillSection.append(heading,classSkillGroup);
  builderContent.insertBefore(classSkillSection,g.cl?.nextSibling||null);
 }
 const nameLabel=g.identity?.querySelector('input[name="name"]')?.closest('label');
 if(nameLabel&&g.sp&&!g.sp.contains(nameLabel))g.sp.insertBefore(nameLabel,g.sp.children[1]||null);
 const personalGrid=g.bg?.querySelector('textarea[name="personality"]')?.closest('.field-grid');
 if(personalGrid&&g.identity&&!g.identity.contains(personalGrid))g.identity.querySelector('[data-wizard-group="identity-details"]')?.append(personalGrid);
 const generateButton=g.bg?.querySelector('[data-generate-background]')?.parentElement;
 if(generateButton&&g.identity&&!g.identity.contains(generateButton))g.identity.querySelector('[data-wizard-group="identity-details"]')?.append(generateButton);
 const hide=el=>{if(el)el.hidden=true;},show=el=>{if(el)el.hidden=false;};
 Object.values(g).flat().filter(Boolean).forEach(hide);
 hide(classSkillSection);
 const groups=(section,names,visible)=>{section?.querySelectorAll('[data-wizard-group]').forEach(el=>el.hidden=true);if(visible)(Array.isArray(names)?names:[names]).forEach(name=>show(section?.querySelector('[data-wizard-group="'+name+'"]')));};
 if(builderStep===0){show(g.identity);groups(g.identity,'identity-concept',true);}
 if(builderStep===1){show(g.bg);groups(g.bg,['background-pick','background-choices'],true);const pick=g.bg?.querySelector('[data-wizard-group="background-pick"]'),choices=g.bg?.querySelector('[data-wizard-group="background-choices"]');if(pick)pick.hidden=false;if(choices)choices.hidden=!backgroundSetup;}
 if(builderStep===2){show(g.sp);const pick=g.sp?.querySelector('[data-wizard-group="species-pick"]'),choices=g.sp?.querySelector('[data-wizard-group="species-choices"]');if(pick)pick.hidden=false;if(choices)choices.hidden=!speciesSetup;}
 if(builderStep===3){show(g.cl);groups(g.cl,'class-pick',true);if(classChosen&&builder.className===CLASSES[classSlideIndex]){show(classSkillSection);if(classSkillGroup)show(classSkillGroup);}}
 if(builderStep===4){show(g.language);show(g.cl);groups(g.cl,'class-language',true);}
 
 if(builderStep===5||builderStep===6){show(g.ability);groups(g.ability,builderStep===5?'ability-scores':'ability-increases',true);}
 if(builderStep===7){show(g.cl);groups(g.cl,'class-mastery',true);}
 if(builderStep===8){show(g.cl);groups(g.cl,'class-equipment',true);g.equipment.forEach(show);g.backgroundEquipment.forEach(show);}
 if(builderStep===9){show(g.cl);groups(g.cl,'class-magic',true);}
 if(builderStep===10){show(g.identity);groups(g.identity,'identity-details',true);}
 if(builderStep===11){
  const summary=document.createElement('section');summary.className='builder-section builder-review';
  const adjusted=validateBuilder().adjusted;
  const starting=getSelectedStartingEquipment();
  const reviewRows=[
   ['Concepto',builder.concept],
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
  const abilityCards=ABILITIES.map(ability=>{const score=Number(adjusted?.[ability]??builder.abilities[ability]);const mod=Math.floor((score-10)/2);return '<div class="builder-review-stat"><span>'+esc(ability)+'</span><strong>'+score+'</strong><small>'+(mod>=0?'+':'')+mod+'</small></div>';}).join('');
  const reviewDetails=[['Salvaciones',CLASS_SAVES[builder.className]],['Dado de golpe','d'+CLASS_HIT_DIE[builder.className]],...reviewRows.filter(([label])=>label!=='Características finales')].filter(([,value])=>String(value??'').trim());
  summary.innerHTML='<h3>Revisión y creación</h3><section class="builder-review-identity"><span class="builder-review-kicker">AVENTURERO · NIVEL 1</span><h4>'+esc(builder.name||'Personaje sin nombre')+'</h4><p>'+esc(builder.species)+' · '+esc(builder.className)+' · '+esc(builder.background)+'</p></section><section class="builder-review-section"><h4>Características</h4><div class="builder-review-stats">'+abilityCards+'</div></section><section class="builder-review-section builder-review-details"><h4>Competencias y elecciones</h4>'+reviewDetails.map(([label,value])=>'<div><span>'+esc(label)+'</span><p>'+esc(value)+'</p></div>').join('')+'</section>'+(starting.unresolved.length?'<p class="validation">Hay elementos del equipo inicial que requieren revisión: '+esc(starting.unresolved.map(x=>x.raw).join(', '))+'</p>':'')+'<p>Comprueba las elecciones antes de crear el personaje.</p>';
  builderContent.append(summary);
 }
}
function generateLocalCharacterName(){const names=['Aldren','Brina','Caelan','Darian','Elira','Faelan','Galen','Ilyra','Kael','Liora','Maeron','Neris','Orin','Sylva','Thalen','Vaela'];const surnames=['Valdoria','Piedra Gris','Viento Norte','de la Aurora','Hojaplata','Umbría','del Roble','Río Claro'];builder.name=names[Math.floor(Math.random()*names.length)]+' '+surnames[Math.floor(Math.random()*surnames.length)];}
function chooseBuilderSpecies(value){
 const changed=builder.species!==value;
 if(changed){
  builder.speciesChoice=(SPECIES_CHOICES[value]?.length===1?SPECIES_CHOICES[value][0]:'');builder.speciesSkill='';builder.speciesMagicAbility='';builder.speciesSize=(SPECIES_RULES[value]?.sizes||[])[0]||'';builder.speciesBreathShape='Cono';builder.speciesFeatChoices=[];builder.speciesMagic={cantrips:[],spell:'',ability:builder.speciesMagic?.ability||'Inteligencia'};
  builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];
  if(value==='Humano')builder.speciesExtraFeat='Habilidoso';
 }
 builder.species=value;speciesChosen=true;speciesSetup=true;if(!builder.name.trim())generateLocalCharacterName();
}
function chooseBuilderClass(next){
 if(builder.className!==next){builder.className=next;builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.classSpellSelectionMode='manual';builder.classCantrips=[];builder.classSpells=[];builder.wizardSpellbook=[];builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];builder.rogueLanguage='';builder.weaponMasteries=[];builder.classSpecialChoice=(CLASS_SPECIALS[next]?.options||[]).length===1?CLASS_SPECIALS[next].options[0]:'';builder.classEquipmentChoice='A';if(builder.abilityMethod==='standard')applyStandard();}
 classChosen=true;
}
function chooseBuilderBackground(value){
 const changed=builder.background!==value;
 if(changed){
  const nextFeat=BACKGROUNDS[value].feat;
  if(builder.species==='Humano'&&builder.speciesExtraFeat===nextFeat){builder.speciesExtraFeat=ORIGIN_FEATS.find(feat=>feat!==nextFeat)||'Habilidoso';builder.speciesFeatChoices=[];builder.speciesMagic={cantrips:[],spell:'',ability:builder.speciesMagic?.ability||'Inteligencia'};}
  builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];
  builder.speciesSkill='';builder.speciesFeatChoices=[];builder.speciesMagic={cantrips:[],spell:'',ability:builder.speciesMagic?.ability||'Inteligencia'};
  const availableBackgroundTools=backgroundToolOptionsForRender(value);builder.backgroundToolChoice=availableBackgroundTools.length===1?availableBackgroundTools[0]:'';
  builder.backgroundFeatChoices=[];builder.backgroundMagic={cantrips:[],spell:'',ability:builder.backgroundMagic?.ability||'Inteligencia'};
  builder.backgroundEquipmentChoice='A';builder.feat=nextFeat;builder.increaseA=BACKGROUNDS[value].abilities[0];builder.increaseB=BACKGROUNDS[value].abilities[1];builder.increaseC=BACKGROUNDS[value].abilities[2];
 }
 builder.background=value;backgroundChosen=true;backgroundSetup=true;
}
function builderWizardNext(){
 if(builderStep===1)chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);
 if(builderStep===2)chooseBuilderSpecies(SPECIES[speciesSlideIndex]);
 if(builderStep===3)chooseBuilderClass(CLASSES[classSlideIndex]);
 if(builderStep<11){
  const stepErrors=validateBuilder().errors.filter(error=>builderStepForError(error)<=builderStep);
  if(stepErrors.length){message.textContent=stepErrors.join(' ');message.classList.add('error');return;}
 }
 if(builderStep===11){
  const {errors}=validateBuilder();
  if(errors.length){builderStep=builderStepForError(errors[0]);message.textContent=errors.join(' ');message.classList.add('error');renderBuilder();return;}
  form.requestSubmit();return;
 }
 builderStep=Math.min(11,builderStep+1);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();
}
let lastAnnouncedBuilderStep = null;
function announceBuilderStep(){
 if(lastAnnouncedBuilderStep===builderStep)return;
 lastAnnouncedBuilderStep=builderStep;
 let live=document.getElementById('builder-step-live');
 if(!live){
  live=document.createElement('div');live.id='builder-step-live';live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.setAttribute('aria-atomic','true');
  live.style.cssText='position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
  builderContent.parentElement.insertBefore(live,builderContent);
 }
 const group=builderContent.querySelector('[data-wizard-group]:not([hidden])');
 const section=group?.closest('.builder-section');
 const heading=group?.querySelector('h4,h3')||section?.querySelector('h3');
 const title=(heading?.textContent||'Creación del personaje').trim();
 live.textContent='Paso '+(builderStep+1)+' de 12: '+title;
 if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}
}
function renderBuilder() {
  if(builder.species&&!(SPECIES_RULES[builder.species]?.sizes||[]).includes(builder.speciesSize))builder.speciesSize=(SPECIES_RULES[builder.species]?.sizes||[])[0]||'';
  if(builderStep===1)chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);
  if(builderStep===2)chooseBuilderSpecies(SPECIES[speciesSlideIndex]);
  if(builderStep===3)chooseBuilderClass(CLASSES[classSlideIndex]);
  normalizeBuilderSkillChoices();
  const bg=BACKGROUNDS[builder.background], speciesOptions=SPECIES_CHOICES[builder.species]||[], cls=CLASS_SKILLS[builder.className];
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));
  const speciesSkillOptions=(builder.species==='Elfo'?['Percepción','Perspicacia','Supervivencia']:builder.species==='Humano'?STANDARD_SKILLS:[]).filter(skill=>!bg.skills.includes(skill)&&!featSkills.includes(skill)&&!builder.classSkills.includes(skill));
  const lineageLabel=builder.species==='Dracónido'?'Linaje dracónico':builder.species==='Elfo'?'Linaje élfico':builder.species==='Gnomo'?'Linaje gnomo':builder.species==='Goliat'?'Linaje gigante':'Legado infernal';
  const lineage=speciesOptions.length?selectField(lineageLabel,'speciesChoice',speciesOptions,builder.speciesChoice,'Elige una opción'):'';
  const speciesRule=SPECIES_RULES[builder.species]||{};
  const special=CLASS_SPECIALS[builder.className]||null;
  const featOptions=featChoicesFor(bg.feat);
  const humanFeatOptions=ORIGIN_FEATS.filter(f=>f!==bg.feat);
  const classWeaponCount=builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0;
  const masteryOptions=WEAPON_MASTERY_OPTIONS.filter(w=>builder.className==='Bárbaro'?!['Arco corto','Arco largo','Ballesta de mano','Ballesta pesada','Ballesta ligera','Cerbatana','Honda','Mosquete','Pistola','Dardo'].includes(w):builder.className==='Pícaro'?['Bastón','Daga','Garrote','Garrote grande','Hacha de mano','Hoz','Jabalina','Lanza','Martillo ligero','Maza','Arco corto','Ballesta ligera','Dardo','Honda','Cimitarra','Espada corta','Estoque','Látigo','Ballesta de mano'].includes(w):true);
  const toolRule=CLASS_TOOL_RULES[builder.className]||{fixed:[],count:0,options:[]};
  const speciesSkillMarkup=builder.species==='Elfo'?'<label>Competencia adicional del elfo<select name="speciesSkill"><option value="">Elige una habilidad</option>'+speciesSkillOptions.map(skill=>'<option value="'+esc(skill)+'" '+(builder.speciesSkill===skill?'selected':'')+' '+((bg.skills.includes(skill)||featSkills.includes(skill))&&builder.speciesSkill!==skill?'disabled':'')+'>'+esc(skill)+'</option>').join('')+'</select></label>':builder.species==='Humano'?selectField('Ganas competencia en una habilidad adicional','speciesSkill',speciesSkillOptions,builder.speciesSkill,'Elige una habilidad'):'';
  const eligibleSkills=[...new Set([...bg.skills,...builder.classSkills,builder.speciesSkill,...featSkills].filter(Boolean))];
  const backgroundTool=/a elección|a elegir/i.test(bg.tool||'')?builder.backgroundToolChoice:(bg.tool||'');
  const blockedTools=[backgroundTool,...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>FEAT_GEAR_CHOICES.includes(x));
  const spellCounts=CLASS_SPELL_COUNTS[builder.className]||null;
  const spellList=CLASS_SPELL_LISTS[builder.className]||null;
  const bonusCantrip=(builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista');
  const requiredCantrips=(spellCounts?.cantrips||0)+(bonusCantrip?1:0);
  const classCantripsMarkup=spellCounts&&spellCounts.cantrips?checkboxGroup('classCantrips','Trucos de clase',spellList.cantrips,builder.classCantrips,requiredCantrips):'';
  const wizardBookMarkup=builder.className==='Mago'?checkboxGroup('wizardSpellbook','Libro de conjuros: elige 6',spellList.level1,builder.wizardSpellbook,spellCounts.spellbook):'';
  const classSpellOptions=builder.className==='Mago'?builder.wizardSpellbook:spellList?.level1||[];
  const classSpellsMarkup=spellCounts&&spellCounts.spells?checkboxGroup('classSpells',builder.className==='Mago'?'Conjuros preparados (elige 4 del libro)':'Conjuros de nivel 1',classSpellOptions,builder.classSpells,spellCounts.spells):'';
  const classSpellModeMarkup=spellCounts?'<div class="builder-subsection"><h4>Selección de magia</h4><p class="muted">Puedes elegir cada conjuro manualmente o cargar una propuesta inicial editable.</p><label class="check-option"><input type="radio" name="classSpellSelectionMode" value="manual" '+(builder.classSpellSelectionMode==='manual'?'checked':'')+'> Elegir manualmente</label><label class="check-option"><input type="radio" name="classSpellSelectionMode" value="suggested" '+(builder.classSpellSelectionMode==='suggested'?'checked':'')+'> Usar selección sugerida</label></div>':'';
  const classSpellMarkup=spellCounts?'<div class="builder-subsection"><h4>Magia inicial</h4>'+classSpellModeMarkup+classCantripsMarkup+wizardBookMarkup+classSpellsMarkup+'</div>':'';
  const allClassCantrips=[...new Set(Object.values(CLASS_SPELL_LISTS).flatMap(x=>x.cantrips))].sort();
  const warlockTomeMarkup=builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto del grimorio'?'<div class="builder-subsection"><p class="muted">Libro de las sombras: elige tres trucos y dos conjuros de nivel 1 con la etiqueta Ritual. Las opciones que ya conoces por tu clase no se ofrecen de nuevo.</p>'+checkboxGroup('warlockTomeCantrips','Trucos del grimorio',allClassCantrips.filter(x=>!builder.classCantrips.includes(x)||builder.warlockTomeCantrips.includes(x)),builder.warlockTomeCantrips,3)+checkboxGroup('warlockTomeRituals','Conjuros rituales',WARLOCK_TOME_RITUALS.filter(x=>!builder.classSpells.includes(x)||builder.warlockTomeRituals.includes(x)),builder.warlockTomeRituals,2)+'</div>':'';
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
  const speciesSize=(speciesRule.sizes||[]).length>1?selectField('Tamaño','speciesSize',speciesRule.sizes,builder.speciesSize,'Selecciona un tamaño'):((speciesRule.sizes||[]).length===1?'<p class="builder-fixed-size"><strong>Tamaño:</strong> '+esc(speciesRule.sizes[0])+'</p>':'');
  const speciesMagic=speciesRule.magicAbility?selectField('Aptitud mágica del linaje','speciesMagicAbility',MAGIC_ABILITIES,builder.speciesMagicAbility,'Selecciona una aptitud mágica'):'';
  const skillBoxes=cls.options.map(skill=>{const unavailable=bg.skills.includes(skill)||(SPECIES.includes(builder.species)&&skill===builder.speciesSkill)||featSkills.includes(skill)||(!builder.classSkills.includes(skill)&&builder.classSkills.length>=cls.count);return '<label class="check-option"><input type="checkbox" name="classSkills" value="'+esc(skill)+'" '+(builder.classSkills.includes(skill)?'checked':'')+' '+(unavailable?'disabled':'')+'> '+esc(skill)+'</label>';}).join('');
  const backgroundToolOptions=backgroundToolOptionsForRender(builder.background);
  builderContent.innerHTML=
    
    '<section class="builder-section"><h3>Detalles del personaje</h3><div data-wizard-group="identity-concept"><div class="portrait-editor">'+(builder.portrait&&!portraitGalleryOpen?'<div class="builder-portrait-selected"><img class="builder-portrait" src="'+builder.portrait+'" alt="Retrato seleccionado"><span>Retrato seleccionado</span><button type="button" class="secondary" data-open-portrait-gallery>Cambiar retrato</button></div>':'<div class="portrait-placeholder">Sin retrato seleccionado</div><label>Subir retrato<input name="portraitFile" type="file" accept="image/*"></label>'+(builder.portrait?'<button type="button" class="secondary" data-clear-portrait>Quitar retrato</button>':'')+'<small class="muted">Elige un retrato de la galería o sube una imagen de hasta 8 MB.</small><div class="portrait-picker-grid">'+BUILDER_PORTRAITS_HTML.map(path=>'<button type="button" class="portrait-picker-option '+(builder.portrait===path?'selected':'')+'" data-portrait="'+esc(path)+'" aria-label="Elegir retrato"><img src="'+esc(path)+'" alt="" loading="lazy"></button>').join('')+'</div>')+'</div></div><div data-wizard-group="identity-details"><div class="field-grid"><label>Edad<input name="age" maxlength="40" value="'+esc(builder.age)+'" placeholder="Edad"></label><label>Altura<input name="height" maxlength="40" value="'+esc(builder.height)+'" placeholder="Altura"></label></div><label>Apariencia<textarea name="appearance" rows="2" maxlength="500">'+esc(builder.appearance)+'</textarea></label></div></section>'+
    '<section class="builder-section"><h3>Clase</h3><div data-wizard-group="class-pick"><section class="builder-class-flyer" aria-label="Información de la clase '+esc(CLASSES[classSlideIndex])+'"><div class="builder-class-topline"><span>MANUAL DEL JUGADOR</span><span>CLASE DE AVENTURERO</span></div><div class="builder-class-title-row"><button type="button" class="builder-class-arrow" data-class-prev aria-label="Clase anterior">‹</button><h4 class="builder-class-title">'+esc(CLASSES[classSlideIndex])+'</h4><button type="button" class="builder-class-arrow" data-class-next aria-label="Clase siguiente">›</button></div><div class="builder-class-select-row"><div class="builder-class-tags"><span>'+esc(CLASS_PRIMARY[CLASSES[classSlideIndex]])+'</span><span>Salvaciones: '+esc(CLASS_SAVES[CLASSES[classSlideIndex]])+'</span><span>Dado de golpe: d'+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+'</span></div></div><div class="builder-class-content"><aside class="builder-class-learn"><div class="builder-class-emblem-button '+(classChosen&&builder.className===CLASSES[classSlideIndex]?'chosen':'')+'" aria-hidden="true"><span class="builder-class-emblem-frame"><img class="builder-class-emblem" src="../characters/public/images/character-creation/classes/individual/class-emblem-'+CLASS_EMBLEMS[CLASSES[classSlideIndex]]+'.webp" alt="" loading="lazy"></span></div><span>CONOCE LA CLASE</span><h5>Acerca del '+esc(CLASSES[classSlideIndex])+'</h5><p class="builder-class-flyer-description">'+esc(CLASS_GUIDANCE[CLASSES[classSlideIndex]])+'</p></aside><div class="builder-class-information"><section class="builder-class-info-section"><span>CARACTERÍSTICA PRINCIPAL</span><h5>¿Qué hace destacar esta clase?</h5><strong>'+esc(CLASS_PRIMARY[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>ESTILO DE JUEGO</span><h5>¿Cómo afronta los desafíos?</h5><strong>'+esc(CLASS_PLAYSTYLE[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>SALVACIONES</span><h5>¿Qué resistencias has entrenado?</h5><strong>'+esc(CLASS_SAVES[CLASSES[classSlideIndex]])+'</strong></section><section class="builder-class-info-section"><span>DADO DE GOLPE</span><h5>Resistencia inicial</h5><strong>d'+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+' · PG iniciales: '+CLASS_HIT_DIE[CLASSES[classSlideIndex]]+' + modificador de Constitución</strong></section></div></div></section></div><div data-wizard-group="class-skills">'+'<p class="muted">Competencias iniciales y elecciones principales de clase.</p><p><strong>Habilidades de clase:</strong> elige '+cls.count+'.</p><div class="check-grid">'+skillBoxes+'</div><p class="validation">'+builder.classSkills.length+' / '+cls.count+' seleccionadas</p>' +classToolsMarkup+expertiseMarkup+classProficiencies+(special?selectField(special.label,'classSpecialChoice',special.options,builder.classSpecialChoice,'Selecciona una opción'):'')+'</div><div data-wizard-group="class-magic">'+classSpellMarkup+warlockTomeMarkup+'</div><div data-wizard-group="class-language">'+rogueLanguageMarkup+'</div><div data-wizard-group="class-mastery">'+(classWeaponCount?'<p><strong>Maestrías con armas:</strong> elige '+classWeaponCount+'.</p><div class="check-grid">'+masteryOptions.map(w=>'<label class="check-option"><input type="checkbox" name="weaponMasteries" value="'+esc(w)+'" '+(builder.weaponMasteries.includes(w)?'checked':'')+' '+(!builder.weaponMasteries.includes(w)&&builder.weaponMasteries.length>=classWeaponCount?'disabled':'')+'> '+esc(w)+'</label>').join('')+'</div><p class="validation">'+builder.weaponMasteries.length+' / '+classWeaponCount+' seleccionadas</p>':'')+'</div><div data-wizard-group="class-equipment">'+selectField('Equipo inicial','classEquipmentChoice',builder.className==='Guerrero'?['A','B','C']:['A','B'],builder.classEquipmentChoice).replace('>A</option>','>Paquete A</option>').replace('>B</option>','>Paquete B</option>')+'<p class="muted">'+esc(builder.className==='Guerrero'&&builder.classEquipmentChoice==='C'?'155 po en monedas; no recibes los objetos de A ni B.':(CLASS_EQUIPMENT[builder.className]||[])[builder.classEquipmentChoice==='B'?1:0]||'')+'</p></div></section>'+
    '<section class="builder-section"><h3>Especie</h3><div data-wizard-group="species-pick" '+(speciesSetup?'hidden':'')+'><p class="muted">Explora las especies y sus capacidades antes de elegir.</p><section class="builder-species-flyer" aria-label="Información de la especie '+esc(SPECIES[speciesSlideIndex])+'"><div class="builder-species-topline"><span>MANUAL DEL JUGADOR</span><span>ESPECIE DE AVENTURERO</span></div><div class="builder-species-title-row"><button type="button" class="builder-class-arrow" data-species-prev aria-label="Especie anterior">‹</button><h4>'+esc(SPECIES[speciesSlideIndex])+'</h4><button type="button" class="builder-class-arrow" data-species-next aria-label="Especie siguiente">›</button></div><div class="builder-species-content"><aside class="builder-species-learn"><span>CONOCE LA ESPECIE</span><h5>Acerca de '+esc(SPECIES[speciesSlideIndex])+'</h5><p class="builder-species-description">'+esc(SPECIES_TRAITS[SPECIES[speciesSlideIndex]]||'')+'</p><div class="builder-species-lore"><h5>ORIGEN Y CULTURA</h5><p>'+esc(SPECIES_LORE[SPECIES[speciesSlideIndex]]||'')+'</p></div></aside><div class="builder-species-information"><section class="builder-species-info-section"><span>LINAJE O VARIANTE</span><h5>¿Qué opciones tienes?</h5><strong>'+esc((SPECIES_CHOICES[SPECIES[speciesSlideIndex]]||[]).join(' · ')||'No requiere elección de linaje')+'</strong></section><section class="builder-species-info-section"><span>RASGOS Y CAPACIDADES</span><h5>¿Qué te distingue?</h5><strong>'+esc(SPECIES_FEATURE_SUMMARY[SPECIES[speciesSlideIndex]]||'')+'</strong></section><img class="builder-species-art" src="../characters/public/images/character-creation/'+(SPECIES_ART_HTML[SPECIES[speciesSlideIndex]]||'humanos.webp')+'" alt="Ilustración de '+esc(SPECIES[speciesSlideIndex])+'" loading="lazy"></div></div><span class="builder-background-counter">'+(speciesSlideIndex+1)+' de '+SPECIES.length+'</span></section></div><div data-wizard-group="species-choices" '+(!speciesSetup?'hidden':'')+'><div class="builder-name-block"><label>Nombre del personaje<input name="name" maxlength="60" required value="'+esc(builder.name)+'" placeholder="Escribe el nombre de tu aventurero"></label><div class="name-generator-controls"><label>Estilo de nombre<select name="nameGender"><option value="Hombre" '+(nameGender==='Hombre'?'selected':'')+'>Masculino</option><option value="Mujer" '+(nameGender==='Mujer'?'selected':'')+'>Femenino</option><option value="Otro" '+(nameGender==='Otro'?'selected':'')+'>Neutro</option></select></label><button type="button" class="secondary name-generator-button" data-generate-name>Generar sugerencia</button></div><p class="hint">El nombre se define aquí y se conserva durante toda la creación. Puedes generar una sugerencia local.</p></div>'+lineage+(builder.speciesChoice&&SPECIES_LINEAGE_DETAILS[builder.speciesChoice]?'<aside class="builder-lineage-explanation"><span>QUÉ SIGNIFICA ESTE LINAJE</span><h4>'+esc(builder.speciesChoice)+'</h4><p>'+esc(SPECIES_LINEAGE_DETAILS[builder.speciesChoice])+'</p></aside>':(speciesOptions.length?'<p class="builder-lineage-prompt">Selecciona un linaje para consultar su origen y los efectos que aporta a tu personaje.</p>':''))+speciesSize+speciesMagic+speciesSkillMarkup+(builder.species==='Humano'?selectField('Dote adicional de especie','speciesExtraFeat',humanFeatOptions,builder.speciesExtraFeat):'')+(builder.species==='Humano'?featChoiceFields(builder.speciesExtraFeat,'species',builder.speciesFeatChoices):'')+'</div></section>'+
    '<section class="builder-section"><h3>Trasfondo</h3><div data-wizard-group="background-pick" '+(backgroundSetup?'hidden':'')+'><section class="builder-background-flyer '+(backgroundChosen&&builder.background===Object.keys(BACKGROUNDS)[backgroundSlideIndex]?'chosen':'')+'" aria-label="Información del trasfondo '+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'"><div class="builder-background-topline"><span>MANUAL DEL JUGADOR</span><span>'+(backgroundSlideIndex+1)+' / '+Object.keys(BACKGROUNDS).length+'</span></div><div class="builder-background-title-row"><button type="button" class="builder-class-arrow" data-background-prev aria-label="Trasfondo anterior">‹</button><h4 class="builder-background-title">'+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'</h4><button type="button" class="builder-class-arrow" data-background-next aria-label="Trasfondo siguiente">›</button></div><div class="builder-background-ability-chips">'+BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].abilities.map(x=>'<span>'+esc(x)+'</span>').join('')+'</div><div class="builder-background-content"><aside class="builder-background-learn"><span>CONOCE EL TRASFONDO</span><h5>Acerca de '+esc(Object.keys(BACKGROUNDS)[backgroundSlideIndex])+'</h5><p class="builder-background-description">'+esc(BACKGROUND_GUIDANCE[Object.keys(BACKGROUNDS)[backgroundSlideIndex]]||'')+'</p></aside><div class="builder-background-information"><section class="builder-background-info-section"><span>CARACTERÍSTICAS</span><h5>¿En qué destaca tu trasfondo?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].abilities.join(' · '))+'</strong></section><section class="builder-background-info-section"><span>DOTE DE ORIGEN</span><h5>¿Qué aprendiste?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].feat)+'</strong></section><section class="builder-background-info-section"><span>COMPETENCIAS EN HABILIDADES</span><h5>¿Qué sabes hacer?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].skills.join(' · '))+'</strong></section><section class="builder-background-info-section"><span>COMPETENCIA EN HERRAMIENTAS</span><h5>¿Qué herramientas utilizas?</h5><strong>'+esc(BACKGROUNDS[Object.keys(BACKGROUNDS)[backgroundSlideIndex]].tool)+'</strong></section><section class="builder-background-info-section builder-background-equipment-section"><span>EQUIPO INICIAL</span><h5>¿Qué has conseguido?</h5><strong>'+esc(BACKGROUND_EQUIPMENT[Object.keys(BACKGROUNDS)[backgroundSlideIndex]]||'')+'</strong></section></div></div></section></div><div data-wizard-group="background-choices" '+(!backgroundSetup?'hidden':'')+'><p class="muted">Competencias: '+bg.skills.join(', ')+'. Dote de origen: '+bg.feat+'. Herramienta: '+bg.tool+'.</p>'+featChoiceFields(bg.feat,'background',builder.backgroundFeatChoices)+
    (backgroundToolOptions.length?selectField('Elección de herramienta','backgroundToolChoice',backgroundToolOptions,builder.backgroundToolChoice,'Selecciona una opción'):'')+
    '<div class="form-actions"><button type="button" class="secondary" data-generate-background>Generar personalidad, ideal, vínculo y defecto</button></div>'+
    '<div class="field-grid"><label>Rasgos de personalidad<textarea name="personality" rows="3">'+esc(builder.personality)+'</textarea></label><label>Ideal<textarea name="ideals" rows="2">'+esc(builder.ideals)+'</textarea></label><label>Vínculo<textarea name="bonds" rows="2">'+esc(builder.bonds)+'</textarea></label><label>Defecto<textarea name="flaws" rows="2">'+esc(builder.flaws)+'</textarea></label></div>'+
    '</div></section>'+backgroundEquipmentMarkup+languagesMarkup+startingItemsMarkup+renderAbilities();
  renderBuilderNavigation();
  setBuilderStepVisibility();
  announceBuilderStep();
  const actions=document.createElement('div');actions.className='builder-wizard-actions';
  actions.innerHTML=(builderStep>0?'<button type="button" class="secondary" data-wizard-back>Anterior</button>':'<span></span>')+'<button type="button" class="primary" data-wizard-next>'+(builderStep===11?'Crear personaje':'Siguiente')+'</button>';
  builderContent.append(actions);
  actions.querySelector('[data-wizard-back]')?.addEventListener('click',()=>{if(builderStep===2)backgroundSlideIndex=Math.max(0,Object.keys(BACKGROUNDS).indexOf(builder.background));if(builderStep===3)speciesSlideIndex=Math.max(0,SPECIES.indexOf(builder.species));if(builderStep===1)classSlideIndex=Math.max(0,CLASSES.indexOf(builder.className));builderStep=Math.max(0,builderStep-1);renderBuilder();saveBuilderDraft();});
  actions.querySelector('[data-wizard-next]')?.addEventListener('click',builderWizardNext);
  builderContent.querySelectorAll('select,input:not([type=file]),textarea').forEach(el=>el.addEventListener('change',handleBuilderChange));
  builderContent.querySelector('[data-species-prev]')?.addEventListener('click',()=>{speciesSlideIndex=(speciesSlideIndex+9)%SPECIES.length;chooseBuilderSpecies(SPECIES[speciesSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-species-next]')?.addEventListener('click',()=>{speciesSlideIndex=(speciesSlideIndex+1)%SPECIES.length;chooseBuilderSpecies(SPECIES[speciesSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-class-prev]')?.addEventListener('click',()=>{classSlideIndex=(classSlideIndex+CLASSES.length-1)%CLASSES.length;chooseBuilderClass(CLASSES[classSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-class-next]')?.addEventListener('click',()=>{classSlideIndex=(classSlideIndex+1)%CLASSES.length;chooseBuilderClass(CLASSES[classSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-background-prev]')?.addEventListener('click',()=>{backgroundSlideIndex=(backgroundSlideIndex+Object.keys(BACKGROUNDS).length-1)%Object.keys(BACKGROUNDS).length;chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-background-next]')?.addEventListener('click',()=>{backgroundSlideIndex=(backgroundSlideIndex+1)%Object.keys(BACKGROUNDS).length;chooseBuilderBackground(Object.keys(BACKGROUNDS)[backgroundSlideIndex]);message.textContent='';message.classList.remove('error');renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-generate-background]')?.addEventListener('click',()=>{const generated=getBackgroundCharacteristics(builder.background,builder.alignment);if(generated)Object.assign(builder,generated);renderBuilder();saveBuilderDraft();});
  builderContent.querySelector('[data-generate-name]')?.addEventListener('click',()=>{generateLocalCharacterName();renderBuilder();saveBuilderDraft();});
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

const SPECIES_LINEAGE_DETAILS = {
    'Azul':'Ancestro de dragón azul. Tu herencia está ligada al relámpago: obtienes resistencia al daño de relámpago y tu arma de aliento inflige ese mismo tipo de daño.',
    'Blanco':'Ancestro de dragón blanco. Tu herencia está ligada al frío: obtienes resistencia al daño de frío y tu arma de aliento inflige daño de frío.',
    'Bronce':'Ancestro de dragón de bronce. Tu herencia está ligada al relámpago: obtienes resistencia al daño de relámpago y tu arma de aliento inflige ese mismo tipo de daño.',
    'Cobre':'Ancestro de dragón de cobre. Tu herencia está ligada al ácido: obtienes resistencia al daño de ácido y tu arma de aliento inflige ese mismo tipo de daño.',
    'Negro':'Ancestro de dragón negro. Tu herencia está ligada al ácido: obtienes resistencia al daño de ácido y tu arma de aliento inflige ese mismo tipo de daño.',
    'Oro':'Ancestro de dragón dorado. Tu herencia está ligada al fuego: obtienes resistencia al daño de fuego y tu arma de aliento inflige ese mismo tipo de daño.',
    'Oropel':'Ancestro de dragón de oropel. Tu herencia está ligada al fuego: obtienes resistencia al daño de fuego y tu arma de aliento inflige ese mismo tipo de daño.',
    'Plata':'Ancestro de dragón plateado. Tu herencia está ligada al frío: obtienes resistencia al daño de frío y tu arma de aliento inflige daño de frío.',
    'Rojo':'Ancestro de dragón rojo. Tu herencia está ligada al fuego: obtienes resistencia al daño de fuego y tu arma de aliento inflige ese mismo tipo de daño.',
    'Verde':'Ancestro de dragón verde. Tu herencia está ligada al veneno: obtienes resistencia al daño de veneno y tu arma de aliento inflige ese mismo tipo de daño.',
    'Alto elfo':'Los altos elfos conservan una tradición de estudio y práctica arcana. Aprendes un truco adicional de la lista de mago y recibes magia élfica que amplía tus opciones: Detectar magia y Paso brumoso. La aptitud mágica elegida determina cómo utilizas esos conjuros.',
    'Drow':'Los drow descienden de una tradición élfica adaptada a la penumbra del mundo subterráneo. Su linaje amplía tu visión en la oscuridad y te concede magia asociada a la luz feérica y las sombras: Luces danzantes, Fuego feérico y Oscuridad. La aptitud mágica elegida determina cómo utilizas esos conjuros.',
    'Elfo de los bosques':'Los elfos de los bosques están vinculados a territorios salvajes y se desplazan con facilidad entre vegetación y sombras. Tu velocidad aumenta y recibes magia relacionada con la naturaleza y el movimiento: Saber druídico, Zancada prodigiosa y Pasar sin rastro. La aptitud mágica elegida determina cómo utilizas esos conjuros.',
    'Gnomo de las rocas':'Los gnomos de las rocas combinan curiosidad, magia e inventiva. Aprendes Prestidigitación y Reparar, y puedes construir un pequeño mecanismo que reproduce un efecto de Prestidigitación. Es una expresión práctica de tu talento para crear artefactos diminutos.',
    'Gnomo de los bosques':'Los gnomos de los bosques mantienen una relación estrecha con criaturas y sonidos del entorno natural. Aprendes Ilusión menor y puedes comunicarte mágicamente con animales pequeños mediante Hablar con los animales.',
    'Abrasión del fuego':'Herencia de gigantes del fuego. Cuando impactas con un ataque, puedes añadir daño de fuego al objetivo; representa la fuerza abrasadora de una forja o una llamarada.',
    'Caída de las colinas':'Herencia de gigantes de las colinas. Puedes derribar a una criatura grande o más pequeña después de golpearla, haciendo que pierda el equilibrio y caiga al suelo.',
    'Excursión de las nubes':'Herencia de gigantes de las nubes. Puedes desplazarte mediante un breve paso mágico, desapareciendo de un lugar y reapareciendo en otro espacio que puedas ver.',
    'Frío de la escarcha':'Herencia de gigantes de la escarcha. Tus golpes pueden envolver al objetivo en frío sobrenatural y reducir su velocidad, dificultando que se aleje o alcance a tus aliados.',
    'Resistencia de la piedra':'Herencia de gigantes de la piedra. Puedes usar tu resistencia sobrenatural para reducir el daño de un ataque que te alcance, como si tu cuerpo se endureciera por un instante.',
    'Trueno de la tormenta':'Herencia de gigantes de la tormenta. Cuando una criatura cercana te daña, puedes responder con energía atronadora y causarle daño de trueno.',
    'Abisal':'El legado abisal está asociado a las fuerzas demoníacas del Abismo. Te concede resistencia al daño de veneno y una tradición de magia innata propia de ese legado. Los conjuros que recibes al avanzar de nivel se añaden a tus opciones de especie; la aptitud mágica que elijas determina cómo los lanzas.',
    'Ctónico':'El legado ctónico está ligado a fuerzas sombrías y a la muerte. Te concede resistencia al daño necrótico y magia innata relacionada con ese poder, además de los conjuros que se desbloquean al alcanzar los niveles indicados.',
    'Infernal':'El legado infernal procede de fuerzas diabólicas. Te concede resistencia al daño de fuego y magia innata asociada a ese legado, además de los conjuros que se desbloquean al alcanzar los niveles indicados.'
  };
  const BUILDER_SPECIES_TRAITS = {
    'Aasimar':'Los aasimar son humanoides vinculados a fuerzas celestiales. Su herencia se manifiesta en una resistencia natural al daño necrótico y radiante, visión en la oscuridad y la capacidad de sanar a otra criatura mediante el contacto. Conocen el truco Luz gracias a su naturaleza luminosa. Desde el nivel 3 pueden revelar su poder celestial de tres maneras: desplegar alas espectrales para volar, irradiar una luz abrasadora que daña a quienes están cerca o envolverse en una mortaja necrótica que intimida y perjudica a sus enemigos. Esta transformación también potencia el daño que infligen.',
    'Dracónido':'Los dracónidos descienden de dragones y su herencia determina tanto su aspecto como su poder. Elige un ancestro cromático o metálico: azul o bronce (relámpago), blanco o plata (frío), cobre o negro (ácido), oro o rojo (fuego), oropel (fuego) o verde (veneno). Esa elección concede resistencia al tipo de daño correspondiente y determina el elemento de su aliento. Durante la acción de Atacar pueden sustituir uno de sus ataques por una exhalación mágica en forma de cono o línea. El daño aumenta con el nivel. Desde el nivel 5 pueden desplegar alas espectrales y volar temporalmente.',
    'Enano':'Los enanos son humanoides de complexión robusta y profunda conexión con la piedra. Pueden percibir vibraciones a corta distancia durante un tiempo limitado cuando están en contacto con una superficie pétrea, ya sea natural o trabajada. Su constitución resistente aumenta sus puntos de golpe máximos en uno por cada nivel de personaje y les concede resistencia al daño de veneno, además de ventaja para evitar o terminar el estado Envenenado. También poseen visión en la oscuridad de hasta 36 metros.',
    'Elfo':'Los elfos son humanoides de linaje feérico, conocidos por sus sentidos agudos y su vínculo con la magia. Tienen ventaja para resistir o terminar el estado Hechizado, competencia en Percepción, Perspicacia o Supervivencia y visión en la oscuridad. No necesitan dormir: pueden completar un descanso largo meditando durante cuatro horas, siempre conscientes de su entorno. Su linaje determina sus dones mágicos: los altos elfos dominan trucos arcanos y aprenden Detectar magia y Paso brumoso; los drow ven más lejos en la oscuridad y aprenden Luces danzantes, Fuego feérico y Oscuridad; los elfos de los bosques son más veloces, conocen Saber druídico y aprenden Zancada prodigiosa y Pasar sin rastro.',
    'Gnomo':'Los gnomos son humanoides pequeños con una afinidad natural por la magia y el ingenio. Su astucia les permite afrontar con ventaja las tiradas de salvación de Inteligencia, Sabiduría y Carisma. Su linaje define sus capacidades sobrenaturales y la aptitud mágica que utilizan. Los gnomos de las rocas conocen Prestidigitación y Reparar, y pueden construir pequeños dispositivos mecánicos que reproducen un efecto de Prestidigitación. Los gnomos de los bosques conocen Ilusión menor y pueden comunicarse mágicamente con los animales mediante Hablar con los animales. Todos poseen visión en la oscuridad.',
    'Goliat':'Los goliats son humanoides de gran estatura, descendientes de gigantes. Su poderosa constitución les facilita liberarse de presas y les permite cargar como si fueran una categoría de tamaño mayores. Desde el nivel 5 pueden crecer temporalmente hasta tamaño Grande, ganando ventaja en pruebas de Fuerza y mayor velocidad. Además, elige un linaje gigante que concede un poder sobrenatural: fuego adicional, derribar enemigos, teletransportarse, ralentizar con frío, reducir daño recibido o responder con trueno. Pueden utilizar ese poder un número de veces determinado por su bonificador por competencia.',
    'Mediano':'Los medianos son humanoides pequeños, ágiles y difíciles de atrapar. Pueden atravesar el espacio ocupado por criaturas de mayor tamaño, aunque no terminar allí su movimiento. Su fortuna les permite repetir un resultado de 1 en una prueba con d20, y deben aceptar el nuevo resultado. También pueden esconderse detrás de criaturas más grandes que ellos y muestran un valor excepcional ante el miedo, con ventaja para evitar o terminar el estado Asustado.',
    'Humano':'Los humanos destacan por su versatilidad y capacidad para adaptarse a distintas circunstancias. Al crear el personaje, obtienen competencia en una habilidad a elección y una dote de origen adicional, que representa un talento o entrenamiento particular. Además, su ingenio les permite recuperar Inspiración heroica al finalizar cada descanso largo.',
    'Orco':'Los orcos son humanoides poderosos y resistentes, capaces de seguir en pie cuando otros caerían. Una vez por descanso largo, cuando sus puntos de golpe llegan a cero sin que eso los mate inmediatamente, pueden recuperar un punto de golpe y continuar luchando. También pueden realizar la acción de Correr como acción adicional; al hacerlo, obtienen puntos de golpe temporales. Pueden recurrir a esta descarga de adrenalina un número de veces igual a su bonificador por competencia y poseen visión en la oscuridad de hasta 36 metros.',
    'Tiefling':'Los tieflings son humanoides marcados por un legado infernal que les concede poderes sobrenaturales. Elige un legado abisal, ctónico o infernal: cada uno proporciona resistencia a un tipo de daño y un truco distinto. Al alcanzar los niveles 3 y 5 aprenden conjuros adicionales relacionados con ese legado, que siempre tienen preparados y pueden lanzar gratuitamente una vez por descanso largo. También conocen Taumaturgia y pueden lanzarla usando la misma aptitud mágica elegida para su legado. Poseen visión en la oscuridad.'
  };
  const BUILDER_SPECIES_FEATURE_SUMMARY = {
    'Aasimar':'Resistencia al daño necrótico y radiante, visión en la oscuridad, curación mediante el contacto y una transformación celestial que puede otorgar vuelo o liberar energía luminosa o necrótica.',
    'Dracónido':'Tu ancestro dracónico determina tu resistencia elemental y tu arma de aliento. A partir del nivel 5 puedes manifestar alas espectrales para volar temporalmente.',
    'Enano':'Tu resistencia aumenta tus puntos de golpe máximos con cada nivel. Además, resistes el veneno, tienes visión en la oscuridad y puedes percibir vibraciones a través de la piedra.',
    'Elfo':'Tus sentidos agudos y tu herencia feérica te ayudan a percibir peligros y resistir el encantamiento. No necesitas dormir y tu linaje —alto elfo, drow o elfo del bosque— determina tus dones mágicos.',
    'Gnomo':'Tu astucia te protege frente a efectos que ponen a prueba la mente y la voluntad. Tu linaje —gnomo de las rocas o de los bosques— define tus trucos, magia e ingenios especiales.',
    'Goliat':'Tu herencia gigante te concede una capacidad sobrenatural vinculada a un linaje elemental, además de una constitución poderosa. Puedes crecer temporalmente y aprovechar la fuerza de los gigantes.',
    'Mediano':'La fortuna te permite repetir los resultados de 1 en pruebas con d20. Tu agilidad te ayuda a moverte entre criaturas más grandes, esconderte tras ellas y resistir el miedo.',
    'Humano':'Tu versatilidad se expresa en una competencia adicional a tu elección y una dote de origen extra. También recuperas Inspiración heroica al terminar un descanso largo.',
    'Orco':'Tu resistencia te permite aferrarte a la vida cuando un golpe debería derribarte. También puedes acelerar el paso como acción adicional, ganar puntos de golpe temporales y ver en la oscuridad.',
    'Tiefling':'Tu legado infernal determina una resistencia y parte de tu magia. Aprendes conjuros adicionales a medida que avanzas de nivel, además de conocer Taumaturgia y ver en la oscuridad.'
  };
  const BUILDER_SPECIES_LORE = {
    'Aasimar':'La herencia de un aasimar puede remontarse a una bendición, un pacto o el contacto de un antepasado con una fuerza de los Planos Superiores. Esa señal puede aparecer como un brillo en los ojos, una voz inusual o una presencia que otros perciben antes de conocerlo. Algunos crecen bajo la tutela de templos que esperan de ellos grandes obras; otros son criados por familias comunes y descubren su origen tarde. No existe una obligación celestial: cada aasimar decide qué hacer con el legado que lleva.',
    'Dracónido':'Los dracónidos nacen con rasgos que recuerdan a los dragones: escamas, cuernos, garras y una presencia marcada por su linaje elemental. Sus comunidades pueden organizarse alrededor de familias, juramentos, tradiciones guerreras o vínculos comerciales, pero no existe una única cultura dracónida. La ascendencia suele despertar orgullo, rivalidad o expectativas ajenas; muchos emprenden viajes para demostrar que sus actos les pertenecen y no son una repetición de la historia de sus ancestros.',
    'Enano':'La vida enana suele estar entretejida con la historia de un clan, el oficio aprendido y los compromisos que pasan de una generación a otra. Sus fortalezas pueden extenderse por túneles, salones tallados y ciudades construidas alrededor de minas, talleres o antiguas rutas subterráneas. La piedra conserva memoria: inscripciones, tumbas y obras artesanales cuentan quiénes estuvieron allí antes. No todos los enanos permanecen en sus hogares; algunos parten para comerciar, buscar nuevas vetas, saldar juramentos o crear un legado propio.',
    'Elfo':'Los elfos viven mucho más que la mayoría de los pueblos y su memoria abarca cambios que otras generaciones solo conocen por relatos. Su herencia feérica se expresa de formas distintas: los altos elfos suelen cultivar el estudio y las artes arcanas; los drow han desarrollado sociedades y tradiciones propias, muy diversas entre sí; y los elfos de los bosques mantienen vínculos profundos con territorios salvajes y sus ciclos. Ninguna de estas costumbres determina el carácter de un individuo: un elfo puede conservar sus tradiciones, cuestionarlas o construir una vida lejos de ellas.',
    'Gnomo':'Los gnomos suelen acercarse al mundo con curiosidad persistente. En sus hogares es común encontrar talleres, colecciones, jardines experimentales, mecanismos diminutos o conversaciones que saltan de una pregunta a otra. Los gnomos de las rocas tienden a disfrutar de la construcción y la experimentación práctica; los de los bosques mantienen una relación más íntima con los animales y los secretos del entorno natural. Aun así, la inventiva no es una obligación: hay gnomos contemplativos, comerciantes, viajeros y aventureros que prefieren descubrir antes que fabricar.',
    'Goliat':'Los goliats llevan la influencia de los gigantes en su estatura y en los dones que heredan de sus linajes. Muchos crecen en comunidades donde se admira la resistencia, la destreza y la capacidad de afrontar desafíos, aunque las pruebas y sus significados cambian de un pueblo a otro. La competencia puede servir para fortalecer la comunidad, no necesariamente para humillar al derrotado. Un goliat que abandona su hogar puede buscar rivales, respuestas sobre sus antepasados o un lugar donde su fuerza tenga un propósito distinto.',
    'Mediano':'En muchas comunidades medianas, la hospitalidad es una forma de cuidado: compartir comida, ofrecer refugio y recordar los pequeños detalles que hacen sentir a alguien en casa. Sus asentamientos suelen valorar la cooperación y la continuidad de la vida cotidiana, pero esa tranquilidad no equivale a cobardía ni falta de ambición. Algunos medianos viajan por curiosidad, otros para proteger a los suyos o porque el hogar que conocían ya no existe. Su tamaño rara vez limita la determinación con la que defienden aquello que consideran importante.',
    'Humano':'Los humanos forman sociedades extraordinariamente variadas: ciudades comerciales, reinos antiguos, comunidades nómadas, pueblos fronterizos y culturas nacidas de la mezcla entre muchas tradiciones. Su vida más breve que la de otros pueblos puede impulsarles a cambiar de oficio, recorrer grandes distancias o perseguir metas que parecen imposibles. No tienen una cultura ni una apariencia comunes; sus costumbres dependen del lugar, la historia y las personas que los rodean. Esa diversidad permite que un humano encuentre su lugar en casi cualquier región del mundo.',
    'Orco':'Los pueblos orcos no comparten una única forma de vida. Algunos conservan tradiciones ancestrales ligadas a la memoria de sus antepasados, la supervivencia y la fuerza de la comunidad; otros viven en ciudades, fortalezas, caravanas o asentamientos compartidos con pueblos distintos. La resistencia física que caracteriza a los orcos no determina su temperamento ni sus valores. Un orco puede ser estudioso, pacífico, devoto, ambicioso o temerario, y decidir por sí mismo qué significa honrar su herencia.',
    'Tiefling':'Los tieflings manifiestan en su cuerpo una conexión con los Planos Inferiores: cuernos, cola, ojos inusuales o rasgos que varían de una persona a otra. Su legado puede proceder de un antepasado, una influencia planar o un vínculo cuya historia la familia ya no recuerda. En algunos lugares despiertan desconfianza; en otros son parte habitual de la comunidad. Las reacciones ajenas pueden marcar su infancia, pero no establecen su moralidad ni su destino: cada tiefling decide qué significado dar a esa herencia.'
  };

const SPECIES_TRAITS = {
    'Aasimar':'Los aasimar son humanoides vinculados a fuerzas celestiales. Su herencia se manifiesta en una resistencia natural al daño necrótico y radiante, visión en la oscuridad y la capacidad de sanar a otra criatura mediante el contacto. Conocen el truco Luz gracias a su naturaleza luminosa. Desde el nivel 3 pueden revelar su poder celestial de tres maneras: desplegar alas espectrales para volar, irradiar una luz abrasadora que daña a quienes están cerca o envolverse en una mortaja necrótica que intimida y perjudica a sus enemigos. Esta transformación también potencia el daño que infligen.',
    'Dracónido':'Los dracónidos descienden de dragones y su herencia determina tanto su aspecto como su poder. Elige un ancestro cromático o metálico: azul o bronce (relámpago), blanco o plata (frío), cobre o negro (ácido), oro o rojo (fuego), oropel (fuego) o verde (veneno). Esa elección concede resistencia al tipo de daño correspondiente y determina el elemento de su aliento. Durante la acción de Atacar pueden sustituir uno de sus ataques por una exhalación mágica en forma de cono o línea. El daño aumenta con el nivel. Desde el nivel 5 pueden desplegar alas espectrales y volar temporalmente.',
    'Enano':'Los enanos son humanoides de complexión robusta y profunda conexión con la piedra. Pueden percibir vibraciones a corta distancia durante un tiempo limitado cuando están en contacto con una superficie pétrea, ya sea natural o trabajada. Su constitución resistente aumenta sus puntos de golpe máximos en uno por cada nivel de personaje y les concede resistencia al daño de veneno, además de ventaja para evitar o terminar el estado Envenenado. También poseen visión en la oscuridad de hasta 36 metros.',
    'Elfo':'Los elfos son humanoides de linaje feérico, conocidos por sus sentidos agudos y su vínculo con la magia. Tienen ventaja para resistir o terminar el estado Hechizado, competencia en Percepción, Perspicacia o Supervivencia y visión en la oscuridad. No necesitan dormir: pueden completar un descanso largo meditando durante cuatro horas, siempre conscientes de su entorno. Su linaje determina sus dones mágicos: los altos elfos dominan trucos arcanos y aprenden Detectar magia y Paso brumoso; los drow ven más lejos en la oscuridad y aprenden Luces danzantes, Fuego feérico y Oscuridad; los elfos de los bosques son más veloces, conocen Saber druídico y aprenden Zancada prodigiosa y Pasar sin rastro.',
    'Gnomo':'Los gnomos son humanoides pequeños con una afinidad natural por la magia y el ingenio. Su astucia les permite afrontar con ventaja las tiradas de salvación de Inteligencia, Sabiduría y Carisma. Su linaje define sus capacidades sobrenaturales y la aptitud mágica que utilizan. Los gnomos de las rocas conocen Prestidigitación y Reparar, y pueden construir pequeños dispositivos mecánicos que reproducen un efecto de Prestidigitación. Los gnomos de los bosques conocen Ilusión menor y pueden comunicarse mágicamente con los animales mediante Hablar con los animales. Todos poseen visión en la oscuridad.',
    'Goliat':'Los goliats son humanoides de gran estatura, descendientes de gigantes. Su poderosa constitución les facilita liberarse de presas y les permite cargar como si fueran una categoría de tamaño mayores. Desde el nivel 5 pueden crecer temporalmente hasta tamaño Grande, ganando ventaja en pruebas de Fuerza y mayor velocidad. Además, elige un linaje gigante que concede un poder sobrenatural: fuego adicional, derribar enemigos, teletransportarse, ralentizar con frío, reducir daño recibido o responder con trueno. Pueden utilizar ese poder un número de veces determinado por su bonificador por competencia.',
    'Mediano':'Los medianos son humanoides pequeños, ágiles y difíciles de atrapar. Pueden atravesar el espacio ocupado por criaturas de mayor tamaño, aunque no terminar allí su movimiento. Su fortuna les permite repetir un resultado de 1 en una prueba con d20, y deben aceptar el nuevo resultado. También pueden esconderse detrás de criaturas más grandes que ellos y muestran un valor excepcional ante el miedo, con ventaja para evitar o terminar el estado Asustado.',
    'Humano':'Los humanos destacan por su versatilidad y capacidad para adaptarse a distintas circunstancias. Al crear el personaje, obtienen competencia en una habilidad a elección y una dote de origen adicional, que representa un talento o entrenamiento particular. Además, su ingenio les permite recuperar Inspiración heroica al finalizar cada descanso largo.',
    'Orco':'Los orcos son humanoides poderosos y resistentes, capaces de seguir en pie cuando otros caerían. Una vez por descanso largo, cuando sus puntos de golpe llegan a cero sin que eso los mate inmediatamente, pueden recuperar un punto de golpe y continuar luchando. También pueden realizar la acción de Correr como acción adicional; al hacerlo, obtienen puntos de golpe temporales. Pueden recurrir a esta descarga de adrenalina un número de veces igual a su bonificador por competencia y poseen visión en la oscuridad de hasta 36 metros.',
    'Tiefling':'Los tieflings son humanoides marcados por un legado infernal que les concede poderes sobrenaturales. Elige un legado abisal, ctónico o infernal: cada uno proporciona resistencia a un tipo de daño y un truco distinto. Al alcanzar los niveles 3 y 5 aprenden conjuros adicionales relacionados con ese legado, que siempre tienen preparados y pueden lanzar gratuitamente una vez por descanso largo. También conocen Taumaturgia y pueden lanzarla usando la misma aptitud mágica elegida para su legado. Poseen visión en la oscuridad.'
  };


const SPECIES_FEATURE_SUMMARY = {
    'Aasimar':'Resistencia al daño necrótico y radiante, visión en la oscuridad, curación mediante el contacto y una transformación celestial que puede otorgar vuelo o liberar energía luminosa o necrótica.',
    'Dracónido':'Tu ancestro dracónico determina tu resistencia elemental y tu arma de aliento. A partir del nivel 5 puedes manifestar alas espectrales para volar temporalmente.',
    'Enano':'Tu resistencia aumenta tus puntos de golpe máximos con cada nivel. Además, resistes el veneno, tienes visión en la oscuridad y puedes percibir vibraciones a través de la piedra.',
    'Elfo':'Tus sentidos agudos y tu herencia feérica te ayudan a percibir peligros y resistir el encantamiento. No necesitas dormir y tu linaje —alto elfo, drow o elfo del bosque— determina tus dones mágicos.',
    'Gnomo':'Tu astucia te protege frente a efectos que ponen a prueba la mente y la voluntad. Tu linaje —gnomo de las rocas o de los bosques— define tus trucos, magia e ingenios especiales.',
    'Goliat':'Tu herencia gigante te concede una capacidad sobrenatural vinculada a un linaje elemental, además de una constitución poderosa. Puedes crecer temporalmente y aprovechar la fuerza de los gigantes.',
    'Mediano':'La fortuna te permite repetir los resultados de 1 en pruebas con d20. Tu agilidad te ayuda a moverte entre criaturas más grandes, esconderte tras ellas y resistir el miedo.',
    'Humano':'Tu versatilidad se expresa en una competencia adicional a tu elección y una dote de origen extra. También recuperas Inspiración heroica al terminar un descanso largo.',
    'Orco':'Tu resistencia te permite aferrarte a la vida cuando un golpe debería derribarte. También puedes acelerar el paso como acción adicional, ganar puntos de golpe temporales y ver en la oscuridad.',
    'Tiefling':'Tu legado infernal determina una resistencia y parte de tu magia. Aprendes conjuros adicionales a medida que avanzas de nivel, además de conocer Taumaturgia y ver en la oscuridad.'
  };

const SPECIES_LORE = {
    'Aasimar':'La herencia de un aasimar puede remontarse a una bendición, un pacto o el contacto de un antepasado con una fuerza de los Planos Superiores. Esa señal puede aparecer como un brillo en los ojos, una voz inusual o una presencia que otros perciben antes de conocerlo. Algunos crecen bajo la tutela de templos que esperan de ellos grandes obras; otros son criados por familias comunes y descubren su origen tarde. No existe una obligación celestial: cada aasimar decide qué hacer con el legado que lleva.',
    'Dracónido':'Los dracónidos nacen con rasgos que recuerdan a los dragones: escamas, cuernos, garras y una presencia marcada por su linaje elemental. Sus comunidades pueden organizarse alrededor de familias, juramentos, tradiciones guerreras o vínculos comerciales, pero no existe una única cultura dracónida. La ascendencia suele despertar orgullo, rivalidad o expectativas ajenas; muchos emprenden viajes para demostrar que sus actos les pertenecen y no son una repetición de la historia de sus ancestros.',
    'Enano':'La vida enana suele estar entretejida con la historia de un clan, el oficio aprendido y los compromisos que pasan de una generación a otra. Sus fortalezas pueden extenderse por túneles, salones tallados y ciudades construidas alrededor de minas, talleres o antiguas rutas subterráneas. La piedra conserva memoria: inscripciones, tumbas y obras artesanales cuentan quiénes estuvieron allí antes. No todos los enanos permanecen en sus hogares; algunos parten para comerciar, buscar nuevas vetas, saldar juramentos o crear un legado propio.',
    'Elfo':'Los elfos viven mucho más que la mayoría de los pueblos y su memoria abarca cambios que otras generaciones solo conocen por relatos. Su herencia feérica se expresa de formas distintas: los altos elfos suelen cultivar el estudio y las artes arcanas; los drow han desarrollado sociedades y tradiciones propias, muy diversas entre sí; y los elfos de los bosques mantienen vínculos profundos con territorios salvajes y sus ciclos. Ninguna de estas costumbres determina el carácter de un individuo: un elfo puede conservar sus tradiciones, cuestionarlas o construir una vida lejos de ellas.',
    'Gnomo':'Los gnomos suelen acercarse al mundo con curiosidad persistente. En sus hogares es común encontrar talleres, colecciones, jardines experimentales, mecanismos diminutos o conversaciones que saltan de una pregunta a otra. Los gnomos de las rocas tienden a disfrutar de la construcción y la experimentación práctica; los de los bosques mantienen una relación más íntima con los animales y los secretos del entorno natural. Aun así, la inventiva no es una obligación: hay gnomos contemplativos, comerciantes, viajeros y aventureros que prefieren descubrir antes que fabricar.',
    'Goliat':'Los goliats llevan la influencia de los gigantes en su estatura y en los dones que heredan de sus linajes. Muchos crecen en comunidades donde se admira la resistencia, la destreza y la capacidad de afrontar desafíos, aunque las pruebas y sus significados cambian de un pueblo a otro. La competencia puede servir para fortalecer la comunidad, no necesariamente para humillar al derrotado. Un goliat que abandona su hogar puede buscar rivales, respuestas sobre sus antepasados o un lugar donde su fuerza tenga un propósito distinto.',
    'Mediano':'En muchas comunidades medianas, la hospitalidad es una forma de cuidado: compartir comida, ofrecer refugio y recordar los pequeños detalles que hacen sentir a alguien en casa. Sus asentamientos suelen valorar la cooperación y la continuidad de la vida cotidiana, pero esa tranquilidad no equivale a cobardía ni falta de ambición. Algunos medianos viajan por curiosidad, otros para proteger a los suyos o porque el hogar que conocían ya no existe. Su tamaño rara vez limita la determinación con la que defienden aquello que consideran importante.',
    'Humano':'Los humanos forman sociedades extraordinariamente variadas: ciudades comerciales, reinos antiguos, comunidades nómadas, pueblos fronterizos y culturas nacidas de la mezcla entre muchas tradiciones. Su vida más breve que la de otros pueblos puede impulsarles a cambiar de oficio, recorrer grandes distancias o perseguir metas que parecen imposibles. No tienen una cultura ni una apariencia comunes; sus costumbres dependen del lugar, la historia y las personas que los rodean. Esa diversidad permite que un humano encuentre su lugar en casi cualquier región del mundo.',
    'Orco':'Los pueblos orcos no comparten una única forma de vida. Algunos conservan tradiciones ancestrales ligadas a la memoria de sus antepasados, la supervivencia y la fuerza de la comunidad; otros viven en ciudades, fortalezas, caravanas o asentamientos compartidos con pueblos distintos. La resistencia física que caracteriza a los orcos no determina su temperamento ni sus valores. Un orco puede ser estudioso, pacífico, devoto, ambicioso o temerario, y decidir por sí mismo qué significa honrar su herencia.',
    'Tiefling':'Los tieflings manifiestan en su cuerpo una conexión con los Planos Inferiores: cuernos, cola, ojos inusuales o rasgos que varían de una persona a otra. Su legado puede proceder de un antepasado, una influencia planar o un vínculo cuya historia la familia ya no recuerda. En algunos lugares despiertan desconfianza; en otros son parte habitual de la comunidad. Las reacciones ajenas pueden marcar su infancia, pero no establecen su moralidad ni su destino: cada tiefling decide qué significado dar a esa herencia.'
  };

function featChoicesFor(feat){if(feat==='Habilidoso')return [...FEAT_SKILLS,...FEAT_GEAR_CHOICES];if(feat==='Fabricante')return FEAT_ARTISAN_TOOLS;if(feat==='Músico')return FEAT_INSTRUMENTS;return [];}
function featBlocked(source){const bg=BACKGROUNDS[builder.background],fixedTools=CLASS_TOOL_RULES[builder.className]?.fixed||[],backgroundTool=backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool;return source==='background'?[...bg.skills,builder.speciesSkill,...builder.speciesFeatChoices,backgroundTool,...builder.classSkills,...builder.classToolsChoices,...fixedTools]:[...bg.skills,builder.speciesSkill,backgroundTool,...builder.backgroundFeatChoices,...builder.classSkills,...builder.classToolsChoices,...fixedTools];}
function handleBuilderChange(event) {
  const el=event.target;
  if(el.name==='nameGender') {nameGender=el.value;}
  else if(el.name==='classSpellSelectionMode') {
    builder.classSpellSelectionMode=el.value;
    if(el.value==='suggested') applySuggestedClassSpells();
  } else if(['classCantrips','classSpells','wizardSpellbook','warlockTomeCantrips','warlockTomeRituals','languages'].includes(el.name)) {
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
    const index=Number(el.name.slice(-1));builder.backgroundFeatChoices[index]=el.value;builder.backgroundFeatChoices=builder.backgroundFeatChoices.filter(Boolean);const gained=builder.backgroundFeatChoices.filter(x=>STANDARD_SKILLS.includes(x));builder.classSkills=builder.classSkills.filter(skill=>!gained.includes(skill)&&skill!==builder.speciesSkill);
  } else if(/^speciesFeatChoice[0-2]$/.test(el.name)) {
    const index=Number(el.name.slice(-1));builder.speciesFeatChoices[index]=el.value;builder.speciesFeatChoices=builder.speciesFeatChoices.filter(Boolean);const gained=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));builder.classSkills=builder.classSkills.filter(skill=>!gained.includes(skill)&&skill!==builder.speciesSkill);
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
    chooseBuilderClass(el.value);builder.bardStartingInstrument='';builder.classSpellSelectionMode='manual';builder.classSkills=[];builder.classToolsChoices=[];builder.classExpertise=[];builder.classSpellSelectionMode='manual';builder.classCantrips=[];builder.classSpells=[];builder.wizardSpellbook=[];builder.warlockTomeCantrips=[];builder.warlockTomeRituals=[];builder.rogueLanguage='';builder.weaponMasteries=[];builder.classSpecialChoice=(CLASS_SPECIALS[el.value]?.options||[]).length===1?CLASS_SPECIALS[el.value].options[0]:'';builder.classEquipmentChoice='A';if(builder.abilityMethod==='standard')applyStandard();
  } else if(el.name==='background') {
    chooseBuilderBackground(el.value);
  } else if(el.name==='species') {
    chooseBuilderSpecies(el.value);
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
function normalizeBuilderSkillChoices() {
  const bg=BACKGROUNDS[builder.background];
  const cls=CLASS_SKILLS[builder.className];
  if(!bg||!cls)return;
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(skill=>STANDARD_SKILLS.includes(skill));
  const speciesAllowed=speciesChosen&&builder.species==='Humano'?STANDARD_SKILLS:speciesChosen&&builder.species==='Elfo'?['Percepción','Perspicacia','Supervivencia']:[];
  const speciesBlocked=new Set([...bg.skills,...featSkills].filter(Boolean));
  if(builder.speciesSkill&&(!speciesAllowed.includes(builder.speciesSkill)||speciesBlocked.has(builder.speciesSkill))){
    builder.speciesSkill=speciesAllowed.find(skill=>!speciesBlocked.has(skill))||'';
  }
  const blocked=new Set([...bg.skills,builder.speciesSkill,...featSkills].filter(Boolean));
  const hadClassChoices=builder.classSkills.length>0;
  const kept=[...new Set(builder.classSkills)].filter(skill=>cls.options.includes(skill)&&!blocked.has(skill)).slice(0,cls.count);
  // Conserva únicamente las elecciones realizadas. No completa automáticamente
  // las plazas restantes, para que una selección no marque otras opciones.
  builder.classSkills=kept;

  const toolRule=CLASS_TOOL_RULES[builder.className]||{fixed:[],count:0,options:[]};
  const backgroundTool=backgroundNeedsTool(builder.background)?builder.backgroundToolChoice:bg.tool;
  const blockedTools=new Set([...(toolRule.fixed||[]),backgroundTool,...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>FEAT_GEAR_CHOICES.includes(x)));
  const hadToolChoices=builder.classToolsChoices.length>0;
  const keptTools=[...new Set(builder.classToolsChoices)].filter(tool=>toolRule.options.includes(tool)&&!blockedTools.has(tool)).slice(0,toolRule.count);
  if(hadToolChoices)for(const tool of toolRule.options){
    if(keptTools.length>=toolRule.count)break;
    if(!blockedTools.has(tool)&&!keptTools.includes(tool))keptTools.push(tool);
  }
  builder.classToolsChoices=keptTools;
}
function validateBuilder() {
  normalizeBuilderSkillChoices();
  const errors=[];
  const validClass=classChosen&&CLASSES.includes(builder.className);
  const validSpecies=speciesChosen&&SPECIES.includes(builder.species);
  const validBackground=backgroundChosen&&Object.hasOwn(BACKGROUNDS,builder.background);
  if(!validBackground)errors.push('Confirma un trasfondo válido antes de continuar.');
  if(!validSpecies)errors.push('Confirma una especie válida antes de continuar.');
  if(!validClass)errors.push('Confirma una clase válida antes de continuar.');
  if(!Object.hasOwn(BACKGROUNDS,builder.background)||!CLASSES.includes(builder.className))return {errors,adjusted:{...builder.abilities}};
  const bg=BACKGROUNDS[builder.background],cls=CLASS_SKILLS[builder.className];
  if(!builder.name.trim())errors.push('Escribe el nombre del personaje.');
  if(validSpecies){
  if((SPECIES_CHOICES[builder.species]||[]).length&&!SPECIES_CHOICES[builder.species].includes(builder.speciesChoice))errors.push('Selecciona el linaje o legado de especie.');
  if(!(SPECIES_RULES[builder.species]?.sizes||[]).includes(builder.speciesSize))errors.push('Selecciona el tamaño permitido por la especie.');
  if(SPECIES_RULES[builder.species]?.magicAbility&&!MAGIC_ABILITIES.includes(builder.speciesMagicAbility))errors.push('Selecciona la aptitud mágica del linaje.');
  if(builder.species==='Elfo'&&(!['Percepción','Perspicacia','Supervivencia'].includes(builder.speciesSkill)||bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].includes(builder.speciesSkill)))errors.push('Elige una habilidad permitida por Elfo que no repita una competencia del trasfondo o una dote.');
  if(builder.species==='Humano'&&(!builder.speciesSkill||!STANDARD_SKILLS.includes(builder.speciesSkill)||bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].includes(builder.speciesSkill)))errors.push('Elige una habilidad adicional de Humano que no repita una competencia del trasfondo o una dote.');
  if(builder.species==='Humano'&&(!ORIGIN_FEATS.includes(builder.speciesExtraFeat)||builder.speciesExtraFeat===bg.feat))errors.push('La dote adicional de Humano debe ser válida y distinta de la dote del trasfondo.');
 }
  if(!validFeatChoices(bg.feat,builder.backgroundFeatChoices,'background'))errors.push('Completa las tres elecciones de la dote del trasfondo sin repetir competencias o herramientas.');
  if(validSpecies&&builder.species==='Humano'&&!validFeatChoices(builder.speciesExtraFeat,builder.speciesFeatChoices,'species'))errors.push('Completa las tres elecciones de la dote adicional humana sin duplicados.');
  const requiredMasteries=builder.className==='Guerrero'?3:['Bárbaro','Explorador','Paladín','Pícaro'].includes(builder.className)?2:0;
  const allowedMasteries=WEAPON_MASTERY_OPTIONS.filter(w=>builder.className==='Bárbaro'?!['Arco corto','Arco largo','Ballesta de mano','Ballesta pesada','Ballesta ligera','Cerbatana','Honda','Mosquete','Pistola','Dardo'].includes(w):builder.className==='Pícaro'?['Bastón','Daga','Garrote','Garrote grande','Hacha de mano','Hoz','Jabalina','Lanza','Martillo ligero','Maza','Arco corto','Ballesta ligera','Dardo','Honda','Cimitarra','Espada corta','Estoque','Látigo','Ballesta de mano'].includes(w):true);
  if(builder.weaponMasteries.length!==requiredMasteries||new Set(builder.weaponMasteries).size!==requiredMasteries||!builder.weaponMasteries.every(w=>allowedMasteries.includes(w)))errors.push('Selecciona el número requerido de maestrías con armas permitidas para tu clase.');
  if(CLASS_SPECIALS[builder.className]?.options.length&&!CLASS_SPECIALS[builder.className].options.includes(builder.classSpecialChoice))errors.push('Selecciona la aptitud especial de clase.');
  const spellCounts=CLASS_SPELL_COUNTS[builder.className]||null,spellList=CLASS_SPELL_LISTS[builder.className]||null;
  if(spellCounts){
    const requiredCantrips=spellCounts.cantrips+((builder.className==='Clérigo'&&builder.classSpecialChoice==='Taumaturgo')||(builder.className==='Druida'&&builder.classSpecialChoice==='Naturalista')?1:0);
    if(builder.classCantrips.length!==requiredCantrips||new Set(builder.classCantrips).size!==requiredCantrips||!builder.classCantrips.every(x=>spellList.cantrips.includes(x)))errors.push('Elige la cantidad correcta de trucos de clase.');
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
  if(validSpecies&&builder.speciesSkill&&(bg.skills.includes(builder.speciesSkill)||[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].some(choice=>STANDARD_SKILLS.includes(choice)&&choice===builder.speciesSkill)))errors.push('La habilidad de especie no puede repetir una competencia del trasfondo o de una dote.');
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
  const featSkills=[...builder.backgroundFeatChoices,...builder.speciesFeatChoices].filter(x=>STANDARD_SKILLS.includes(x));
  let speciesCantrips=[];
  if(builder.species==='Aasimar')speciesCantrips=['Luz'];
  else if(builder.species==='Elfo')speciesCantrips=builder.speciesChoice==='Alto elfo'?['Prestidigitación']:builder.speciesChoice==='Drow'?['Luces danzantes']:['Saber druídico'];
  else if(builder.species==='Gnomo')speciesCantrips=builder.speciesChoice==='Gnomo de las rocas'?['Prestidigitación','Reparar']:['Ilusión menor'];
  else if(builder.species==='Tiefling')speciesCantrips=['Taumaturgia',builder.speciesChoice==='Abisal'?'Rociada venenosa':builder.speciesChoice==='Ctónico'?'Toque helado':'Descarga de fuego'];
  const speciesInnateSpells=builder.species==='Gnomo'&&builder.speciesChoice==='Gnomo de los bosques'?['Hablar con los animales']:[];
  const alwaysPreparedSpells=[...(builder.className==='Explorador'?['Marca del cazador']:[]),...(builder.className==='Druida'?['Hablar con los animales']:[]),...(builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto de la cadena'?['Encontrar familiar']:[])];
  const spellChoices=[...builder.classCantrips,...speciesCantrips,...speciesInnateSpells,...builder.backgroundMagic.cantrips,...(builder.species==='Humano'?builder.speciesMagic.cantrips:[]),...builder.warlockTomeCantrips,...builder.classSpells,...builder.wizardSpellbook,builder.backgroundMagic.spell,...(builder.species==='Humano'?[builder.speciesMagic.spell]:[]),...alwaysPreparedSpells,...(builder.className==='Brujo'&&builder.classSpecialChoice==='Pacto del grimorio'?builder.warlockTomeRituals:[])].filter(Boolean);
  const record={
    sheet:{hitPoints:0,maxHitPoints:0,temporaryHitPoints:0,armorClass:'',initiative:Math.floor((adjusted.Destreza-10)/2),speed:builder.species==='Goliat'?35:30,proficiencyBonus:2,hitDice:'1d'+({Bárbaro:12,Guerrero:10,Paladín:10,Explorador:10,Bardo:8,Clérigo:8,Druida:8,Monje:8,Pícaro:8,Hechicero:6,Mago:6,Brujo:8}[builder.className]||8),inspiration:false,deathSaveSuccesses:0,deathSaveFailures:0,attacks:'',features:(CLASS_FEATURES_LEVEL_1[builder.className]||[]).map(feature=>feature.name+'\n'+feature.description).join('\n\n'),equipmentNotes:'',treasure:'',notes:''},
    name:builder.name,concept:builder.concept,player:builder.player,startingEquipment:getSelectedStartingEquipment().items,startingCurrencyGold:getSelectedStartingEquipment().currencyGold,portrait:builder.portrait,age:builder.age,height:builder.height,appearance:builder.appearance,personality:builder.personality,ideals:builder.ideals,bonds:builder.bonds,flaws:builder.flaws,species:builder.species,speciesChoice:builder.speciesChoice,backgroundFeatChoices:builder.backgroundFeatChoices,speciesFeatChoices:builder.speciesFeatChoices,classSpecialChoice:builder.classSpecialChoice,classEquipmentChoice:builder.classEquipmentChoice,weaponMasteries:builder.weaponMasteries,speciesSize:builder.speciesSize,speciesMagicAbility:SPECIES_RULES[builder.species]?.magicAbility?builder.speciesMagicAbility:'',speciesTraits:SPECIES_RULES[builder.species]?.traits||'',
    speciesSkill:builder.speciesSkill,speciesExtraFeat:builder.species==='Humano'?builder.speciesExtraFeat:'',speciesCantrips,speciesInnateSpells,alwaysPreparedSpells,spellChoices,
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
    campaignId:htmlCreatorSceneContext.campaignId,
    createdWith:'characters-html-builder-v1'
  };
  try {
   const hitDie=Number(record.sheet.hitDice.split('d')[1]||8);record.sheet.hitPoints=Math.max(1,hitDie+Math.floor((adjusted.Constitución-10)/2));record.sheet.maxHitPoints=record.sheet.hitPoints;
   if(guestInvite){
    const api=String(window.DMSTATION_TRANSFER_API||"").replace(/\/$/,"");
    if(!api)throw new Error("El servicio de recepción aún no está configurado.");
    const response=await fetch(api+"/api/invites/"+encodeURIComponent(guestInvite.invite)+"/submissions",{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+guestInvite.token},body:JSON.stringify({character:record})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(result.error||"No se pudo enviar el personaje.");
    message.classList.remove('error');message.textContent="Personaje enviado al Dungeon Master. La ficha quedó pendiente de aprobación.";
    form.querySelectorAll("input,select,textarea,button").forEach(control=>control.disabled=true);
    form.querySelector(".form-actions")?.remove();
   }else{
    const saved=await CharacterStorageHTML.save(record);activeCharacterId=saved.id;localStorage.removeItem(draftKeyForCampaign(htmlCreatorSceneContext.campaignId));await publishHtmlCharacters();message.classList.remove('error');message.textContent='Personaje creado. Se ha generado su hoja editable.';await renderLibrary();showView('sheet');
   }
  }catch(error){message.textContent='No se pudo guardar: '+error.message;}
});
function signed(n){return (Number(n)>=0?'+':'')+Number(n);}
function abilityMod(n){return Math.floor((Number(n??10)-10)/2);}
function effectiveAbilityMod(character,ability){return abilityMod(character?.abilities?.[ability]);}
function calculatedSkillBonus(character,skill,ability,prof,trained,expert){return effectiveAbilityMod(character,ability)+(trained.has(skill)?prof:0)+(expert.has(skill)?prof:0);}
function skillAbility(skill){return ({'Acrobacias':'Destreza','Atletismo':'Fuerza','Conocimiento arcano':'Inteligencia','Engaño':'Carisma','Historia':'Inteligencia','Interpretación':'Carisma','Intimidación':'Carisma','Investigación':'Inteligencia','Juego de manos':'Destreza','Medicina':'Sabiduría','Naturaleza':'Inteligencia','Percepción':'Sabiduría','Perspicacia':'Sabiduría','Persuasión':'Carisma','Religión':'Inteligencia','Sigilo':'Destreza','Supervivencia':'Sabiduría','Trato con animales':'Sabiduría'})[skill]||'Sabiduría';}
function sheetStepper(key,value,label){return '<div class="sheet-stepper" role="group" aria-label="'+esc(label)+'"><button type="button" data-sheet-step="-1" data-step-key="'+esc(key)+'" aria-label="Restar 1 a '+esc(label)+'">−</button><strong data-step-value>'+signed(value)+'</strong><button type="button" data-sheet-step="1" data-step-key="'+esc(key)+'" aria-label="Sumar 1 a '+esc(label)+'">+</button></div>';}
function calculateMaxHitPoints(character,constitutionModifier=effectiveAbilityMod(character,'Constitución')){const die=Number(String(character?.sheet?.hitDice||'1d8').split('d')[1]||8);const level=Math.max(1,Number(character?.level)||1);const perLevel=Math.floor(die/2)+1;const speciesBonus=character?.species==='Enano'?level:0;return Math.max(1,die+constitutionModifier+(level-1)*(perLevel+constitutionModifier)+speciesBonus);}
function calculateArmorClass(character,armorBase=null,armorMaxDex=99,hasShield=false,shieldBonus=2,armorBonus=0){
 const dexterity=effectiveAbilityMod(character,'Destreza');
 const armor=Number.isFinite(Number(armorBase))&&armorBase!==null?Number(armorBase):10;
 const dexterityLimit=Number.isFinite(Number(armorMaxDex))?Number(armorMaxDex):99;
 const dexterityBonus=armor===10?dexterity:dexterityLimit===0?0:Math.min(dexterity,dexterityLimit);
 return armor+dexterityBonus+(hasShield?Math.max(0,Math.min(10,Number(shieldBonus)||0)):0)+Math.max(0,Math.min(10,Number(armorBonus)||0));
}
function buildCharacterInventoryRows(character){
 const starting=Array.isArray(character.startingEquipment)?character.startingEquipment:[];
 return [...starting,...(character.manualInventory||[])].reduce((rows,item)=>{
  const name=typeof item==='string'?item:(item?.name||item?.item||'');
  if(!name)return rows;
  let row=rows.find(entry=>entry.name===name);
  if(!row){row={name,quantity:0,sources:[],fallback:item};rows.push(row);}
  row.quantity+=Math.max(1,Number(item?.quantity)||1);
  const source=item?.source||(character.manualInventory?.includes(item)?'Añadido manualmente':'Equipo inicial');
  if(!row.sources.includes(source))row.sources.push(source);
  return rows;
 },[]).sort((a,b)=>a.name.localeCompare(b.name,'es'));
}
function characterArmorProfile(character,inventoryRows,itemByName){
 const armorNames=inventoryRows.map(row=>row.name).filter(name=>itemByName.get(name.toLocaleLowerCase('es'))?.type==='Armadura');
 const hasSavedArmor=Object.prototype.hasOwnProperty.call(character.sheet||{},'equippedArmor');
 const equipped=hasSavedArmor?character.sheet.equippedArmor:(armorNames[0]||'');
 const selected=itemByName.get(String(equipped||'').toLocaleLowerCase('es'));
 const hasSelectedBase=selected?.armorBase!==null&&selected?.armorBase!==undefined&&Number.isFinite(Number(selected?.armorBase));
 const baseName=character.sheet?.equippedArmorBase||'';
 const baseItem=itemByName.get(String(baseName).toLocaleLowerCase('es'));
 const hasBaseItem=baseItem?.type==='Armadura'&&baseItem.armorBase!==null&&baseItem.armorBase!==undefined&&Number.isFinite(Number(baseItem.armorBase));
 const armorBase=hasSelectedBase?Number(selected.armorBase):hasBaseItem?Number(baseItem.armorBase):null;
 const armorMaxDex=hasSelectedBase?Number(selected.armorMaxDex??99):hasBaseItem?Number(baseItem.armorMaxDex??99):99;
 const shieldAvailable=inventoryRows.some(row=>itemByName.get(row.name.toLocaleLowerCase('es'))?.type==='Escudo');
 const hasShield=Boolean(character.sheet?.equippedShield)&&shieldAvailable;
 const shieldBonus=Number(character.sheet?.shieldBonus??2);
 const armorBonus=selected&&!hasSelectedBase&&hasBaseItem?Number(character.sheet?.armorBonus??0):Number(selected?.armorBonus??0);
 return {armorNames,equipped,selected,needsBase:Boolean(selected&&!hasSelectedBase),baseName,armorBase,armorMaxDex,shieldAvailable,hasShield,shieldBonus,armorBonus,armorClass:calculateArmorClass(character,armorBase,armorMaxDex,hasShield,shieldBonus,armorBonus)};
}
function sheetArmorControls(character,inventoryRows,itemByName){
 const profile=characterArmorProfile(character,inventoryRows,itemByName);
 const baseArmorNames=[...itemByName.values()].filter(item=>item.type==='Armadura'&&item.armorBase!==null&&item.armorBase!==undefined&&Number.isFinite(Number(item.armorBase)));
 const baseSelect=profile.needsBase?'<div class="sheet-stat sheet-armor-equipment"><span>Tipo de armadura base</span><select data-sheet-edit="equippedArmorBase" aria-label="Tipo de armadura base"><option value="">Seleccionar base…</option>'+baseArmorNames.map(item=>'<option value="'+esc(item.name)+'" data-armor-base="'+esc(item.armorBase)+'" data-armor-max-dex="'+esc(item.armorMaxDex??99)+'"'+(item.name===profile.baseName?' selected':'')+'>'+esc(item.name)+'</option>').join('')+'</select></div><div class="sheet-stat sheet-armor-equipment"><span>Bonificador mágico de armadura</span><input type="number" min="0" max="10" step="1" data-sheet-edit="armorBonus" value="'+esc(character.sheet?.armorBonus??0)+'"></div>':'';
 const shieldControls=profile.shieldAvailable?'<div class="sheet-stat sheet-armor-equipment"><span>Escudo equipado</span><input type="checkbox" data-sheet-edit="equippedShield" aria-label="Escudo equipado"'+(profile.hasShield?' checked':'')+'></div><div class="sheet-stat sheet-armor-equipment"><span>Bonificador total del escudo</span><input type="number" min="0" max="10" step="1" data-sheet-edit="shieldBonus" value="'+esc(character.sheet?.shieldBonus??2)+'"></div>':'';
 return '<div class="sheet-stat sheet-armor-equipment"><span>Armadura equipada</span><select data-sheet-edit="equippedArmor" aria-label="Armadura equipada"><option value="" data-armor-base="10" data-armor-max-dex="99"'+(profile.equipped===''?' selected':'')+'>Sin armadura</option>'+profile.armorNames.map(name=>{const item=itemByName.get(name.toLocaleLowerCase('es'));return '<option value="'+esc(name)+'" data-armor-base="'+esc(item.armorBase??'')+'" data-armor-max-dex="'+esc(item.armorMaxDex??99)+'"'+(name===profile.equipped?' selected':'')+'>'+esc(name)+'</option>';}).join('')+'</select></div>'+baseSelect+shieldControls+'<div class="sheet-stat dm-stat-ac"><span>Clase de armadura</span><strong data-sheet-derived="Clase de armadura">'+profile.armorClass+'</strong></div>';
}
function sheetNumericLimits(key){
 if(String(key).startsWith('ability:'))return {min:1,max:30};
 return ({hitDiceCount:{min:1,max:20},proficiencyBonus:{min:0,max:10},speed:{min:0,max:300},hitPoints:{min:0,max:9999},maxHitPoints:{min:1,max:9999}})[key]||null;
}
function normalizeSheetNumericValue(key,value){
 const limits=sheetNumericLimits(key);
 return limits?Math.min(limits.max,Math.max(limits.min,Math.round(value))):Math.round(value);
}
function sheetInput(key,value,label=''){
 const limits=sheetNumericLimits(key);
 return '<input class="sheet-value-input" type="number" step="1"'+(limits?' min="'+limits.min+'" max="'+limits.max+'"':'')+' data-sheet-edit="'+esc(key)+'"'+(label==='PG máximos'?' data-sheet-derived="PG máximos"':'')+' value="'+esc(value)+'" aria-label="'+esc(label||key)+'">';
}
function sheetStat(label,value,key){const derived=['Percepción pasiva','PG máximos','Iniciativa'].includes(label);const color=label==='PG actuales'||label==='PG máximos'?'hp':label==='PG temporales'?'temp':label==='Clase de armadura'?'ac':'';return '<div class="sheet-stat '+(color?'dm-stat-'+color:'')+'"><span>'+label+'</span>'+(key?sheetInput(key,value,label):'<strong'+(derived?' data-sheet-derived="'+esc(label)+'"':'')+'>'+esc(value)+'</strong>')+'</div>';}
function sheetHitDiceInput(value){const match=String(value||'1d8').match(/^(\d+)d(\d+)$/i);return '<div class="sheet-stat"><span>Dado(s) de golpe · d'+(match?.[2]||8)+'</span>'+sheetInput('hitDiceCount',Number(match?.[1]||1),'Cantidad de dados de golpe')+'</div>';}
function sheetTraitCard(name,origin,description=''){return '<details class="sheet-feature-row"><summary><strong>'+esc(name)+'</strong><span class="sheet-origin">'+esc(origin)+'</span></summary><p>'+esc(description||'No hay descripción registrada en el catálogo.')+'</p></details>';}
function sheetCatalogEntry(name,meta,description,extra=''){return '<details class="sheet-catalog-entry"><summary><strong>'+esc(name)+'</strong><span>'+esc(meta||'')+'</span></summary><div class="sheet-entry-description"><p>'+esc(description||'No hay descripción registrada en el catálogo.')+'</p>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</div></details>';}
const WEAPON_RULES={
 'Bastón':['1d6 contundente','Cuerpo a cuerpo · 1,5 m','Versátil (1d8)','Derribar','2 kg','Sencilla cuerpo a cuerpo'],
 'Daga':['1d4 perforante','Cuerpo a cuerpo · 1,5 m; arrojadiza · 6/18 m','Arrojadiza (6/18), ligera, sutil','Mellar','0,5 kg','Sencilla cuerpo a cuerpo'],
 'Garrote':['1d4 contundente','Cuerpo a cuerpo · 1,5 m','Ligero','Ralentizar','1 kg','Sencilla cuerpo a cuerpo'],
 'Garrote grande':['1d8 contundente','Cuerpo a cuerpo · 1,5 m','A dos manos','Empujar','5 kg','Sencilla cuerpo a cuerpo'],
 'Hacha de mano':['1d6 cortante','Cuerpo a cuerpo · 1,5 m; arrojadiza · 6/18 m','Arrojadiza (6/18), ligera','Molestar','1 kg','Sencilla cuerpo a cuerpo'],
 'Hoz':['1d4 cortante','Cuerpo a cuerpo · 1,5 m','Ligera','Mellar','1 kg','Sencilla cuerpo a cuerpo'],
 'Jabalina':['1d6 perforante','Cuerpo a cuerpo · 1,5 m; arrojadiza · 9/36 m','Arrojadiza (9/36)','Ralentizar','1 kg','Sencilla cuerpo a cuerpo'],
 'Lanza':['1d6 perforante','Cuerpo a cuerpo · 1,5 m; arrojadiza · 6/18 m','Arrojadiza (6/18), versátil (1d8)','Debilitar','1,5 kg','Sencilla cuerpo a cuerpo'],
 'Martillo ligero':['1d4 contundente','Cuerpo a cuerpo · 1,5 m; arrojadizo · 6/18 m','Arrojadizo (6/18), ligero','Mellar','1 kg','Sencilla cuerpo a cuerpo'],
 'Maza':['1d6 contundente','Cuerpo a cuerpo · 1,5 m','—','Debilitar','2 kg','Sencilla cuerpo a cuerpo'],
 'Arco corto':['1d6 perforante','A distancia · 24/96 m','A dos manos, munición (flechas)','Molestar','1 kg','Sencilla a distancia'],
 'Ballesta ligera':['1d8 perforante','A distancia · 24/96 m','A dos manos, munición (virotes), recarga','Ralentizar','2,5 kg','Sencilla a distancia'],
 'Dardo':['1d4 perforante','Cuerpo a cuerpo · 1,5 m; arrojadizo · 6/18 m','Arrojadizo (6/18), sutil','Molestar','125 g','Sencilla a distancia'],
 'Honda':['1d4 contundente','A distancia · 9/36 m','Munición (proyectiles)','Ralentizar','—','Sencilla a distancia'],
 'Alabarda':['1d10 cortante','Cuerpo a cuerpo · 3 m','A dos manos, gran alcance, pesada','Hender','3 kg','Marcial cuerpo a cuerpo'],
 'Cimitarra':['1d6 cortante','Cuerpo a cuerpo · 1,5 m','Ligera, sutil','Mellar','1,5 kg','Marcial cuerpo a cuerpo'],
 'Espada corta':['1d6 perforante','Cuerpo a cuerpo · 1,5 m','Ligera, sutil','Molestar','1 kg','Marcial cuerpo a cuerpo'],
 'Espada larga':['1d8 cortante','Cuerpo a cuerpo · 1,5 m','Versátil (1d10)','Debilitar','1,5 kg','Marcial cuerpo a cuerpo'],
 'Espadón':['2d6 cortante','Cuerpo a cuerpo · 1,5 m','A dos manos, pesada','Rozar','3 kg','Marcial cuerpo a cuerpo'],
 'Estoque':['1d8 perforante','Cuerpo a cuerpo · 1,5 m','Sutil','Molestar','1 kg','Marcial cuerpo a cuerpo'],
 'Guja':['1d10 cortante','Cuerpo a cuerpo · 3 m','A dos manos, gran alcance, pesada','Rozar','3 kg','Marcial cuerpo a cuerpo'],
 'Hacha a dos manos':['1d12 cortante','Cuerpo a cuerpo · 1,5 m','A dos manos, pesada','Hender','3,5 kg','Marcial cuerpo a cuerpo'],
 'Hacha de guerra':['1d8 cortante','Cuerpo a cuerpo · 1,5 m','Versátil (1d10)','Derribar','2 kg','Marcial cuerpo a cuerpo'],
 'Lanza de caballería':['1d10 perforante','Cuerpo a cuerpo · 3 m','A dos manos (salvo montado), gran alcance, pesada','Derribar','3 kg','Marcial cuerpo a cuerpo'],
 'Látigo':['1d4 cortante','Cuerpo a cuerpo · 3 m','Gran alcance, sutil','Ralentizar','1,5 kg','Marcial cuerpo a cuerpo'],
 'Lucero del alba':['1d8 perforante','Cuerpo a cuerpo · 1,5 m','—','Debilitar','2 kg','Marcial cuerpo a cuerpo'],
 'Mangual':['1d8 contundente','Cuerpo a cuerpo · 1,5 m','—','Debilitar','1 kg','Marcial cuerpo a cuerpo'],
 'Martillo de guerra':['1d8 contundente','Cuerpo a cuerpo · 1,5 m','Versátil (1d10)','Empujar','2,5 kg','Marcial cuerpo a cuerpo'],
 'Maza a dos manos':['2d6 contundente','Cuerpo a cuerpo · 1,5 m','A dos manos, pesada','Derribar','5 kg','Marcial cuerpo a cuerpo'],
 'Pica':['1d10 perforante','Cuerpo a cuerpo · 3 m','A dos manos, gran alcance, pesada','Empujar','9 kg','Marcial cuerpo a cuerpo'],
 'Pico de guerra':['1d8 perforante','Cuerpo a cuerpo · 1,5 m','Versátil (1d10)','Debilitar','1 kg','Marcial cuerpo a cuerpo'],
 'Tridente':['1d8 perforante','Cuerpo a cuerpo · 1,5 m; arrojadizo · 6/18 m','Arrojadizo (6/18), versátil (1d10)','Derribar','2 kg','Marcial cuerpo a cuerpo'],
 'Arco largo':['1d8 perforante','A distancia · 45/180 m','A dos manos, munición (flechas), pesado','Ralentizar','1 kg','Marcial a distancia'],
 'Ballesta de mano':['1d6 perforante','A distancia · 9/36 m','Ligera, munición (virotes), recarga','Molestar','1,5 kg','Marcial a distancia'],
 'Ballesta pesada':['1d10 perforante','A distancia · 30/120 m','A dos manos, munición (virotes), pesada, recarga','Empujar','9 kg','Marcial a distancia'],
 'Cerbatana':['1 perforante','A distancia · 7,5/30 m','Munición (dardos), recarga','Molestar','0,5 kg','Marcial a distancia'],
 'Mosquete':['1d12 perforante','A distancia · 12/36 m','A dos manos, munición (balas), recarga','Ralentizar','5 kg','Marcial a distancia'],
 'Pistola':['1d10 perforante','A distancia · 9/27 m','Munición (balas), recarga','Molestar','1,5 kg','Marcial a distancia']
};
function sheetWeaponCard(item,character,weaponData=[]){const name=typeof item==='string'?item:(item?.name||item?.item||'');if(!name)return '';const data=weaponData.find(x=>String(x.name||'').toLocaleLowerCase('es')===name.toLocaleLowerCase('es'))||{};const rule=WEAPON_RULES[name]||[];const properties=rule[2]||data.properties||'—';const finesse=/sutil/i.test(properties);const ranged=String(rule[1]||'').startsWith('A distancia');const ability=ranged?'Destreza':finesse?(effectiveAbilityMod(character,'Destreza')>=effectiveAbilityMod(character,'Fuerza')?'Destreza':'Fuerza'):(effectiveAbilityMod(character,'Fuerza')>=effectiveAbilityMod(character,'Destreza')?'Fuerza':'Destreza');const attack=effectiveAbilityMod(character,ability)+Number(character.sheet?.proficiencyBonus??2);const damageBonus=effectiveAbilityMod(character,ability);return '<article class="sheet-weapon-card"><h4>'+esc(name)+'</h4><div><span>BONO PARA ATACAR · '+ability+'</span><strong>'+signed(attack)+'</strong></div><div><span>DAÑO</span><strong>'+esc(rule[0]||data.damage||'—')+(damageBonus?' '+signed(damageBonus):'')+'</strong></div><div><span>ALCANCE</span><strong>'+esc(rule[1]||data.range||'—')+'</strong></div><div><span>PROPIEDADES</span><strong>'+esc(properties)+'</strong></div><div><span>MAESTRÍA</span><strong>'+esc(rule[3]||data.mastery||'—')+'</strong></div><div><span>PESO</span><strong>'+esc(rule[4]||data.weight||'—')+'</strong></div><small>'+esc(rule[5]||data.type||'Arma')+'</small><p>'+esc(data.description||'')+'</p></article>';}
function uniqueNames(values){return [...new Set((values||[]).map(x=>typeof x==='string'?x:(x?.name||x?.item||'')).filter(Boolean))];}
function spellSlotCounts(character){
 const level=Math.max(1,Math.min(20,Number(character.level)||1));
 const full=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
 const half=[[],[2],[3],[3],[4,2],[4,2],[4,3],[4,3],[4,3,2],[4,3,2],[4,3,3],[4,3,3],[4,3,3,1],[4,3,3,1],[4,3,3,2],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2]];
 if(character.characterClass==='Brujo')return [{level:Math.min(5,Math.ceil(level/2)),count:level===1?1:level<11?2:level<17?3:4,pact:true}];
 const slots=['Bardo','Clérigo','Druida','Hechicero','Mago'].includes(character.characterClass)?full[level-1]:['Paladín','Explorador'].includes(character.characterClass)?half[level-1]:[];
 return slots.map((count,index)=>({level:index+1,count,pact:false}));
}
function spellSlotMarkup(character){
 const slots=spellSlotCounts(character),used=character.sheet?.spellSlotsUsed||{};
 if(!slots.length)return '<p class="sheet-muted">Esta clase no tiene espacios de conjuro en este nivel.</p>';
 return '<section class="sheet-spell-slots"><h4>Espacios de conjuro</h4>'+slots.map(slot=>{const key=slot.pact?'pact':String(slot.level);const spent=Array.isArray(used[key])?used[key]:[];return '<div class="sheet-spell-slot-row"><span>'+(slot.pact?'Espacios de pacto · nivel '+slot.level:'Nivel '+slot.level)+'</span><div class="sheet-spell-slot-boxes">'+Array.from({length:slot.count},(_,i)=>'<button type="button" class="sheet-spell-slot '+(spent[i]?'is-used':'')+'" data-spell-slot="'+key+'" data-spell-slot-index="'+i+'" aria-pressed="'+Boolean(spent[i])+'" aria-label="Espacio '+(i+1)+' de nivel '+slot.level+'">'+(spent[i]?'✓':'')+'</button>').join('')+'</div><small>'+Math.max(0,slot.count-spent.filter(Boolean).length)+' / '+slot.count+' disponibles</small></div>';}).join('')+'</section>';
}
async function renderCharacterSheetUnsafe(preferredTab='actions'){
 const root=document.querySelector('#character-sheet-content');if(!root)return;const rows=await readCharacters(),c=rows.find(x=>x.id===activeCharacterId);if(!c){root.textContent='No se encontró el personaje.';return;}c.sheet=c.sheet||{};const s=c.sheet,a=c.abilities||{},prof=Number(s.proficiencyBonus||({1:2,5:3,9:4,13:5,17:6}[Number(c.level)||1]||2));
 const [classRows,subclassRaw,spells,items]=await Promise.all([loadCatalog('classes'),loadCatalog('subclasses'),loadCatalog('spells'),loadCatalog('items')]);
 const classFeatureCatalog=classRows.filter(x=>x.className===c.characterClass);const classFeatures=classFeatureCatalog.filter(x=>Number(x.level)<=Number(c.level||1));
 const subclassRows=subclassRaw.filter(f=>f.className===c.characterClass);
 const savedTraits=Array.isArray(c.manualClassTraits)?c.manualClassTraits:[];const allTraits=[...classFeatures.map(f=>({...f,origin:'Clase · Nivel '+f.level})),...subclassRows.filter(f=>savedTraits.some(s=>s.name===f.name&&s.subclassName===f.subclassName)).map(f=>({...f,origin:f.subclassName+' · Nivel '+f.level})),...savedTraits.filter(s=>!classFeatures.some(f=>f.name===s.name&&Number(f.level)===Number(s.level)))];
 const speciesTraits=c.speciesTraits?sheetTraitCard('Rasgos de '+(c.species||'Especie'),'Especie',c.speciesTraits):'';const featNames=[c.backgroundFeat,c.speciesExtraFeat,...(c.backgroundFeatChoices||[]),...(c.speciesFeatChoices||[])].filter((x,i,z)=>x&&z.indexOf(x)===i);
 const skillDefs=[['Acrobacias','Destreza'],['Atletismo','Fuerza'],['Conocimiento arcano','Inteligencia'],['Engaño','Carisma'],['Historia','Inteligencia'],['Interpretación','Carisma'],['Intimidación','Carisma'],['Investigación','Inteligencia'],['Juego de manos','Destreza'],['Medicina','Sabiduría'],['Naturaleza','Inteligencia'],['Percepción','Sabiduría'],['Perspicacia','Sabiduría'],['Persuasión','Carisma'],['Religión','Inteligencia'],['Sigilo','Destreza'],['Supervivencia','Sabiduría'],['Trato con animales','Sabiduría']];const trained=new Set(c.skills||[]),expert=new Set(c.skillExpertise||[]),saves=new Set(c.savingThrowProficiencies||[]);
 const spellNames=uniqueNames([...(c.classCantrips||[]),...(c.classSpells||[]),...(c.wizardSpellbook||[]),...(c.speciesCantrips||[]),...(c.speciesInnateSpells||[]),...(c.alwaysPreparedSpells||[]),...(c.warlockTomeCantrips||[]),...(c.warlockTomeRituals||[]),...(c.manualSpells||[])]).sort((x,y)=>x.localeCompare(y,'es'));const spellByName=new Map(spells.map(x=>[String(x.name).toLocaleLowerCase('es'),x]));
 const inventoryRows=buildCharacterInventoryRows(c);const inventoryNames=inventoryRows.map(x=>x.name);const itemByName=new Map(items.map(x=>[String(x.name).toLocaleLowerCase('es'),x]));
 const spellOptions=[...spells].sort((x,y)=>Number(x.level||0)-Number(y.level||0)||String(x.school||'').localeCompare(String(y.school||''),'es')||x.name.localeCompare(y.name,'es'));const itemOptions=[...items].sort((x,y)=>x.name.localeCompare(y.name,'es'));const orderedSpellEntries=spellNames.map(name=>({name,spell:spellByName.get(name.toLocaleLowerCase('es'))})).sort((x,y)=>Number(x.spell?.level||0)-Number(y.spell?.level||0)||String(x.spell?.school||'').localeCompare(String(y.spell?.school||''),'es')||x.name.localeCompare(y.name,'es'));const spellGroups=[...new Set(orderedSpellEntries.map(x=>Number(x.spell?.level)||0))].sort((a,b)=>a-b);
 const featureOptions=[...classFeatureCatalog,...subclassRows].sort((x,y)=>Number(x.level)-Number(y.level)||String(x.name).localeCompare(String(y.name),'es'));
 let out='<div class="sheet-page">';out+='<header class="sheet-identity">'+(c.portrait?'<img class="sheet-portrait" src="'+esc(c.portrait)+'" alt="">':'<div class="sheet-portrait sheet-no-portrait">D&amp;D</div>')+'<div><span class="sheet-kicker">D&amp;D · 2024</span><h2>'+esc(c.name||'Personaje')+'</h2><p>'+esc(c.characterClass||'')+' · Nivel '+esc(c.level||1)+' · '+esc(c.species||'')+' · '+esc(c.background||'')+'</p></div></header>';
 out+='<section class="sheet-abilities">'+['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'].map(n=>{const score=Number(a[n]??10),mod=effectiveAbilityMod(c,n),saveBonus=mod+(saves.has(n)?prof:0);return '<div class="sheet-ability-card" data-ability-color="'+abilityColorKey(n)+'"><span>'+n+'</span>'+sheetInput('ability:'+n,score,'Puntuación de '+n)+'<strong class="sheet-ability-modifier" data-ability-modifier="'+esc(n)+'">'+signed(mod)+'</strong><small>Salvación <strong data-ability-save="'+esc(n)+'" data-save-proficient="'+(saves.has(n)?'1':'0')+'">'+signed(saveBonus)+'</strong></small></div>';}).join('')+'</section>';
 const level=Math.max(1,Number(c.level)||1),hp=Number(s.maxHitPoints)>0?Number(s.maxHitPoints):calculateMaxHitPoints(c);const perceptionBonus=calculatedSkillBonus(c,'Percepción','Sabiduría',prof,trained,expert);const dexterityModifier=effectiveAbilityMod(c,'Destreza');out+='<section class="sheet-combat">'+sheetStat('Competencia',prof,'proficiencyBonus')+sheetStat('Velocidad (pies)',Number(s.speed??30),'speed')+sheetHitDiceInput(s.hitDice)+sheetStat('Percepción pasiva',10+perceptionBonus)+sheetStat('PG actuales',s.hitPoints??hp,'hitPoints')+sheetStat('PG máximos',hp,'maxHitPoints')+sheetArmorControls(c,inventoryRows,itemByName)+sheetStat('Iniciativa',signed(dexterityModifier))+'</section>';
 out+='<div class="sheet-main-grid"><section class="sheet-card sheet-skills"><h3>Habilidades</h3>'+skillDefs.map(([n,ab])=>{const bonus=calculatedSkillBonus(c,n,ab,prof,trained,expert);return '<div class="sheet-skill-row '+(trained.has(n)?'is-trained':'')+'" data-skill-ability="'+esc(ab)+'" data-skill-proficient="'+(trained.has(n)?'1':'0')+'" data-skill-expertise="'+(expert.has(n)?'1':'0')+'"><span>'+esc(n)+'</span><strong class="sheet-derived-bonus">'+signed(bonus)+'</strong></div>';}).join('')+'</section><div class="sheet-side-stack"><section class="sheet-card sheet-traits-card"><h3>Rasgos de clase y subclase</h3>'+(allTraits.length?allTraits.map(f=>sheetTraitCard(f.name,f.origin||((f.subclassName||'Clase')+' · Nivel '+(f.level||'?')),f.description)).join(''):'<p class="sheet-muted">No hay rasgos registrados para este nivel.</p>')+'<div class="sheet-add-row"><label>Elegir rasgo<select id="sheet-trait-choice"><option value="">Selecciona un rasgo disponible</option>'+Array.from({length:20},(_,i)=>i+1).map(l=>{const group=featureOptions.filter(f=>Number(f.level)===l&&!allTraits.some(t=>t.name===f.name&&Number(t.level)===l&&(t.subclassName||'')===(f.subclassName||'')));return group.length?'<optgroup label="Nivel '+l+'">'+group.map(f=>'<option value="'+esc(JSON.stringify({name:f.name,level:f.level,subclassName:f.subclassName||''}))+'">'+esc((f.subclassName?f.subclassName+' — ':'')+f.name)+'</option>').join('')+'</optgroup>':'';}).join('')+'</select></label><button type="button" class="secondary" data-add-sheet="trait">＋ Agregar rasgo</button></div></section><section class="sheet-card sheet-feats-card"><h3>Dotes</h3>'+(featNames.map(n=>sheetTraitCard(n,'Dote','')).join('')||'<p class="sheet-muted">Sin dotes adicionales.</p>')+'</section></div></div>';
 out+='<nav class="sheet-subtabs"><button type="button" class="active" data-sheet-tab="actions">Acciones</button><button type="button" data-sheet-tab="spells">Conjuros</button><button type="button" data-sheet-tab="inventory">Inventario</button><button type="button" data-sheet-tab="level">Subir nivel</button></nav>';
 const weaponMasteries=c.weaponMasteries||[];const weaponRows=inventoryNames.filter(n=>itemByName.get(n.toLocaleLowerCase('es'))?.type==='Arma'||Object.hasOwn(WEAPON_RULES,n));
 out+='<section class="sheet-tab-panel active" data-sheet-panel="actions"><div class="sheet-card"><h3>Maestría con armas</h3><div class="sheet-mastery-list">'+weaponMasteries.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div>'+(weaponRows.length?weaponRows.map(n=>sheetWeaponCard(n,c,items)).join(''):'<p class="sheet-muted">No hay armas registradas.</p>')+'</div></section>';
 out+='<section class="sheet-tab-panel sheet-spells-panel" data-sheet-panel="spells"><div class="sheet-card sheet-spells-card"><h3>Conjuros conocidos y preparados</h3><div class="sheet-spells-content">'+spellSlotMarkup(c)+(spellNames.length?spellGroups.map(level=>'<section class="sheet-spell-group"><h4>'+(level===0?'Trucos':'Conjuros de nivel '+level)+'</h4>'+orderedSpellEntries.filter(x=>(Number(x.spell?.level)||0)===level).map(({name,spell})=>spell?sheetCatalogEntry(spell.name,(spell.school||'')+' · '+(spell.level===0?'Truco':'Nivel '+spell.level),spell.description,'Tiempo: '+(spell.castingTime||'—')+' · Alcance: '+(spell.range||'—')+' · Componentes: '+(spell.components||'—')+' · Duración: '+(spell.duration||'—')):sheetCatalogEntry(name,'Conjuro','No se encontró en el catálogo de conjuros.')).join('')+'</section>').join(''):'<p class="sheet-muted">Todavía no hay conjuros elegidos.</p>')+'<div class="sheet-add-row"><label>Buscar conjuro<input id="sheet-spell-search" list="sheet-spell-options" placeholder="Buscar por nombre"></label><datalist id="sheet-spell-options">'+spellOptions.map(x=>'<option value="'+esc(x.name)+'"></option>').join('')+'</datalist><button type="button" class="secondary" data-add-sheet="spell">＋ Agregar conjuro</button></div></div></div></section>';
 out+='<section class="sheet-tab-panel" data-sheet-panel="inventory"><div class="sheet-card"><h3>Inventario</h3><p class="sheet-inventory-currency">Dinero inicial: <strong>'+esc(c.startingCurrencyGold||0)+' po</strong></p>'+(inventoryRows.length?inventoryRows.map(row=>{const n=row.name,it=itemByName.get(n.toLocaleLowerCase('es')),fallback=row.fallback;const extra=['Cantidad: '+row.quantity,'Origen: '+row.sources.join(' / '),it?.damage?'Daño: '+it.damage:'',it?.properties?'Propiedades: '+it.properties:'',fallback?.resolved===false?'Pendiente de identificar en el catálogo':''].filter(Boolean).join(' · ');return it?sheetCatalogEntry(it.name,(it.type||'Objeto')+' · '+(it.weight||'Peso no indicado')+' · '+(it.price||'Precio no indicado'),it.description,extra):sheetCatalogEntry(n,'Equipo pendiente de catálogo',fallback?.description||'No se encontró una descripción en el catálogo.',extra);}).join(''):'<p class="sheet-muted">El inventario está vacío.</p>')+'<div class="sheet-add-row"><label>Buscar objeto<input id="sheet-item-search" list="sheet-item-options" placeholder="Buscar por nombre"></label><datalist id="sheet-item-options">'+itemOptions.map(x=>'<option value="'+esc(x.name)+'"></option>').join('')+'</datalist><button type="button" class="secondary" data-add-sheet="item">＋ Agregar objeto</button></div><p class="sheet-muted">Los objetos se muestran con su descripción, peso, precio y propiedades disponibles.</p></div></section>';
 const advancement=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];const hitDice={'Bárbaro':12,'Guerrero':10,'Paladín':10,'Explorador':10,'Bardo':8,'Clérigo':8,'Druida':8,'Monje':8,'Pícaro':8,'Brujo':8,'Hechicero':6,'Mago':6};const current=Math.max(1,Math.min(20,Number(c.level)||1));
 out+='<section class="sheet-tab-panel" data-sheet-panel="level"><div class="sheet-card"><h3>Progresión de '+esc(c.characterClass||'clase')+'</h3><p class="sheet-muted">Los rasgos de subclase son opciones alternativas, no rasgos adquiridos automáticamente. Solo se consideran parte de tu ficha cuando los agregas expresamente.</p><div class="sheet-level-table-wrap"><table class="sheet-level-table"><thead><tr><th>Nivel</th><th>PX</th><th>Competencia</th><th>Rasgos de clase</th><th>Opciones de subclase</th></tr></thead><tbody>'+Array.from({length:20},(_,i)=>{const l=i+1;const classNames=classFeatureCatalog.filter(f=>Number(f.level)===l).map(f=>f.name);const subclassGroups=new Map();subclassRows.filter(f=>Number(f.level)===l).forEach(f=>{const name=f.subclassName||'Subclase';if(!subclassGroups.has(name))subclassGroups.set(name,[]);subclassGroups.get(name).push(f.name)});const subclassNames=[...subclassGroups].map(([name,names])=>name+': '+names.join(', '));return '<tr class="'+(l===current?'is-current':'')+'"><td>'+l+'</td><td>'+advancement[i].toLocaleString('es-CL')+'</td><td>+'+(2+Math.floor(i/4))+'</td><td>'+esc(classNames.join(', ')||'—')+'</td><td>'+esc(subclassNames.join(' · ')||'—')+'</td></tr>';}).join('')+'</tbody></table></div></div></section>';
 out+='<div class="sheet-autosave-status" id="sheet-value-save-status" role="status" aria-live="polite">Los cambios se guardan automáticamente.</div>';
 out+='<div class="sheet-delete-row"><button id="delete-character-sheet" type="button">Eliminar personaje</button></div></div>';root.innerHTML=out;root.querySelectorAll('[data-sheet-tab]').forEach(tab=>tab.classList.toggle('active',tab.dataset.sheetTab===preferredTab));root.querySelectorAll('[data-sheet-panel]').forEach(panel=>panel.classList.toggle('active',panel.dataset.sheetPanel===preferredTab));
}

async function renderCharacterSheet(){
 const root=document.querySelector('#character-sheet-content');
 if(!root)return;
 const preferredTab=root.querySelector('[data-sheet-tab].active')?.dataset.sheetTab||'actions';
 root.innerHTML='<div class="empty-state">Cargando hoja del personaje…</div>';
 try{
  await renderCharacterSheetUnsafe(preferredTab);
 }catch(error){
  console.error('Error al construir la hoja del personaje:',error);
  root.innerHTML='<div class="empty-state sheet-load-error"><strong>No se pudo cargar la hoja.</strong><p>'+esc(error?.message||'Error desconocido')+'</p><button type="button" class="secondary" data-go="library">Volver a la biblioteca</button></div>';
 }
}

document.querySelector('#character-sheet-content')?.addEventListener('input',event=>{
 const input=event.target.closest('[data-sheet-edit^="ability:"]');if(!input)return;
 const ability=input.dataset.sheetEdit.slice(8),score=Number(input.value);if(!Number.isFinite(score))return;
 const modifier=Math.floor((score-10)/2),signedValue=n=>(n>=0?'+':'')+n;
 const card=input.closest('.sheet-ability-card');const modNode=card?.querySelector('[data-ability-modifier]');if(modNode)modNode.textContent=signedValue(modifier);
 const saveNode=card?.querySelector('[data-ability-save]');if(saveNode)saveNode.textContent=signedValue(modifier+(saveNode.dataset.saveProficient==='1'?Number(document.querySelector('[data-sheet-edit="proficiencyBonus"]')?.value||2):0));
 document.querySelectorAll('#character-sheet-content [data-skill-ability="'+CSS.escape(ability)+'"]').forEach(row=>{
  const bonus=modifier+(row.dataset.skillProficient==='1'?Number(document.querySelector('[data-sheet-edit="proficiencyBonus"]')?.value||2):0)+(row.dataset.skillExpertise==='1'?Number(document.querySelector('[data-sheet-edit="proficiencyBonus"]')?.value||2):0);
  const node=row.querySelector('.sheet-derived-bonus');if(node)node.textContent=signedValue(bonus);
 });
 if(ability==='Sabiduría'){
  const row=document.querySelector('#character-sheet-content [data-skill-ability="Sabiduría"] .sheet-derived-bonus');
  const passive=document.querySelector('#character-sheet-content [data-sheet-derived="Percepción pasiva"]');if(row&&passive)passive.textContent=String(10+Number(row.textContent.replace('+','')));
 }
 if(ability==='Destreza'){
  const initiative=document.querySelector('#character-sheet-content [data-sheet-derived="Iniciativa"]');if(initiative)initiative.textContent=signedValue(modifier);
  const armorSelect=document.querySelector('#character-sheet-content [data-sheet-edit="equippedArmor"]');const option=armorSelect?.selectedOptions?.[0];const armorBase=option?.dataset.armorBase===''?null:Number(option?.dataset.armorBase??10);const armorMaxDex=Number(option?.dataset.armorMaxDex??99);const shield=Boolean(document.querySelector('#character-sheet-content [data-sheet-edit="equippedShield"]')?.checked);const ac=document.querySelector('#character-sheet-content [data-sheet-derived="Clase de armadura"]');if(ac)ac.textContent=String(calculateArmorClass({abilities:{Destreza:score}},armorBase,armorMaxDex,shield));
 }
});
let sheetAutosaveTimer=null;
let sheetAutosaveQueue=Promise.resolve();
function snapshotCharacterSheetEdits(root=document.querySelector('#character-sheet-content')){
 if(!root)return [];
 return [...root.querySelectorAll('[data-sheet-edit]')].map(input=>{
  const key=input.dataset.sheetEdit;
  const option=key==='equippedArmor'||key==='equippedArmorBase'?input.selectedOptions?.[0]:null;
  return {
   key,
   value:input.value,
   checked:Boolean(input.checked),
   armorBase:option?(option.dataset.armorBase===''?null:Number(option.dataset.armorBase??10)):undefined,
   armorMaxDex:option?Number(option.dataset.armorMaxDex??99):undefined
  };
 });
}
async function persistCharacterSheetEdits(characterId=activeCharacterId,edits=null,campaignId=htmlCreatorSceneContext.campaignId){
 const targetId=characterId;
 if(!targetId)return sheetAutosaveQueue;
 const snapshot=edits||snapshotCharacterSheetEdits();
 sheetAutosaveQueue=sheetAutosaveQueue.then(async()=>{
  const character=await CharacterStorageHTML.get(targetId);
  if(!character)throw new Error('No se encontró el personaje.');
  character.sheet=character.sheet||{};
  character.abilities=character.abilities||{};
  const previousConstitution=effectiveAbilityMod(character,'Constitución');
  const adjustedFields=[];
  for(const edit of snapshot){
   const key=edit.key;
   if(key==='equippedArmor'){character.sheet.equippedArmor=edit.value;continue;}
   if(key==='equippedArmorBase'){character.sheet.equippedArmorBase=edit.value;continue;}
   if(key==='equippedShield'){character.sheet.equippedShield=edit.checked;continue;}
   const value=Number(edit.value);
   if(!Number.isFinite(value))continue;
   const limits=sheetNumericLimits(key),safeValue=limits?normalizeSheetNumericValue(key,value):value;
   if(limits&&safeValue!==value){adjustedFields.push(key);edit.value=String(safeValue);document.querySelectorAll('[data-sheet-edit]').forEach(input=>{if(input.dataset.sheetEdit===key)input.value=String(safeValue)});}
   if(key==='shieldBonus'){character.sheet.shieldBonus=Math.max(0,Math.min(10,Math.floor(value)));continue;}
   if(key==='armorBonus'){character.sheet.armorBonus=Math.max(0,Math.min(10,Math.floor(value)));continue;}
   if(key.startsWith('ability:')){
    const ability=key.slice(8);
    character.abilities[ability]=safeValue;
    if(character.sheet.manualAbilityModifiers)delete character.sheet.manualAbilityModifiers[ability];
   }else if(key==='hitDiceCount'){
    const die=Number(String(character.sheet.hitDice||'1d8').split('d')[1]||8);
    character.sheet.hitDice=Math.max(1,Math.min(20,Math.floor(safeValue)))+'d'+die;
   }else if(['proficiencyBonus','speed','hitPoints','maxHitPoints'].includes(key))character.sheet[key]=safeValue;
  }
  const nextConstitution=effectiveAbilityMod(character,'Constitución');
  if(nextConstitution!==previousConstitution){
   const level=Math.max(1,Number(character.level)||1);
   const previousMax=Number(character.sheet.maxHitPoints)>0?Number(character.sheet.maxHitPoints):calculateMaxHitPoints(character,previousConstitution);
   character.sheet.maxHitPoints=Math.max(1,previousMax+(nextConstitution-previousConstitution)*level);
  }
  character.sheet.initiative=effectiveAbilityMod(character,'Destreza');
  const inventoryRows=buildCharacterInventoryRows(character);
  const equipmentCatalog=await loadCatalog('items');
  const itemByName=new Map(equipmentCatalog.map(item=>[String(item.name).toLocaleLowerCase('es'),item]));
  character.sheet.armorClass=characterArmorProfile(character,inventoryRows,itemByName).armorClass;
  await CharacterStorageHTML.save(character);
  if(htmlCreatorSceneContext.campaignId===campaignId)await publishHtmlCharacters();
  if(String(activeCharacterId)===String(targetId)&&htmlCreatorSceneContext.campaignId===campaignId){
   const status=document.querySelector('#character-sheet-content #sheet-value-save-status');
   if(status)status.textContent=adjustedFields.length?'Se ajustaron y guardaron los valores fuera de rango: '+[...new Set(adjustedFields)].join(', ')+'.':'Guardado automáticamente.';
  }
 }).catch(error=>{
  if(String(activeCharacterId)===String(targetId)){
   const status=document.querySelector('#character-sheet-content #sheet-value-save-status');
   if(status)status.textContent='Error al guardar: '+error.message;
  }
  console.error('Error al guardar la hoja automáticamente:',error);
 });
 return sheetAutosaveQueue;
}
function flushSheetAutosave(){
 if(sheetAutosaveTimer){
  clearTimeout(sheetAutosaveTimer);
  sheetAutosaveTimer=null;
  return persistCharacterSheetEdits(activeCharacterId,snapshotCharacterSheetEdits(),htmlCreatorSceneContext.campaignId);
 }
 return sheetAutosaveQueue;
}
function scheduleSheetAutosave(immediate=false){
 clearTimeout(sheetAutosaveTimer);
 sheetAutosaveTimer=null;
 if(immediate){persistCharacterSheetEdits(activeCharacterId,snapshotCharacterSheetEdits(),htmlCreatorSceneContext.campaignId);return;}
 const status=document.querySelector('#sheet-value-save-status');if(status)status.textContent='Guardando…';
 sheetAutosaveTimer=setTimeout(()=>{
  sheetAutosaveTimer=null;
  persistCharacterSheetEdits(activeCharacterId,snapshotCharacterSheetEdits(),htmlCreatorSceneContext.campaignId);
 },450);
}
document.querySelector('#character-sheet-content')?.addEventListener('input',event=>{
 if(event.target.closest('[data-sheet-edit]'))scheduleSheetAutosave(false);
});
document.querySelector('#character-sheet-content')?.addEventListener('change',event=>{
 if(event.target.matches('[data-sheet-edit="equippedArmor"],[data-sheet-edit="equippedShield"]')){const select=document.querySelector('#character-sheet-content [data-sheet-edit="equippedArmor"]');const option=select?.selectedOptions?.[0];const base=option?.dataset.armorBase===''?null:Number(option?.dataset.armorBase??10);const maxDex=Number(option?.dataset.armorMaxDex??99);const shield=Boolean(document.querySelector('#character-sheet-content [data-sheet-edit="equippedShield"]')?.checked);const ac=document.querySelector('#character-sheet-content [data-sheet-derived="Clase de armadura"]');if(ac){const dexterity=Number(document.querySelector('[data-sheet-edit="ability:Destreza"]')?.value??10);ac.textContent=String(calculateArmorClass({abilities:{Destreza:dexterity}},base,maxDex,shield));}}
 if(event.target.closest('[data-sheet-edit]'))scheduleSheetAutosave(true);
});
document.querySelector('#character-sheet-content')?.addEventListener('click',async event=>{

 const stepper=event.target.closest('[data-sheet-step]');if(stepper)return;
 const spellSlot=event.target.closest('[data-spell-slot]');if(spellSlot){const rows=await readCharacters();const character=rows.find(x=>String(x.id)===String(activeCharacterId));if(!character)return;character.sheet=character.sheet||{};character.sheet.spellSlotsUsed=character.sheet.spellSlotsUsed||{};const key=spellSlot.dataset.spellSlot,index=Number(spellSlot.dataset.spellSlotIndex);const slots=character.sheet.spellSlotsUsed[key]||[];slots[index]=!slots[index];character.sheet.spellSlotsUsed[key]=slots;await CharacterStorageHTML.save(character);await renderCharacterSheet();return;}
 const tab=event.target.closest('[data-sheet-tab]');if(tab){const root=document.querySelector('#character-sheet-content');root.querySelectorAll('[data-sheet-tab]').forEach(x=>x.classList.toggle('active',x===tab));root.querySelectorAll('[data-sheet-panel]').forEach(x=>x.classList.toggle('active',x.dataset.sheetPanel===tab.dataset.sheetTab));return;}
 const add=event.target.closest('[data-add-sheet]');if(add){const type=add.dataset.addSheet;const rows=await readCharacters();const c=rows.find(x=>x.id===activeCharacterId);if(!c)return;
  if(type==='trait'){const value=document.querySelector('#sheet-trait-choice')?.value;if(!value)return;const choice=JSON.parse(value);const [classes,items]=await Promise.all([loadCatalog('classes'),loadCatalog('items')]);
  const itemByName=new Map(items.map(item=>[String(item.name).toLocaleLowerCase('es'),item]));const sub=await loadCatalog('subclasses');let feature=classes.find(f=>f.className===c.characterClass&&Number(f.level)===Number(choice.level)&&f.name===choice.name);if(!feature&&choice.subclassName){feature=sub.find(f=>f.className===c.characterClass&&f.subclassName===choice.subclassName&&Number(f.level)===Number(choice.level)&&f.name===choice.name);}if(feature){c.manualClassTraits=Array.isArray(c.manualClassTraits)?c.manualClassTraits:[];if(!c.manualClassTraits.some(f=>f.name===feature.name&&Number(f.level)===Number(feature.level)&&(f.subclassName||'')===(feature.subclassName||'')))c.manualClassTraits.push({...feature,origin:(feature.subclassName||'Clase')+' · Nivel '+feature.level});}}
  if(type==='spell'){const name=document.querySelector('#sheet-spell-search')?.value?.trim();if(!name)return;const catalog=await loadCatalog('spells');const item=catalog.find(x=>x.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'));if(!item){await showCreatorDialog('Elige un conjuro existente en el catálogo.',{title:'Conjuro no encontrado'});return;}c.manualSpells=Array.isArray(c.manualSpells)?c.manualSpells:[];const current=[...(c.classCantrips||[]),...(c.classSpells||[]),...(c.wizardSpellbook||[]),...(c.manualSpells||[])];if(!current.some(x=>String(x).toLocaleLowerCase('es')===item.name.toLocaleLowerCase('es')))c.manualSpells.push(item.name);}
  if(type==='item'){const name=document.querySelector('#sheet-item-search')?.value?.trim();if(!name)return;const catalog=await loadCatalog('items');const item=catalog.find(x=>x.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'));if(!item){await showCreatorDialog('Elige un objeto existente en el catálogo.',{title:'Objeto no encontrado'});return;}c.manualInventory=Array.isArray(c.manualInventory)?c.manualInventory:[];const existing=c.manualInventory.find(x=>x.name===item.name);if(existing)existing.quantity=Number(existing.quantity||1)+1;else c.manualInventory.push({name:item.name,quantity:1});}
  await CharacterStorageHTML.save(c);await renderCharacterSheet();await publishHtmlCharacters();return;}
 if(event.target.closest('#delete-character-sheet')){const c=(await readCharacters()).find(x=>x.id===activeCharacterId);if(!c)return;if(!await showCreatorDialog('¿Eliminar a '+(c.name||'este personaje')+'?',{kind:'confirm',title:'Eliminar personaje'}))return;await flushSheetAutosave();await CharacterStorageHTML.remove(activeCharacterId);activeCharacterId=null;await renderLibrary();await publishHtmlCharacters();showView('library');}
});
document.querySelector('#back-to-library')?.addEventListener('click',()=>showView('library'));

async function publishHtmlCharacters(){
 try{
  const [rows,classes,items]=await Promise.all([readCharacters(),loadCatalog('classes'),loadCatalog('items')]);
  const itemByName=new Map(items.map(item=>[String(item.name).toLocaleLowerCase('es'),item]));
  const skillsAbility={'Acrobacias':'Destreza','Atletismo':'Fuerza','Conocimiento arcano':'Inteligencia','Engaño':'Carisma','Historia':'Inteligencia','Interpretación':'Carisma','Intimidación':'Carisma','Investigación':'Inteligencia','Juego de manos':'Destreza','Medicina':'Sabiduría','Naturaleza':'Inteligencia','Percepción':'Sabiduría','Perspicacia':'Sabiduría','Persuasión':'Carisma','Religión':'Inteligencia','Sigilo':'Destreza','Supervivencia':'Sabiduría','Trato con animales':'Sabiduría'};
  const mod=value=>Math.floor((Number(value??10)-10)/2);
  const signed=value=>(Number(value)>=0?'+':'')+Number(value);
  const simplified=rows.map(c=>{
   const level=Math.max(1,Number(c.level)||1),prof=2+Math.floor((level-1)/4);
   const trained=new Set([...(c.backgroundSkills||[]),...(c.classSkills||[]),c.speciesSkill,...(c.skills||[])].filter(Boolean));
   const expert=new Set(c.classExpertise||[]);
   const abilityScores=Object.fromEntries(['Fuerza','Destreza','Constitución','Inteligencia','Sabiduría','Carisma'].map(name=>[name,Number(c.abilities?.[name]??10)]));
    const abilities=Object.fromEntries(Object.entries(abilityScores).map(([name,score])=>[name,signed(mod(score))]));
   const skills=[...trained].map(name=>({name,value:signed(mod(c.abilities?.[skillsAbility[name]||'Sabiduría'])+prof+(expert.has(name)?prof:0))}));
   const classFeatures=classes.filter(x=>x.className===c.characterClass&&Number(x.level)<=level).map(x=>({name:x.name,section:x.subclassName||'Clase',value:x.description||''}));
   const originFeats=[...(c.backgroundFeat?[c.backgroundFeat]:[]),...(c.backgroundFeatChoices||[]),...(c.speciesFeatChoices||[])].filter(Boolean);
   const features=[...classFeatures,...(c.manualClassTraits||[]).map(x=>({name:x.name,section:x.origin||'Clase',value:x.description||''}))];
   const sheet=c.sheet||{};
   const armorClass=characterArmorProfile(c,buildCharacterInventoryRows(c),itemByName).armorClass;
   const classSpellAbility=({Bardo:'Carisma',Clérigo:'Sabiduría',Druida:'Sabiduría',Paladín:'Carisma',Explorador:'Sabiduría',Hechicero:'Carisma',Brujo:'Carisma',Mago:'Inteligencia'})[c.characterClass]||'';
   const spellcastingAbilities=[...new Set([classSpellAbility,c.backgroundMagic?.ability,c.speciesMagic?.ability].filter(Boolean))];
   const primarySpellAbility=classSpellAbility||c.backgroundMagic?.ability||c.speciesMagic?.ability||'';
   const hasSpells=(c.spellChoices||[]).length>0;
   const spellSaveDc=hasSpells&&primarySpellAbility?8+prof+mod(c.abilities?.[primarySpellAbility]??10):undefined;
   const spellAttackBonus=hasSpells&&primarySpellAbility?signed(prof+mod(c.abilities?.[primarySpellAbility]??10)):undefined;
   const equipment=[...(c.startingEquipment||[]),...(c.manualInventory||[])].map(x=>typeof x==='string'?x:(x.name||x.item||'')).filter(Boolean);
   const attacks=String(sheet.attacks||'').split(/\n|;/).map(x=>x.trim()).filter(Boolean);
   const maxHp=Number(sheet.maxHitPoints||sheet.hitPoints||0);
   return {id:c.id,name:c.name,className:c.characterClass||'Aventurero',level,portrait:c.portrait||'',species:c.species||'',background:c.background||'',abilities,abilityModifiers:abilities,abilityScores,abilityValueType:'modifier',skills,skillExpertise:c.skillExpertise||[],savingThrowProficiencies:c.savingThrowProficiencies||[],languages:c.languages||[],speciesTraits:c.speciesTraits||'',speciesSenses:c.speciesSenses||'',senses:c.senses||'',features,feats:[...new Set(originFeats)],backgroundFeat:c.backgroundFeat||'',backgroundFeatChoices:c.backgroundFeatChoices||[],speciesFeatChoices:c.speciesFeatChoices||[],speciesExtraFeat:c.speciesExtraFeat||'',attacks,equipment,toolProficiencies:c.toolProficiencies||[],armorProficiencies:c.armorProficiencies||'',weaponProficiencies:c.weaponProficiencies||'',weaponMasteries:c.weaponMasteries||[],hitDice:sheet.hitDice||'',inspiration:Boolean(sheet.inspiration),spellChoices:c.spellChoices||[],classCantrips:c.classCantrips||[],classSpells:c.classSpells||[],wizardSpellbook:c.wizardSpellbook||[],backgroundMagic:c.backgroundMagic||null,speciesMagic:c.speciesMagic||null,spellcastingAbility:spellcastingAbilities.join(' / '),spellSaveDc,spellDC:spellSaveDc,spellAttackBonus,gold:c.startingCurrencyGold,proficiencyBonus:signed(Number(sheet.proficiencyBonus)||prof),hp:Number(sheet.hitPoints||0),maxHp, tempHp:Number(sheet.temporaryHitPoints||0),ac:armorClass,initiative:Number(sheet.initiative??mod(c.abilities?.Destreza)),speed:(Number(sheet.speed)||30)+' pies'};
  });
  window.parent.postMessage({type:'dm-station:characters',characters:simplified},window.location.origin);
 }catch(error){console.error('No se pudieron enviar personajes a DM Station:',error);}
}
window.addEventListener('message',async event=>{
 if(event.origin!==window.location.origin||event.source!==window.parent)return;
 const data=event.data||{};
 if(data.type==='dm-station:request-characters')await publishHtmlCharacters();
 if(data.type==='dm-station:scene-context'){
  const nextContext={campaignId:data.campaignId||null,sceneId:data.sceneId||null};
  const changed=nextContext.campaignId!==htmlCreatorSceneContext.campaignId;
  if(changed){
   if(draftLoadedForCampaignId===htmlCreatorSceneContext.campaignId)persistBuilderDraftNow();
   htmlCreatorSceneContext=nextContext;
   restoreBuilderDraft(htmlCreatorSceneContext.campaignId);
   if(document.querySelector('#builder')?.classList.contains('active'))renderBuilder();
   if(activeCharacterId){
    const visible=await readCharacters();
    if(!visible.some(character=>String(character.id)===String(activeCharacterId))){activeCharacterId=null;showView('library');}
   }
  }else htmlCreatorSceneContext=nextContext;
  await renderLibrary();
  await publishHtmlCharacters();
 }
 if(data.type==='dm-station:open-character'&&data.id){
  const rows=await readCharacters();
  if(rows.some(x=>String(x.id)===String(data.id))){await flushSheetAutosave();activeCharacterId=data.id;showView('sheet');}
 }
});

async function initializeGuestInvite(){
 if(!guestInvite)return;
 document.querySelector(".tabs")?.setAttribute("hidden","");
 document.querySelector("#library")?.setAttribute("hidden","");
 const lead=document.querySelector(".intro .lead");
 if(lead)lead.textContent="Crea tu personaje para la campaña del Dungeon Master y envíalo para su aprobación.";
 const api=String(window.DMSTATION_TRANSFER_API||"").replace(/\/$/,"");
 if(!api){message.textContent="El servicio de recepción todavía no está configurado.";message.classList.add("error");showView("builder");return;}
 try{
  const response=await fetch(api+"/api/invites/"+encodeURIComponent(guestInvite.invite));
  const invite=await response.json();
  if(!response.ok)throw new Error(invite.error||"Este enlace no está disponible.");
  const eyebrow=document.querySelector(".intro .eyebrow");if(eyebrow)eyebrow.textContent="CAMPAÑA · "+invite.campaignName;
  builder=freshBuilder();builderStep=0;classSlideIndex=0;classChosen=false;speciesSlideIndex=0;speciesSetup=false;speciesChosen=false;backgroundSlideIndex=0;backgroundSetup=false;backgroundChosen=false;rolled={};
  showView("builder");renderBuilder();
 }catch(error){showView("builder");message.textContent=error.message;message.classList.add("error");form.querySelectorAll("input,select,textarea,button").forEach(control=>control.disabled=true);}
}
if(guestInvite)initializeGuestInvite();else renderLibrary();
applyStandard();
