(function(){
const $=s=>document.querySelector(s);
const starter={
 activeScene:0, scenes:[
 {name:'Escena inicial',type:'Exploración',icon:'◇',layers:[
  {name:'Tokens y criaturas',visible:true,kind:'Tokens',items:[]},
  {name:'Notas y marcadores',visible:true,kind:'Notas',items:[]},
  {name:'Maps',visible:true,kind:'Maps',items:[]}
 ]},
 {name:'La cripta antigua',type:'Combate',icon:'▦',kicker:'BAJO LA VIEJA TORRE',subtitle:'La piedra húmeda conserva marcas de otro tiempo.',layers:[
  {name:'Criaturas',visible:true,kind:'Tokens',items:[{type:'token',name:'Espectro',x:65,y:45,foe:true}]},
  {name:'Plano de la cripta',visible:true,kind:'Mapa',items:[]}
 ]},
 {name:'La posada del ciervo',type:'Narrativa',icon:'⌂',kicker:'REFUGIO EN EL CAMINO',subtitle:'El fuego reúne a viajeros que no se conocen.',layers:[{name:'Personajes presentes',visible:true,kind:'Tokens',items:[]},{name:'Imagen de ambiente',visible:true,kind:'Fondo',items:[]}]},
 {name:'Mapa conceptual',type:'Planificación',icon:'◇',kicker:'TRAMAS Y CONEXIONES',subtitle:'Relaciones, pistas y acontecimientos de la campaña.',layers:[{name:'Pistas',visible:true,kind:'Notas',items:[{type:'note',name:'El sello partido',text:'El mismo símbolo aparece en la torre y en los documentos del capitán.',x:25,y:42},{type:'note',name:'Capitán Orvek',text:'Conoce el origen del sello, pero oculta su relación con la cripta.',x:61,y:34},{type:'note',name:'La vieja torre',text:'Bajo sus cimientos existe una entrada sellada.',x:48,y:69}]}]}
 ]};
let state=starter;
let campaigns=[];let activeCampaignId=null;
function ensureFolders(data){
 if(!data.folders?.length){
  const id='folder-general';
  data.folders=[{id,name:'General',sceneIds:(data.scenes||[]).map((s,i)=>{s.folderId=id;return s.id||(s.id='scene-'+i+'-'+Date.now())}),musicUrl:''}];
 }else{
  data.folders.forEach(f=>{f.sceneIds=f.sceneIds||[];f.musicUrl=f.musicUrl||''});
  (data.scenes||[]).forEach((s,i)=>{if(!s.id)s.id='scene-'+i+'-'+Date.now();if(!s.folderId||!data.folders.some(f=>f.id===s.folderId)){s.folderId=data.folders[0].id;data.folders[0].sceneIds.push(s.id)}});
 }
 if(!data.activeFolderId)data.activeFolderId=data.folders[0]?.id||null;
}
const CAMPAIGNS_KEY='dmstation-campaigns-v1',CAMPAIGNS_BACKUP_KEY='dmstation-campaigns-backup-v1',CAMPAIGNS_REVISION_KEY='dmstation-campaigns-revision-v1';
let campaignRecoveryNotice='',campaignRecoveryBlocked=false;
function validCampaignCollection(value){
 return Array.isArray(value)&&value.every(item=>item&&typeof item==='object'&&!Array.isArray(item)&&typeof item.id==='string'&&item.id.length>0&&typeof item.name==='string'&&item.workspace&&typeof item.workspace==='object'&&!Array.isArray(item.workspace)&&Array.isArray(item.workspace.scenes));
}
function preserveCorruptValue(raw,label){
 try{localStorage.setItem('dmstation-campaigns-corrupt-'+label+'-'+Date.now(),raw);return true}
 catch(error){console.error('DM Station: no se pudo conservar la lista de campañas dañada.',error);return false}
}
function backupCampaignCollection(list,savedAt=Date.now()){localStorage.setItem(CAMPAIGNS_BACKUP_KEY,JSON.stringify({version:1,savedAt,campaigns:list}))}
function saveCampaignCollection(list){
 if(campaignRecoveryBlocked)throw new Error('La recuperación de campañas está bloqueada para proteger los datos originales.');
 const serialized=JSON.stringify(list);
 try{backupCampaignCollection(list)}catch(error){console.warn('DM Station: no se pudo actualizar la copia de seguridad de campañas; se conserva la anterior.',error)}
 localStorage.setItem(CAMPAIGNS_KEY,serialized);
 try{localStorage.removeItem('dmstation-workspace-v4')}catch(error){console.warn('DM Station: no se pudo retirar la copia heredada del workspace.',error)}
}
function parseBackupRecord(raw){
 const record=JSON.parse(raw||'null');
 if(record?.version!==1||!Number.isFinite(Number(record.savedAt))||!validCampaignCollection(record.campaigns))throw new Error('La copia de seguridad de campañas no es válida.');
 return record;
}
function parseBackupCollection(raw){return parseBackupRecord(raw).campaigns;}
function backupWorkspaceListForAssetCleanup(){
 try{
  const raw=localStorage.getItem(CAMPAIGNS_BACKUP_KEY);
  if(raw===null)return [];
  return parseBackupRecord(raw).campaigns.map(entry=>entry.workspace);
 }catch(error){
  console.warn('DM Station: no se pudo validar la copia de campañas; se omite la limpieza de archivos para proteger la recuperación.',error);
  return null;
 }
}
async function pruneUnusedWorkspaceAssets(workspaces){
 const backupWorkspaces=backupWorkspaceListForAssetCleanup();
 if(!backupWorkspaces)return false;
 const clipboard=callWorkspaceModule('scene','getClipboard')||[];
 try{
  await callWorkspaceModule('assets','pruneUnused',[...workspaces,...backupWorkspaces,{scenes:[{files:[],layers:[{items:clipboard}]}]}]);
  return true;
 }catch(error){
  console.warn('DM Station: no se pudieron limpiar archivos sin referencias.',error);
  return false;
 }
}
function recoverLegacyCampaign(){
 try{
  const legacy=JSON.parse(localStorage.getItem('dmstation-workspace-v4')||'null');
  if(legacy&&Array.isArray(legacy.scenes)&&legacy.scenes.length){
   campaigns=[{id:'legacy-'+Date.now(),name:'Confines de Valdoria',workspace:legacy,updatedAt:Date.now()}];
   return true;
  }
 }catch(error){console.warn('DM Station: la copia heredada tampoco se pudo leer.',error)}
 return false;
}
let primaryRaw=null,primaryReadFailed=false;
try{primaryRaw=localStorage.getItem(CAMPAIGNS_KEY)}catch(error){primaryReadFailed=true;campaignRecoveryBlocked=true;campaignRecoveryNotice='No se pudo leer el almacenamiento local. No se permitirán cambios para proteger los datos existentes.';console.error('DM Station: no se pudo leer la lista de campañas.',error)}
if(primaryReadFailed){campaigns=[];}
else if(primaryRaw!==null){
 try{
  const parsed=JSON.parse(primaryRaw);
  if(!validCampaignCollection(parsed))throw new Error('La colección no tiene la estructura esperada.');
  campaigns=parsed;
  const revision=Number(localStorage.getItem(CAMPAIGNS_REVISION_KEY)||0);
  try{
   const backupRaw=localStorage.getItem(CAMPAIGNS_BACKUP_KEY);
   const backup=backupRaw?parseBackupRecord(backupRaw):null;
   if(backup&&backup.savedAt>revision){
    if(JSON.stringify(backup.campaigns)!==JSON.stringify(campaigns)){
     const preserved=preserveCorruptValue(primaryRaw,'superseded-primary');
     if(!preserved){campaignRecoveryBlocked=true;campaignRecoveryNotice='La copia de seguridad contiene una escritura más reciente, pero no se pudo conservar la lista principal. Se bloquearon las escrituras.';}
     else{
      campaigns=backup.campaigns;
      localStorage.setItem(CAMPAIGNS_KEY,JSON.stringify(campaigns));
      localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(backup.savedAt));
      campaignRecoveryNotice='Se recuperó una escritura más reciente desde la copia completa; la lista principal anterior quedó conservada.';
     }
    }else localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(backup.savedAt));
   }else{
    const savedAt=revision||Date.now();
    backupCampaignCollection(campaigns,savedAt);
    localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(savedAt));
   }
   localStorage.removeItem('dmstation-workspace-v4');
  }catch(error){console.warn('DM Station: no se pudo verificar/refrescar la copia de seguridad; se conserva la anterior.',error)}
 }catch(error){
  const preserved=preserveCorruptValue(primaryRaw,'primary');
  try{
   const backup=parseBackupRecord(localStorage.getItem(CAMPAIGNS_BACKUP_KEY));
   campaigns=backup.campaigns;
   campaignRecoveryNotice='La lista principal de campañas estaba dañada. Se restauró la copia de seguridad completa; el contenido original quedó conservado para recuperación.';
   if(preserved){try{localStorage.setItem(CAMPAIGNS_KEY,JSON.stringify(campaigns));localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(backup.savedAt))}catch(writeError){campaignRecoveryBlocked=true;console.error('No se pudo restaurar la lista principal.',writeError)}}
   else campaignRecoveryBlocked=true;
  }catch(backupError){
   if(recoverLegacyCampaign()&&preserved){
    campaignRecoveryNotice='La lista principal y su copia completa no pudieron recuperarse. Se restauró solo la última campaña desde la copia heredada; el contenido dañado se conservó.';
    try{saveCampaignCollection(campaigns)}catch(writeError){campaignRecoveryBlocked=true}
   }else{
    campaigns=[];campaignRecoveryBlocked=true;
    campaignRecoveryNotice='No se pudo validar la lista de campañas ni encontrar una copia íntegra. El contenido original se conservó y las escrituras están bloqueadas para evitar sobrescribirlo.';
   }
  }
 }
}else{
 try{
  const backup=parseBackupRecord(localStorage.getItem(CAMPAIGNS_BACKUP_KEY));
  campaigns=backup.campaigns;
  campaignRecoveryNotice='No se encontró la lista principal. Se recuperó la colección completa desde la copia de seguridad local.';
  try{localStorage.setItem(CAMPAIGNS_KEY,JSON.stringify(campaigns));localStorage.setItem(CAMPAIGNS_REVISION_KEY,String(backup.savedAt))}catch(error){campaignRecoveryBlocked=true}
 }catch(error){
  const backupRaw=localStorage.getItem(CAMPAIGNS_BACKUP_KEY);
  if(!recoverLegacyCampaign()){campaigns=[];const preserved=backupRaw!==null?preserveCorruptValue(backupRaw,'backup'):true;campaignRecoveryBlocked=!preserved;if(backupRaw!==null)campaignRecoveryNotice='La copia de seguridad de campañas también está dañada. Se conservó el contenido original y se bloquean las escrituras si no fue posible archivarlo.';}
  else campaignRecoveryNotice='Se recuperó la última campaña desde el formato heredado. La copia completa no estaba disponible.';
 }
}
let selectedLayer=0,selectedItem=null,selectedObjects=new Set(),zoom=100,grid=true,campaignOpenRequest=0;
let lastCharacterCardPointer=null;
let persistQueue=Promise.resolve();const deletingCampaignIds=new Set();
const workspaceModules=new Map();
function registerWorkspaceModule(name,handlers){workspaceModules.set(name,Object.freeze({...handlers}));}
function callWorkspaceModule(name,method,...args){const handler=workspaceModules.get(name)?.[method];if(typeof handler!=='function'){console.warn('DM Station: servicio no disponible',name+'.'+method);return undefined;}return handler(...args);}
let undoHistory=[],redoHistory=[],lastHistorySnapshot=null,suppressHistoryCapture=false;
function makeHistorySnapshot(data=state){
 const copy=JSON.parse(JSON.stringify(data||{}));
 (copy.scenes||[]).forEach(scene=>{delete scene.viewport;});
 delete copy.activeScene;delete copy.activeFolderId;
 return JSON.stringify(copy);
}
function refreshHistoryButtons(){
 const undo=$('#undoAction'),redo=$('#redoAction');
 if(undo)undo.disabled=!undoHistory.length;
 if(redo)redo.disabled=!redoHistory.length;
}
function resetHistory(){undoHistory=[];redoHistory=[];lastHistorySnapshot=makeHistorySnapshot();refreshHistoryButtons();}
function captureHistory(){
 const current=makeHistorySnapshot();
 if(lastHistorySnapshot===null){lastHistorySnapshot=current;return;}
 if(current===lastHistorySnapshot||suppressHistoryCapture)return;
 undoHistory.push(lastHistorySnapshot);if(undoHistory.length>10)undoHistory.shift();
 redoHistory=[];lastHistorySnapshot=current;refreshHistoryButtons();
}
function restoreHistorySnapshot(snapshot){
 const activeSceneId=state.scenes?.[state.activeScene]?.id;
 const cameraByScene=new Map((state.scenes||[]).map(sc=>[sc.id,sc.viewport?{...sc.viewport}:null]));
 state=JSON.parse(snapshot);
 (state.scenes||[]).forEach(sc=>{const camera=cameraByScene.get(sc.id);if(camera)sc.viewport=camera;});
 if(!state.scenes?.length)state.activeScene=0;
 else{const activeIndex=state.scenes.findIndex(sc=>sc.id===activeSceneId);state.activeScene=activeIndex>=0?activeIndex:Math.max(0,Math.min(Number(state.activeScene)||0,state.scenes.length-1));}
 state.activeFolderId=state.scenes?.[state.activeScene]?.folderId||state.folders?.[0]?.id||null;
 selectedLayer=0;selectedItem=null;selectedObjects.clear();
 lastHistorySnapshot=makeHistorySnapshot();suppressHistoryCapture=true;
 render();persist();suppressHistoryCapture=false;refreshHistoryButtons();
}
function undoWorkspace(){if(!undoHistory.length)return;const current=makeHistorySnapshot();redoHistory.push(current);if(redoHistory.length>10)redoHistory.shift();restoreHistorySnapshot(undoHistory.pop());}
function redoWorkspace(){if(!redoHistory.length)return;const current=makeHistorySnapshot();undoHistory.push(current);if(undoHistory.length>10)undoHistory.shift();restoreHistorySnapshot(redoHistory.pop());}

function persist(){
 const targetState=state,targetCampaignId=activeCampaignId;
 captureHistory();
 if(campaignRecoveryBlocked)return Promise.resolve(false);
 if(!targetCampaignId)return persistQueue;
 persistQueue=persistQueue.then(async()=>{
  const savedWorkspace=await callWorkspaceModule('assets','prepareWorkspace',targetState);
  if(deletingCampaignIds.has(targetCampaignId)||!campaigns.some(item=>item.id===targetCampaignId))return;
  if(targetCampaignId){
   const item=campaigns.find(x=>x.id===targetCampaignId);
   if(item){item.workspace=savedWorkspace;item.updatedAt=Date.now();saveCampaignCollection(campaigns)}
  }
  await pruneUnusedWorkspaceAssets([...campaigns.map(entry=>entry.workspace),savedWorkspace]);
  const status=$('.status');if(status)status.innerHTML='<i></i> Guardado local';
  return true;
 }).catch(error=>{
  const status=$('.status');if(status)status.textContent='Error al guardar archivos';
  console.error('DM Station: no se pudo completar el guardado seguro de archivos.',error);
  DMWorkspaceCore.notify('No se pudo guardar un archivo. Los datos antiguos se han conservado.');
  return false;
 });
 return persistQueue;
}
function syncCharacterSceneContext(){const frame=$('#characterAppOverlay iframe');if(!frame?.contentWindow||!scene()?.id||!activeCampaignId)return;frame.contentWindow.postMessage({type:'dm-station:scene-context',sceneId:scene().id,campaignId:activeCampaignId},window.location.origin)}
async function deleteCharactersForCampaign(campaignId){
 if(!campaignId)return 0;
 const storageUrl=new URL('./characters-html/js/storage.js',document.baseURI).href;
 const {CharacterStorageHTML}=await import(storageUrl);
 return CharacterStorageHTML.removeByCampaign(campaignId);
}

function renderCampaigns(){const box=$('#campaignList');box.innerHTML=campaigns.length?campaigns.slice().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)).map((x,i)=>{const themes=[['#66627d','#252a3b','✦','FANTASÍA'],['#6b5a50','#29232a','♜','AVENTURA'],['#4d6670','#202a35','◇','MISTERIO'],['#655477','#282337','⚔','CAMPAÑA']];const t=themes[i%themes.length];const desc=x.description||'Una aventura por descubrir. Continúa donde quedó la última sesión.';return '<article class="campaign-card campaign-card-wrap"><button class="campaign-card-open" data-campaign="'+esc(x.id)+'"><div class="campaign-cover" style="background:linear-gradient(135deg,'+t[0]+','+t[1]+')"><span class="cover-tag">'+t[3]+'</span><span class="cover-symbol">'+t[2]+'</span></div><div class="campaign-card-body"><b>'+esc(x.name)+'</b><span class="campaign-description">'+esc(desc)+'</span><div class="campaign-meta"><span>'+(x.workspace?.scenes?.length||0)+' escenas</span><strong>Última sesión · '+new Date(x.updatedAt||Date.now()).toLocaleDateString('es-CL')+'</strong></div></div></button><button class="campaign-delete" data-delete-campaign="'+esc(x.id)+'" title="Eliminar campaña" aria-label="Eliminar campaña">Eliminar</button></article>'}).join(''):'<div class="campaign-empty">Todavía no hay campañas guardadas.<br>Crea una campaña para comenzar a preparar tu partida.</div>';if(campaignRecoveryNotice){const warning=document.createElement('div');warning.className='campaign-recovery-warning';warning.setAttribute('role','alert');warning.style.cssText='grid-column:1/-1;padding:12px 14px;border:1px solid #9b7547;border-radius:7px;background:#30271e;color:#f1d7ae;font-size:12px;line-height:1.5';warning.textContent=campaignRecoveryNotice;box.prepend(warning)}box.querySelectorAll('[data-campaign]').forEach(b=>b.onclick=()=>openCampaign(b.dataset.campaign));box.querySelectorAll('[data-delete-campaign]').forEach(b=>b.onclick=async e=>{
 e.stopPropagation();
 const id=b.dataset.deleteCampaign,item=campaigns.find(x=>x.id===id);
 if(!item)return;
 if(!confirm('¿Eliminar la campaña «'+item.name+'», sus escenas y todos los personajes vinculados? Esta acción no se puede deshacer.'))return;
 b.disabled=true;
 deletingCampaignIds.add(id);
 try{
  await persistQueue;
  await deleteCharactersForCampaign(id,item);
  const nextCampaigns=campaigns.filter(x=>x.id!==id);
  saveCampaignCollection(nextCampaigns);
  campaigns=nextCampaigns;
  try{await callWorkspaceModule('panels','deleteMusicFolders',item.workspace?.folders||[])}catch(error){console.warn('DM Station: la campaña se eliminó, pero no se pudieron limpiar todos sus registros musicales.',error);DMWorkspaceCore.notify('Campaña eliminada, pero no se pudo limpiar toda la música local. Revisa la biblioteca.');}
  if(activeCampaignId===id){
   activeCampaignId=null;
   state=JSON.parse(JSON.stringify(starter));
   resetHistory();
   localStorage.removeItem('dmstation-workspace-v4');
  }
  await pruneUnusedWorkspaceAssets([...campaigns.map(entry=>entry.workspace),state]);
  renderCampaigns();
 }catch(error){
  b.disabled=false;
  alert('No se pudo eliminar la campaña y sus personajes. No se eliminó la campaña. '+(error?.message||''));
 }finally{
  deletingCampaignIds.delete(id);
 }
});}
async function openCampaign(id){
 const request=++campaignOpenRequest,item=campaigns.find(x=>x.id===id);if(!item)return;
 const nextState=item.workspace||JSON.parse(JSON.stringify(starter));
 try{await callWorkspaceModule('assets','hydrateWorkspace',nextState)}
 catch(error){if(request===campaignOpenRequest)alert('No se pudieron recuperar los mapas o archivos de esta campaña. No se han eliminado los datos antiguos. '+(error?.message||''));return}
 if(request!==campaignOpenRequest)return;
 activeCampaignId=id;state=nextState;
 ensureFolders(state);resetHistory();$('#campaignScreen').classList.add('hidden');$('.app').classList.remove('hidden');
 $('#campaignName').textContent='⌂  '+item.name+' ▾';render();persist();DMWorkspaceCore.call('panels','activateFolderMusic');
}
function showCreateCampaignDialog(){
 if(campaignRecoveryBlocked){DMWorkspaceCore.notify('No se puede crear una campaña hasta recuperar los datos originales.');return;}
 const overlay=document.createElement('div');
 overlay.id='createCampaignDialog';
 overlay.style.cssText='position:fixed;inset:0;z-index:200;background:#080810bb;display:grid;place-items:center;padding:20px;color:#eeeaf7';
 overlay.innerHTML='<form role="dialog" aria-modal="true" aria-labelledby="createCampaignTitle" style="width:min(420px,100%);background:#252633;border:1px solid #514765;border-radius:10px;padding:22px;box-shadow:0 18px 60px #0009"><h2 id="createCampaignTitle" style="font:500 22px Georgia,serif;margin:0 0 8px">Nueva campaña</h2><p style="font-size:12px;color:#aaa8ba;margin:0 0 18px">Escribe el nombre de tu nueva aventura.</p><label for="newCampaignName" style="display:block;font-size:11px;color:#c5c1d2;margin-bottom:6px">Nombre</label><input id="newCampaignName" maxlength="80" required autofocus placeholder="Nombre de la campaña" style="box-sizing:border-box;width:100%;padding:11px;border:1px solid #514765;border-radius:6px;background:#1d1e29;color:#fff;font:inherit;outline:none"><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px"><button type="button" id="cancelCreateCampaign" style="padding:9px 13px;border:1px solid #514765;border-radius:6px;background:#30313f;color:#e6e3ef;cursor:pointer">Cancelar</button><button type="submit" style="padding:9px 13px;border:1px solid #8664bd;border-radius:6px;background:#7251a8;color:white;font-weight:650;cursor:pointer">Crear campaña</button></div></form>';
 const previousFocus=document.activeElement;
 document.body.append(overlay);
 const form=overlay.querySelector('form'),input=overlay.querySelector('#newCampaignName');
 const close=()=>{overlay.remove();previousFocus?.focus?.()};
 overlay.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();close();return;}if(event.key==='Tab'){const focusable=[...form.querySelectorAll('button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled&&!el.hidden);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
 input.focus();
 overlay.querySelector('#cancelCreateCampaign').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 form.onsubmit=e=>{
  e.preventDefault();
  if(campaignRecoveryBlocked){DMWorkspaceCore.notify('No se puede crear una campaña hasta recuperar los datos originales.');return;}
  const name=input.value.trim();
  if(!name){input.focus();return}
  const workspace=JSON.parse(JSON.stringify(starter));
  workspace.scenes=workspace.scenes.slice(0,1);
  const item={id:'campaign-'+Date.now(),name,workspace,updatedAt:Date.now()};
  campaigns.push(item);
  try{saveCampaignCollection(campaigns)}catch(error){campaigns.pop();DMWorkspaceCore.notify('No se pudo guardar la nueva campaña. '+(error?.message||''));return;}
  close();
  openCampaign(item.id);
 };
 input.focus();
}
$('#createCampaign').onclick=showCreateCampaignDialog;

function scene(){return state.scenes?.[state.activeScene]||null}
function eyeIcon(open){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(open?'':'<path d="M3 3l18 18"/>')+'</svg>'}
function ensureToolLayers(target=scene()){
 if(!target)return null;
 if(!Array.isArray(target.layers))target.layers=[];
 const specs=[['Tokens','Tokens y criaturas'],['Fichas','Fichas y estadísticas'],['Conjuros','Cartas de conjuros'],['Reglas','Reglas'],['Notas','Notas y marcadores'],['Maps','Mapas y fondos']];
 target.layers=target.layers.filter(layer=>layer&&typeof layer==='object');
 target.layers.forEach(layer=>{
  if(layer.kind==='Mapa'||layer.kind==='Fondo')layer.kind='Maps';
  if(!Array.isArray(layer.items))layer.items=[];
  if(typeof layer.visible!=='boolean')layer.visible=true;
 });
 for(const [kind,name] of specs){
  if(!target.layers.some(layer=>layer?.kind===kind))target.layers.push({name,visible:true,kind,items:[]});
 }
 return target.layers;
}
function ensureSceneLayer(kind){
 const target=scene();
 if(!target)throw new Error('No hay una escena activa para colocar el elemento.');
 ensureToolLayers(target);
 const layer=target.layers.find(item=>item?.kind===kind);
 if(!layer)throw new Error('No se pudo preparar la capa '+kind+'.');
 layer.visible=true;
 if(!Array.isArray(layer.items))layer.items=[];
 return layer;
}
function addSceneItem(kind,item){
 const target=scene();
 if(!target){DMWorkspaceCore.notify('Crea una escena primero para colocar elementos.');return false;}
 const layer=ensureSceneLayer(kind);
 if(!item||typeof item!=='object')throw new Error('El elemento que se intenta colocar no es válido.');
 layer.items.push(item);
 selectedLayer=target.layers.indexOf(layer);
 selectedItem={layer:selectedLayer,item:layer.items.length-1};
 selectedObjects.clear();
 // Save before rendering so a render exception cannot discard the new item.
 persist();
 try{render()}catch(error){
  console.error('DM Station: no se pudo representar el elemento recién creado.',error);
  DMWorkspaceCore.notify('El elemento se guardó, pero hubo un error al mostrarlo. Revisa la consola para más detalles.');
 }
 return item;
}

function renderFolderTree(){
 const q=($('#elementSearch')?.value||'').toLowerCase();
 $('#folderTree').innerHTML=state.folders.map(f=>{
  const scenes=state.scenes.map((x,i)=>{
   if(x.folderId!==f.id)return '';
   const active=i===state.activeScene;
   const layers=active?x.layers.map((l,li)=>{
    const items=(l.items||[]).map((it,ii)=>({it,ii})).filter(o=>!q||(o.it.name||'').toLowerCase().includes(q)||(l.name||'').toLowerCase().includes(q));
    if(q&&!items.length&&!l.name.toLowerCase().includes(q))return '';
     return '<div class="tree-layer"><div class="tree-node"><button class="tree-toggle" data-layer-toggle="'+li+'">'+(l._treeOpen===false?'＋':'−')+'</button><button class="tree-layer-name '+(li===selectedLayer?'selected':'')+'" data-tree-layer="'+li+'">▰ '+esc(l.name)+'</button><button class="tree-eye" data-tree-eye="'+li+'" title="'+(l.visible?'Ocultar capa':'Mostrar capa')+'">'+eyeIcon(l.visible)+'</button></div><div class="tree-objects '+(l._treeOpen===false?'hidden':'')+'">'+items.map(o=>'<div class="tree-object-row"><button class="tree-object-eye" data-item-eye="'+li+':'+o.ii+'" title="'+(o.it.visible===false?'Mostrar elemento':'Ocultar elemento')+'">'+eyeIcon(o.it.visible!==false)+'</button><button class="tree-object '+(selectedItem&&selectedItem.layer===li&&selectedItem.item===o.ii?'selected':'')+'" data-tree-item="'+li+':'+o.ii+'">'+(o.it.type==='token'?'♙':o.it.type==='map'?'▦':o.it.type==='image'?'▧':o.it.type==='rule-card'?'▣':'▤')+' '+esc(o.it.name||'Elemento')+'</button><button class="tree-delete" data-tree-delete-item="'+li+':'+o.ii+'" title="Eliminar elemento" aria-label="Eliminar elemento">×</button></div>').join('')+'</div></div>';
   }).join(''):'';
    return '<div class="tree-scene-wrap"><div class="tree-scene-row"><button class="tree-toggle tree-scene-toggle" data-scene-toggle="'+i+'" title="Plegar o desplegar elementos">'+(x._treeOpen===false?'＋':'−')+'</button><button class="tree-scene '+(active?'selected':'')+'" data-scene-index="'+i+'">▧ '+esc(x.name)+'</button><button class="tree-eye" data-scene-eye="'+i+'" title="'+(x.visible===false?'Mostrar escena':'Ocultar escena')+'">'+eyeIcon(x.visible!==false)+'</button><button class="tree-scene-play" data-scene-rename="'+esc(x.id)+'" title="Renombrar escena" aria-label="Renombrar escena">✎</button><button class="tree-scene-music" data-scene-music="'+esc(x.id)+'" title="Asignar música">♫</button><button class="tree-scene-play" data-scene-play="'+esc(x.id)+'" title="Reproducir o pausar">▶</button><button class="tree-delete" data-tree-delete-scene="'+i+'" title="Eliminar escena" aria-label="Eliminar escena">×</button></div><div class="tree-scene-branch '+(x._treeOpen===false?'hidden':'')+'">'+layers+'</div></div>';
  }).join('');
  return '<section class="folder-block"><div class="folder-row"><button class="folder-toggle" data-folder="'+esc(f.id)+'">▾</button><button class="folder-name" data-folder-open="'+esc(f.id)+'">▰ '+esc(f.name)+'</button><button class="folder-menu" data-folder-music="'+esc(f.id)+'" title="Música de carpeta">♫</button><button class="tree-delete" data-tree-delete-folder="'+esc(f.id)+'" title="Eliminar carpeta" aria-label="Eliminar carpeta">×</button></div><div class="folder-scenes">'+scenes+'</div><div class="folder-music-note">'+((f.musicTracks||[]).length?'♫ '+f.musicTracks.length+' canciones':f.musicUrl?'♫ Música asociada':'Sin música asociada')+'</div></section>';
 }).join('');
 document.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{const list=b.closest('.folder-block').querySelector('.folder-scenes');list.classList.toggle('hidden');b.textContent=list.classList.contains('hidden')?'▸':'▾'});
 document.querySelectorAll('[data-folder-open]').forEach(b=>b.onclick=()=>{state.activeFolderId=b.dataset.folderOpen;const first=state.scenes.findIndex(x=>x.folderId===state.activeFolderId);if(first>=0)state.activeScene=first;selectedItem=null;render();persist();DMWorkspaceCore.call('panels','activateFolderMusic')});
 document.querySelectorAll('[data-folder-music]').forEach(b=>b.onclick=()=>{const f=state.folders.find(x=>x.id===b.dataset.folderMusic);const url=prompt('URL del archivo de música (MP3, OGG o WAV). Deja vacío para quitarla.',f.musicUrl||'');if(url===null)return;f.musicUrl=url.trim();if(f.id===state.activeFolderId)activeAudioFolder=null;render();persist();if(f.id===state.activeFolderId)DMWorkspaceCore.call('panels','activateFolderMusic')});
 document.querySelectorAll('[data-scene-rename]').forEach(b=>b.onclick=e=>{e.stopPropagation();const target=state.scenes.find(x=>x.id===b.dataset.sceneRename);if(!target)return;const name=prompt('Nuevo nombre de la escena',target.name||'');if(name===null)return;const trimmed=name.trim();if(!trimmed){DMWorkspaceCore.notify('El nombre de la escena no puede estar vacío.');return;}target.name=trimmed;render();persist()});
 document.querySelectorAll('[data-scene-music]').forEach(b=>b.onclick=e=>{e.stopPropagation();DMWorkspaceCore.call('panels','selectSceneMusic',b.dataset.sceneMusic)});document.querySelectorAll('[data-scene-play]').forEach(b=>b.onclick=e=>{e.stopPropagation();DMWorkspaceCore.call('panels','playSceneMusic',b.dataset.scenePlay,true)});
 document.querySelectorAll('[data-scene-index]').forEach(b=>b.onclick=()=>{state.activeScene=+b.dataset.sceneIndex;state.activeFolderId=scene().folderId;selectedLayer=0;selectedItem=null;render();persist();DMWorkspaceCore.call('panels','activateFolderMusic')});
  document.querySelectorAll('[data-scene-toggle]').forEach(b=>b.onclick=e=>{e.stopPropagation();const sc=state.scenes[+b.dataset.sceneToggle];if(sc){sc._treeOpen=sc._treeOpen===false?true:false;renderFolderTree();persist()}});
  document.querySelectorAll('[data-scene-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();const sc=state.scenes[+b.dataset.sceneEye];if(sc){sc.visible=sc.visible===false;render();persist()}});
  document.querySelectorAll('[data-item-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [li,ii]=b.dataset.itemEye.split(':').map(Number),it=scene()?.layers[li]?.items[ii];if(it){it.visible=it.visible===false;render();persist()}});
  document.querySelectorAll('[data-layer-toggle]').forEach(b=>b.onclick=()=>{const l=scene()?.layers[+b.dataset.layerToggle];if(!l)return;l._treeOpen=l._treeOpen===false?true:false;renderFolderTree();persist()});
 document.querySelectorAll('[data-tree-layer]').forEach(b=>b.onclick=()=>{selectedLayer=+b.dataset.treeLayer;selectedItem=null;render();persist()});
 document.querySelectorAll('[data-tree-item]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.treeItem.split(':').map(Number);selectedLayer=li;selectedItem={layer:li,item:ii};scene().layers[li].visible=true;render();const el=document.querySelector('[data-object="'+li+':'+ii+'"]');if(el){el.classList.add('object-selected');el.scrollIntoView({block:'center',behavior:'smooth'})}persist()});
 document.querySelectorAll('[data-tree-delete-item]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();DMWorkspaceCore.call('scene','deletePanelTarget',{type:'item',ref:b.dataset.treeDeleteItem})});
 document.querySelectorAll('[data-tree-delete-scene]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();DMWorkspaceCore.call('scene','deletePanelTarget',{type:'scene',index:Number(b.dataset.treeDeleteScene)})});
 document.querySelectorAll('[data-tree-delete-folder]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();DMWorkspaceCore.call('scene','deletePanelTarget',{type:'folder',id:b.dataset.treeDeleteFolder})});

  document.querySelectorAll('[data-tree-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();const li=+b.dataset.treeEye,sc=scene();if(sc?.layers[li]){sc.layers[li].visible=!sc.layers[li].visible;render();persist()}});
}

function folder(){return state.folders.find(f=>f.id===state.activeFolderId)||state.folders.find(f=>f.id===scene()?.folderId)||state.folders[0]}
function miniCardValue(value,fallback='—'){if(value===null||value===undefined||String(value).trim()==='')return esc(fallback);return esc(String(value).trim())}
function miniSigned(value){const n=Number(value);return Number.isFinite(n)?(n>=0?'+':'')+n:'—'}
function miniList(value){return Array.isArray(value)?value.filter(Boolean):value?[value]:[]}
function miniAbilityModifier(raw,explicitModifier=false){
 if(raw===undefined||raw===null||raw==='')return null;
 const n=Number(String(raw).replace('+',''));
 if(!Number.isFinite(n))return null;
 const signedValue=typeof raw==='string'&&/^[+-]\d+$/.test(raw);
 return explicitModifier||signedValue?n:(n>=3&&n<=20?Math.floor((n-10)/2):n);
}
function normalizeSkillName(value){const normalized=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();return normalized==='conocimiento arcano'?'arcanos':normalized;}
function renderCharacterMiniCard(it,ref,pos){
 const sheet=it.sheet&&typeof it.sheet==='object'?it.sheet:{};
 const pick=(...values)=>values.find(v=>v!==undefined&&v!==null&&String(v).trim()!=='');
 const abilities=pick(it.abilities,sheet.abilities,{})||{},names=[['FUE','Fuerza'],['DES','Destreza'],['CON','Constitución'],['INT','Inteligencia'],['SAB','Sabiduría'],['CAR','Carisma']];
 const abilityColorKey={'Fuerza':'strength','Destreza':'dexterity','Constitución':'constitution','Inteligencia':'intelligence','Sabiduría':'wisdom','Carisma':'charisma'};
 const abilityModifier=name=>{const key=({'Fuerza':'strength','Destreza':'dexterity','Constitución':'constitution','Inteligencia':'intelligence','Sabiduría':'wisdom','Carisma':'charisma'})[name],explicit=it.abilityModifiers?.[name]??it.abilityModifiers?.[key],raw=explicit??abilities[name]??abilities[key];return miniAbilityModifier(raw,explicit!==undefined||it.abilityValueType==='modifier')};
 const abilityRows=names.map(([short,name])=>'<span data-ability-color="'+abilityColorKey[name]+'"><b>'+short+'</b><strong>'+miniCardValue(abilities[name]??abilities[({'Fuerza':'strength','Destreza':'dexterity','Constitución':'constitution','Inteligencia':'intelligence','Sabiduría':'wisdom','Carisma':'charisma'})[name]],'—')+'</strong></span>').join('');
 const skillDefinitions=[['Acrobacias','Destreza'],['Arcanos','Inteligencia'],['Atletismo','Fuerza'],['Engaño','Carisma'],['Historia','Inteligencia'],['Interpretación','Carisma'],['Intimidación','Carisma'],['Investigación','Inteligencia'],['Juego de Manos','Destreza'],['Medicina','Sabiduría'],['Naturaleza','Inteligencia'],['Percepción','Sabiduría'],['Perspicacia','Sabiduría'],['Persuasión','Carisma'],['Religión','Inteligencia'],['Sigilo','Destreza'],['Supervivencia','Sabiduría'],['Trato con Animales','Sabiduría']];
 const skillEntries=miniList(it.skills),normalizeSkill=normalizeSkillName;
 const proficiency=Number(String(pick(it.proficiencyBonus,sheet.proficiencyBonus,'0')).replace('+',''))||0;
 const skillValue=(name,ability)=>{const entry=skillEntries.find(x=>normalizeSkill(typeof x==='string'?x:x?.name)===normalizeSkill(name));const trained=!!entry,expertise=!!(entry&&typeof entry==='object'&&(entry.expertise||entry.expert||entry.proficiency==='expertise'||entry.rank==='expertise'))||miniList(it.skillExpertise).some(x=>normalizeSkill(x)===normalizeSkill(name));const explicit=entry&&typeof entry==='object'&&entry.value!==undefined&&entry.value!==null&&String(entry.value).trim()!==''?String(entry.value):null;const base=abilityModifier(ability);return {trained,expertise,total:explicit??(base===null?'—':miniSigned(base+(trained?proficiency*(expertise?2:1):0)))}};
 const skills=skillDefinitions.map(([name,ability])=>{const v=skillValue(name,ability);return '<div class="cyber-skill-row'+(v.trained?' is-proficient':'')+'"><b>'+esc(name)+' <small>'+esc(ability.slice(0,3).toUpperCase())+'</small></b><strong>'+esc(v.total)+'</strong><em>'+(v.expertise?'●●':v.trained?'●':'—')+'</em></div>';}).join('');
 const savingNames=[['FUE','Fuerza'],['DES','Destreza'],['CON','Constitución'],['INT','Inteligencia'],['SAB','Sabiduría'],['CAR','Carisma']];
 const saveProficiencies=miniList(it.savingThrowProficiencies);
 const saves=savingNames.map(([short,name])=>{const trained=saveProficiencies.some(x=>normalizeSkill(x)===normalizeSkill(name));const base=abilityModifier(name);const total=base===null?'—':miniSigned(base+(trained?proficiency:0));return '<span class="cyber-save '+(trained?'is-proficient':'')+'"><b>'+short+'</b><strong>'+total+'</strong><i>'+(trained?'●':'○')+'</i></span>';}).join('');
 const passive=(name,ability)=>{const v=skillValue(name,ability);if(v.total==='—')return '—';const n=Number(String(v.total).replace('+',''));return Number.isFinite(n)?String(10+n):'—'};
 const passiveRows=[['Percepción',passive('Percepción','Sabiduría')],['Investigación',passive('Investigación','Inteligencia')],['Perspicacia',passive('Perspicacia','Sabiduría')]].map(([n,v])=>'<span><b>'+n+'</b> '+v+'</span>').join('');
 const rawAttacks=pick(it.attacks,sheet.attacks,[]);
 const attackList=Array.isArray(rawAttacks)?rawAttacks:typeof rawAttacks==='string'&&rawAttacks.trim()?[{name:rawAttacks.trim()}]:[];
 const attacks=attackList.filter(x=>x&&(typeof x==='string'?x.trim():x.name||x.attackName)).map(x=>{const a=typeof x==='string'?{name:x}:x;const detail=[pick(a.attackBonus,a.bonus,a.toHit),pick(a.damage,a.damageDice),pick(a.damageType,a.type),pick(a.range,a.reach),miniList(a.properties).join(', ')].filter(v=>v!==undefined&&v!==null&&String(v).trim()).join(' · ');return '<div class="cyber-sheet-row"><b>'+esc(a.name||a.attackName)+'</b><span>'+miniCardValue(detail,'—')+'</span></div>';}).join('')||'<small class="cyber-sheet-empty">Sin ataques registrados</small>';
 const featureSource=pick(it.features,sheet.features,[]);
 const featureList=Array.isArray(featureSource)?featureSource:typeof featureSource==='string'?featureSource.split(/\n\s*\n/).filter(Boolean).map(block=>{const lines=block.split('\n');return {name:lines.shift().trim(),description:lines.join(' ').trim()}}):[];
 const featureRows=featureList.map(x=>{const f=typeof x==='string'?{name:x.split('\n')[0],description:x.split('\n').slice(1).join(' ')}:x;return '<div class="cyber-sheet-trait"><b>'+esc(f.name||'Rasgo')+'</b>'+(f.description||f.value?'<p>'+miniCardValue(f.description||f.value,'')+'</p>':'')+'</div>';}).join('');
 const featNames=[it.backgroundFeat,it.speciesExtraFeat,...miniList(it.backgroundFeatChoices),...miniList(it.speciesFeatChoices),...miniList(it.feats)].filter(Boolean);
 const uniqueFeats=[...new Map(featNames.map(x=>{const name=typeof x==='string'?x:x.name||x.feat||'';return [normalizeSkill(name),{name,description:typeof x==='object'?(x.description||x.value||''):''}]})).values()].filter(x=>x.name);
 const feats=uniqueFeats.map(x=>'<div class="cyber-sheet-trait cyber-sheet-feat"><b>'+esc(x.name)+'</b><small>Dote</small>'+(x.description?'<p>'+miniCardValue(x.description,'')+'</p>':'')+'</div>').join('');
 const featuresMarkup=(featureRows?'<div class="dm-traits-group"><h5>Rasgos</h5>'+featureRows+'</div>':'')+(feats?'<div class="dm-feats-group"><h5>Dotes</h5>'+feats+'</div>':'')||'<small class="cyber-sheet-empty">Sin rasgos ni dotes registrados</small>';
 const equipment=miniList(pick(it.equipment,it.startingEquipment,sheet.equipment,[])).map(x=>{if(typeof x==='string')return x;const qty=pick(x.quantity,x.count,x.amount);return (x.name||x.item||'')+(qty&&Number(qty)>1?' ×'+qty:'')}).filter(Boolean);
 const gold=pick(it.gold,it.currencyGold,it.startingCurrencyGold,sheet.gold,sheet.currencyGold,sheet.coins?.gp);
 const equipmentMarkup='<div class="cyber-sheet-equipment">'+(equipment.length?esc(equipment.slice(0,8).join(' · ')):'Sin equipo registrado')+(equipment.length>8?' · +'+(equipment.length-8)+' objetos':'')+'</div><div class="cyber-sheet-gold"><b>Oro</b><strong>'+miniCardValue(gold,'No registrado')+' po</strong></div>';
 const languages=[...new Set(['Común',...miniList(it.languages),...(it.rogueLanguage?[it.rogueLanguage]:[])])];
 const senses=pick(it.senses,it.sensesText,sheet.senses,it.speciesSenses);
 const traitsText=String(pick(it.speciesTraits,''));
 const darkvision=traitsText.match(/(?:visión en la oscuridad|visión oscura)[^.;]*/i)?.[0];
 const sensesMarkup=[senses,darkvision].filter(Boolean).join(' · ')||'No registrados';
 const hitDice=pick(it.hitDice,sheet.hitDice);
 const inspiration=pick(it.inspiration,sheet.inspiration);
 const identity=[it.species,it.className||it.characterClass,'Nivel '+Number(it.level||1)].filter(Boolean).join(' · ');
 const portraitSource=String(it.portrait||'').trim().replace(/^\.\.\//,'./');
 const portrait=portraitSource?'<img src="'+esc(portraitSource)+'" alt="Retrato de '+esc(it.name||'personaje')+'" loading="lazy">':'<div class="cyber-sheet-portrait-placeholder">♙</div>';
 const hp=Math.max(0,Number(pick(it.hp,sheet.hitPoints,0))||0),maxHp=Math.max(0,Number(pick(it.maxHp,sheet.maxHitPoints,0))||0),tempHp=Math.max(0,Number(pick(it.tempHp,sheet.temporaryHitPoints,0))||0);
 const ac=pick(it.ac,sheet.armorClass),initiative=pick(it.initiative,sheet.initiative),speed=pick(it.speed,sheet.speed);
 const spellNames=[...new Set([...miniList(it.spellChoices),...miniList(it.classCantrips),...miniList(it.classSpells),...miniList(it.wizardSpellbook)].filter(Boolean))];
 const spellSummary=spellNames.length?spellNames.slice(0,5).join(' · ')+(spellNames.length>5?' · +'+(spellNames.length-5):''):'Sin conjuros registrados';
 const spellAbility=pick(it.spellcastingAbility,it.backgroundMagic?.ability,it.speciesMagic?.ability);
 const spellDc=pick(it.spellSaveDc,it.spellDC),spellAttack=pick(it.spellAttackBonus);
 const spellMarkup=spellNames.length?'<div class="cyber-sheet-spells"><b>Conjuros</b><span>'+esc(spellSummary)+'</span><small>'+[spellAbility?'Aptitud '+spellAbility:'',spellDc?'CD '+spellDc:'',spellAttack?'Ataque '+spellAttack:''].filter(Boolean).join(' · ')+'</small></div>':'';

 const scale=Math.max(.1,Math.min(10,Number(it.scale)||1));
 const itemStyle=pos+'transform:scale('+scale+');transform-origin:top left;';
 const compactDetails=[it.species||'Especie pendiente',it.characterClass||it.className||'Clase pendiente','Nivel '+Number(it.level||1)].join(' · ');
 const compactPortrait=portraitSource?'<img class="library-portrait" src="'+esc(portraitSource)+'" alt="Retrato de '+esc(it.name||'personaje')+'" loading="lazy">':'';
 const compactMarkup='<article class="scene-character-card scene-character-library-card character-card" data-object="'+ref+'" data-expanded="false" tabindex="0" role="button" aria-label="'+esc(it.name||'Personaje')+'. Doble clic para ampliar la ficha." style="'+itemStyle+'"><h3>'+esc(it.name||'Personaje')+'</h3>'+compactPortrait+'<p>'+esc(compactDetails)+'</p><p>'+esc(it.concept||'Sin concepto registrado.')+'</p></article>';
 const expandedMarkup = '<article class="character-mini-card character-summary-card cyber-character-sheet scene-character-card scene-character-expanded" data-object="'+ref+'" data-expanded="true" tabindex="0" role="button" aria-label="'+esc(it.name||'Personaje')+'. Doble clic para reducir la ficha." style="'+itemStyle+'"><header class="cyber-sheet-header">'+portrait+'<div class="cyber-sheet-identity"><b>'+esc(it.name||'Personaje')+'</b><em>'+esc(identity||it.background||'Aventurero')+'</em><small>'+esc(it.background?'Trasfondo: '+it.background:'')+'</small></div><span class="cyber-sheet-level">COMP. '+miniCardValue(proficiency||'—')+'</span></header><div class="cyber-sheet-columns"><div class="cyber-sheet-left"><section class="cyber-sheet-section"><h4>Características</h4><div class="cyber-sheet-stats">'+abilityRows+'</div></section><section class="cyber-sheet-section"><h4>Combate</h4><div class="cyber-sheet-armor"><span data-stat-color="ac"><b>CA</b><strong>'+miniCardValue(ac)+'</strong></span><span data-stat-color="hp"><b>PG</b><strong>'+hp+' / '+maxHp+(tempHp?' + '+tempHp+' temp.':'')+'</strong></span><span><b>Iniciativa</b><strong>'+miniCardValue(initiative)+'</strong></span><span><b>Velocidad</b><strong>'+miniCardValue(speed)+'</strong></span><span><b>Dados de golpe</b><strong>'+miniCardValue(hitDice)+'</strong></span><span><b>Inspiración</b><strong>'+(inspiration===true?'Sí':inspiration===false?'No':'—')+'</strong></span></div></section><section class="cyber-sheet-section"><h4>Salvaciones</h4><div class="cyber-sheet-saves">'+saves+'</div></section><section class="cyber-sheet-section"><h4>Ataques</h4>'+attacks+'</section></div><section class="cyber-sheet-section cyber-sheet-skills"><h4>Habilidades</h4>'+skills+'<h4>Pasivas</h4><div class="cyber-sheet-passives">'+passiveRows+'</div><h4>Sentidos e idiomas</h4><div class="cyber-sheet-meta"><span><b>Sentidos</b> '+esc(sensesMarkup)+'</span><span><b>Idiomas</b> '+esc(languages.join(', '))+'</span></div><h4>Rasgos y dotes</h4>'+featuresMarkup+'<h4>Equipo</h4>'+equipmentMarkup+spellMarkup+'</section></div></article>';
 return it.expanded===true?expandedMarkup:compactMarkup;
}
function render(){
 ensureFolders(state);
 syncCharacterSceneContext();
 const s=scene();
 renderFolderTree();
  if(!s){
   const count=$('#sceneCount');if(count)count.textContent='0 escenas';
   const name=$('#sceneName'),crumb=$('#crumbScene'),icon=$('#sceneIcon'),type=$('#sceneType');if(name)name.textContent='Sin escenas';if(crumb)crumb.textContent='Sin escenas';if(icon)icon.textContent='';if(type)type.textContent='';
   const bg=$('#stageBackground');if(bg){bg.style.backgroundImage='none';bg.style.visibility='hidden';bg.style.left='0px';bg.style.top='0px'}
   const elements=$('#sceneElements');if(elements)elements.innerHTML='<div class="workspace-empty-scene"><b>Esta campaña no tiene escenas</b><span>Usa «＋ Escena» para crear una nueva.</span></div>';
   const list=$('#layerList');if(list)list.innerHTML='';const layerCount=$('#layerCount');if(layerCount)layerCount.textContent='0 capas';
   const world=$('#stageWorld');if(world)world.style.transform='';const zoomLabel=$('#zoomLabel');if(zoomLabel)zoomLabel.textContent='100%';
   return;
  }
 ensureToolLayers(s);
 s?.layers?.forEach(l=>{if(String(l.name||'').trim().toLowerCase()==='fondo'){l.name='Maps';l.kind='Maps'}});
 if(!state.activeFolderId||!state.folders.some(f=>f.id===state.activeFolderId))state.activeFolderId=s?.folderId||state.folders[0]?.id;
 $('#sceneCount').textContent=state.scenes.length+' escenas';
 renderFolderTree();
 document.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{const block=b.closest('.folder-block');const list=block.querySelector('.folder-scenes');list.classList.toggle('hidden');b.textContent=list.classList.contains('hidden')?'▸':'▾'});
 document.querySelectorAll('[data-folder-open]').forEach(b=>b.onclick=()=>{state.activeFolderId=b.dataset.folderOpen;const first=state.scenes.findIndex(x=>x.folderId===state.activeFolderId);if(first>=0)state.activeScene=first;render();persist();DMWorkspaceCore.call('panels','activateFolderMusic')});
 document.querySelectorAll('[data-folder-music]').forEach(b=>b.onclick=()=>{const f=state.folders.find(x=>x.id===b.dataset.folderMusic);const url=prompt('URL del archivo de música (MP3, OGG o WAV). Deja vacío para quitarla.',f.musicUrl||'');if(url===null)return;f.musicUrl=url.trim();if(f.id===state.activeFolderId)activeAudioFolder=null;render();persist();if(f.id===state.activeFolderId)DMWorkspaceCore.call('panels','activateFolderMusic')});
 document.querySelectorAll('[data-scene-index]').forEach(b=>b.onclick=()=>{state.activeScene=+b.dataset.sceneIndex;state.activeFolderId=scene().folderId;selectedLayer=0;render();persist();DMWorkspaceCore.call('panels','activateFolderMusic')});
 if(!s)return;const sceneName=$('#sceneName'),crumbScene=$('#crumbScene'),sceneIcon=$('#sceneIcon'),sceneType=$('#sceneType'),stage=$('#stage'),bg=$('#stageBackground');if(sceneName)sceneName.textContent=s.name||'Escena';if(crumbScene)crumbScene.textContent=s.name||'Escena';if(sceneIcon)sceneIcon.textContent=s.icon||'';if(sceneType)sceneType.textContent='· '+(s.type||'Narrativa');if(stage)stage.dataset.scene=s.name||'Escena';if(bg){bg.style.visibility=s.visible===false?'hidden':'visible';bg.style.left=(Number(s.backgroundX)||0)+'px';bg.style.top=(Number(s.backgroundY)||0)+'px';bg.style.scale=String(s.backgroundScale||1);bg.style.zIndex='0';bg.classList.remove('background-selected');}

 if($('#layerCount'))$('#layerCount').textContent=s.layers.length+' capas';
 if($('#layerList'))$('#layerList').innerHTML=[...s.layers].reverse().map((l,rev)=>{let i=s.layers.length-1-rev;return '<div class="layer '+(i===selectedLayer?'selected':'')+'" data-layer="'+i+'"><button class="eye" data-eye="'+i+'" title="Mostrar u ocultar">'+eyeIcon(l.visible)+'</button><span class="layer-thumb"></span><span class="layer-name">'+esc(l.name)+'<small>'+esc(l.kind)+'</small></span><span class="layer-menu">⋮</span></div>'}).join('');
 document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-eye]'))return;selectedLayer=+b.dataset.layer;render()});
 document.querySelectorAll('[data-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();s.layers[+b.dataset.eye].visible=!s.layers[+b.dataset.eye].visible;render();persist()});
 if(!s.worldVersion){
   s.layers.forEach(l=>(l.items||[]).forEach(it=>{
    const oldX=Number(it.x??50),oldY=Number(it.y??50);
    // Convert only legacy percentage coordinates; preserve world-pixel positions.
    if(!(oldX>=0&&oldX<=100&&oldY>=0&&oldY<=100))return;
    it.x=Math.round((2000+(oldX-50)*12)/50)*50;
    it.y=Math.round((1500+(oldY-50)*12)/50)*50;
    if(it.type==='image')it.width=Math.max(100,Math.round(4000*(Number(it.width||25)/100)/50)*50);
   }));
   s.worldVersion=1;
  }
 s.viewport=s.viewport||{x:2000,y:1500,zoom:1};
 let html='';
 // Los mapas se insertan primero para que queden siempre detrás de todos los elementos.
 s.layers.forEach((l,li)=>{if(s.visible!==false&&l.visible)(l.items||[]).forEach((it,ii)=>{if(it.visible!==false&&it.type==='map'&&(it.assetUrl||it.sourceDataUrl||it.dataUrl))html+='<div class="canvas-image canvas-map" data-object="'+li+':'+ii+'" style="left:'+Number(it.x||2000)+'px;top:'+Number(it.y||1500)+'px;width:'+(Number(it.width)||1000)+'px;z-index:20;"><img alt="'+esc(it.name)+'" src="'+(it.assetUrl||it.sourceDataUrl||it.dataUrl)+'"></div>';})});
 s.layers.forEach(l=>{if(s.visible===false||!l.visible)return;l.items.forEach((it)=>{if(it.visible===false)return;const x=Number(it.x)||2000,y=Number(it.y)||1500,pos='left:'+x+'px;top:'+y+'px;z-index:20;';if(it.type==='note')html+='<article class="canvas-note'+(it.journalPageId?' journal-scene-note':'')+'" data-journal-page="'+esc(it.journalPageId||'')+'" data-note-color="'+esc(it.color||'yellow')+'" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><b>'+esc(it.name||'Nota')+'</b><small>'+esc(it.text||'')+'</small></article>';else if(it.type==='token')html+='<div class="token '+(it.foe?'foe ':'')+(it.used?'token-used ':'')+(it.locked?'object-locked':'')+'" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><b class="token-mark">'+esc(String(it.name||'??').trim().slice(0,2).toUpperCase())+'</b><div class="token-bubble token-hp-bubble"><input type="number" min="0" step="1" data-token-stat="hp" aria-label="Puntos de golpe actuales" value="'+Math.max(0,Number(it.hp)||0)+'"><span>/</span><input type="number" min="0" step="1" data-token-stat="maxHp" aria-label="Puntos de golpe máximos" value="'+Math.max(0,Number(it.maxHp)||0)+'"></div><span class="token-stat-label token-label-hp">PG</span><div class="token-bubble token-temp-bubble"><input type="number" min="0" step="1" data-token-stat="tempHp" aria-label="Puntos de golpe temporales" value="'+Math.max(0,Number(it.tempHp)||0)+'"></div><span class="token-stat-label token-label-temp">Temp.</span><div class="token-bubble token-ac-bubble"><input type="number" min="0" step="1" data-token-stat="ac" aria-label="Clase de armadura" value="'+Math.max(0,Number(it.ac)||0)+'"></div><span class="token-stat-label token-label-ac">CA</span><input class="token-name-input" type="text" maxlength="60" data-token-name aria-label="Nombre del token" value="'+esc(it.name||'Token')+'"></div>';else if(it.type==='spell-card')html+='<article class="scene-spell-card" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><span>'+(Number(it.level)===0?'TRUCO':'NIVEL '+Number(it.level))+' · '+esc(it.school||'')+'</span></header><div class="spell-card-tags">'+((it.special||[]).some(x=>String(x).includes('R'))?'<i>Ritual</i>':'')+((it.special||[]).some(x=>String(x).includes('C'))?'<i>Concentración</i>':'')+'</div><div class="spell-card-meta"><span><b>Lanzamiento</b>'+esc(it.castingTime||'—')+'</span><span><b>Alcance</b>'+esc(it.range||'—')+'</span><span><b>Componentes</b>'+esc(it.components||'—')+'</span><span><b>Duración</b>'+esc(it.duration||'—')+'</span></div><p>'+esc(it.description||'')+'</p><footer>'+esc((it.classes||[]).join(' · '))+'</footer></article>';else if(it.type==='rule-card')html+='<article class="scene-rule-card" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><small>'+esc(it.category||'Regla')+'</small></header><div>'+esc(it.description||'').replace(/\r/g,'').split(/\n\s*\n+/).map(p=>'<p>'+p.replace(/\n/g,'<br>')+'</p>').join('')+'</div><footer>'+esc(it.source||'')+'</footer></article>';else if(it.type==='statblock')html+='<article class="scene-statblock" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><small>'+esc(it.cr||'Creature')+'</small></header>'+(DMWorkspaceCore.call('tools','formatMonsterStatBlock',it.statBlock||'',it.name)||'')+'</article>';else if(it.type==='character-card')html+=renderCharacterMiniCard(it,s.layers.indexOf(l)+':'+l.items.indexOf(it),pos);})});
 // Las imágenes normales también quedan por encima de los mapas.
 s.layers.forEach((l,li)=>{if(s.visible!==false&&l.visible)(l.items||[]).forEach((it,ii)=>{if(it.visible!==false&&it.type==='image'&&(it.assetUrl||it.sourceDataUrl||it.dataUrl))html+='<div class="canvas-image" data-object="'+li+':'+ii+'" style="left:'+Number(it.x||2000)+'px;top:'+Number(it.y||1500)+'px;width:'+(Number(it.width)||1000)+'px;z-index:20;"><img alt="'+esc(it.name)+'" src="'+(it.assetUrl||it.sourceDataUrl||it.dataUrl)+'"></div>';})});
 $('#sceneElements').innerHTML=html;
 document.querySelectorAll('#sceneElements [data-object]').forEach(el=>{const [li,ii]=el.dataset.object.split(':').map(Number);if(scene().layers[li]?.items[ii]?.locked){el.classList.add('object-locked');const badge=document.createElement('span');badge.className='scene-lock-badge';badge.setAttribute('aria-label','Elemento bloqueado');badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';el.appendChild(badge);}});
 renderSceneGridOverlays();
 applySceneCamera();
 document.querySelectorAll('[data-object]').forEach(el=>{const ref=el.dataset.object;el.classList.toggle('object-selected',selectedObjects.has(ref)||(!selectedObjects.size&&!!selectedItem&&ref===selectedItem.layer+':'+selectedItem.item));});document.querySelectorAll('[data-edit-note]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [li,ii]=b.dataset.editNote.split(':').map(Number);DMWorkspaceCore.call('panels','openModule','Notas');DMWorkspaceCore.call('panels','editSceneNote',li,ii)});
 document.querySelectorAll('.canvas-map').forEach(el=>el.ondblclick=e=>{e.preventDefault();e.stopPropagation();const [li,ii]=el.dataset.object.split(':').map(Number);DMWorkspaceCore.call('scene','openMapEditor',{itemRef:{layer:li,item:ii}})});
 document.querySelectorAll('.scene-character-card[data-object]').forEach(el=>{
  const toggle=()=>{const [li,ii]=el.dataset.object.split(':').map(Number),item=scene().layers[li]?.items[ii];if(!item||item.type!=='character-card')return;item.expanded=item.expanded!==true;lastCharacterCardPointer=null;render();persist();};
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();toggle();}};
 });
 document.querySelectorAll('.canvas-note,.token,.character-mini-card,.scene-character-card,.canvas-image,.scene-statblock,.scene-spell-card,.scene-rule-card').forEach(el=>{
el.querySelectorAll('img').forEach(img=>img.draggable=false);el.ondragstart=e=>e.preventDefault();
el.onpointerdown=e=>{if(e.button!==0||e.target.closest('button,input,textarea,select,[contenteditable="true"]'))return;const ref=el.dataset.object;if(!ref)return;const [itemLayer,itemIndex]=ref.split(':').map(Number),currentItem=scene().layers[itemLayer]?.items[itemIndex];if(el.classList.contains('scene-character-card')&&workspaceTool==='select'&&currentItem?.type==='character-card'){const now=performance.now(),previous=lastCharacterCardPointer;if(previous&&previous.ref===ref&&now-previous.time<450&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<9){e.preventDefault();e.stopPropagation();lastCharacterCardPointer=null;currentItem.expanded=currentItem.expanded!==true;render();persist();return;}lastCharacterCardPointer={ref,time:now,x:e.clientX,y:e.clientY};}if(workspaceTool==='lock'){if(!currentItem)return;e.preventDefault();e.stopPropagation();selectedLayer=itemLayer;selectedItem={layer:itemLayer,item:itemIndex};selectedObjects.clear();selectedObjects.add(ref);currentItem.locked=!currentItem.locked;render();persist();if(!currentItem.locked){const node=document.querySelector('#sceneElements [data-object="'+ref+'"]');if(node){const feedback=document.createElement('span');feedback.className='scene-lock-badge scene-lock-feedback';feedback.setAttribute('aria-label','Elemento desbloqueado');feedback.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 9.7-1.7" /><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M12 14v3"/></svg>';node.appendChild(feedback);setTimeout(()=>feedback.remove(),950);}}DMWorkspaceCore.notify(currentItem.locked?'Elemento bloqueado.':'Elemento desbloqueado.');return;}if(currentItem?.locked)return;
if(workspaceTool==='scale'){e.preventDefault();e.stopPropagation();selectedLayer=itemLayer;selectedItem={layer:itemLayer,item:itemIndex};selectedObjects.clear();selectedObjects.add(ref);document.dispatchEvent(new CustomEvent('dm-workspace-selection-change'));startObjectScaling(el,ref,e);return;}
if(workspaceTool==='delete'){e.preventDefault();e.stopPropagation();const refs=selectedObjects.has(ref)&&selectedObjects.size>1?[...selectedObjects]:[ref];refs.forEach(key=>{const [li,ii]=key.split(':').map(Number),layer=scene().layers[li];if(layer?.items[ii]&&!layer.items[ii].locked)layer.items[ii]=null;});scene().layers.forEach(layer=>layer.items=(layer.items||[]).filter(Boolean));selectedObjects.clear();selectedItem=null;render();persist();return;}
e.preventDefault();e.stopPropagation();if(e.ctrlKey||e.metaKey){selectedObjects.has(ref)?selectedObjects.delete(ref):selectedObjects.add(ref);document.querySelectorAll('[data-object]').forEach(n=>n.classList.toggle('object-selected',selectedObjects.has(n.dataset.object)));return;}
if(!selectedObjects.has(ref)){selectedObjects.clear();selectedObjects.add(ref);const [li,ii]=ref.split(':').map(Number);selectedItem={layer:li,item:ii};}
const entries=[...selectedObjects].map(key=>{const [li,ii]=key.split(':').map(Number),node=document.querySelector('[data-object="'+key+'"]'),item=scene().layers[li]?.items[ii];return node&&item&&!item.locked?{node,item,left:parseFloat(node.style.left)||0,top:parseFloat(node.style.top)||0}:null}).filter(Boolean);
el.setPointerCapture(e.pointerId);const sx=e.clientX,sy=e.clientY,z=Math.max(.0001,Number(scene().viewport?.zoom)||1);let ended=false;
const move=ev=>{if(el.classList.contains('scene-character-card')&&Math.hypot(ev.clientX-sx,ev.clientY-sy)>8&&lastCharacterCardPointer?.ref===ref)lastCharacterCardPointer=null;const dx=(ev.clientX-sx)/z,dy=(ev.clientY-sy)/z;entries.forEach(o=>{o.node.style.left=(o.left+dx)+'px';o.node.style.top=(o.top+dy)+'px';});};
const end=()=>{if(ended)return;ended=true;el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);entries.forEach(o=>{o.item.x=Math.round((parseFloat(o.node.style.left)||0)/50)*50;o.item.y=Math.round((parseFloat(o.node.style.top)||0)/50)*50;});persist();render();};
el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);};});
}
function buildMapGridSvg(width,height,cfg={}){const w=Math.max(1,Number(width)||1000),h=Math.max(1,Number(height)||1000),size=Math.max(1,Number(cfg.size)||50),color=/^#[0-9a-f]{6}$/i.test(cfg.color||'')?cfg.color:'#ffffff',thickness=Math.max(.1,Number(cfg.thickness)||1),opacity=Math.max(0,Math.min(1,Number(cfg.opacity??55)/100)),ox=Number(cfg.offsetX)||0,oy=Number(cfg.offsetY)||0,enabled=cfg.enabled!==false;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs><pattern id="mapGrid" width="'+size+'" height="'+size+'" patternUnits="userSpaceOnUse" x="'+ox+'" y="'+oy+'"><path d="M '+size+' 0 H 0 V '+size+'" fill="none" stroke="'+color+'" stroke-width="'+thickness+'" stroke-opacity="'+opacity+'"/></pattern></defs>'+(enabled?'<rect width="100%" height="100%" fill="url(#mapGrid)"/>':'')+'</svg>'}
function renderSceneGridOverlays(){const s=scene();document.querySelectorAll('#sceneElements [data-object]').forEach(el=>{const [li,ii]=el.dataset.object.split(':').map(Number),item=s.layers[li]?.items[ii];let layer=el.querySelector(':scope > .object-grid-overlay');if(item?.type!=='map'){layer?.remove();return}if(!layer){layer=document.createElement('div');layer.className='object-grid-overlay';el.appendChild(layer)}layer.innerHTML=buildMapGridSvg(item.imageWidth||1000,item.imageHeight||1000,item.gridSettings||{});});}
function refreshSceneCanvas(){render();requestAnimationFrame(()=>render())}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function createScene(){let name=prompt('Nombre de la nueva escena');if(!name?.trim())return;if(!state.folders.length){const id='folder-'+Date.now();state.folders.push({id,name:'General',sceneIds:[],musicUrl:''});state.activeFolderId=id;}const f=folder()||state.folders[0];const id='scene-'+Date.now();const layers=JSON.parse(JSON.stringify([{"name":"Tokens y criaturas","kind":"Tokens"},{"name":"Fichas y estadísticas","kind":"Fichas"},{"name":"Cartas de conjuros","kind":"Conjuros"},{"name":"Reglas","kind":"Reglas"},{"name":"Notas y marcadores","kind":"Notas"},{"name":"Mapas y fondos","kind":"Maps"}])).map(layer=>({...layer,visible:true,items:[]}));state.scenes.push({id,folderId:f?.id,name:name.trim(),type:'Narrativa',icon:'◇',kicker:'NUEVA ESCENA',subtitle:'',layers});if(f){f.sceneIds=f.sceneIds||[];f.sceneIds.push(id)}state.activeScene=state.scenes.length-1;state.activeFolderId=f?.id;selectedLayer=0;selectedItem=null;selectedObjects.clear();render();persist()}
function createFolder(){let name=prompt('Nombre de la carpeta');if(!name?.trim())return;const id='folder-'+Date.now();state.folders.push({id,name:name.trim(),sceneIds:[],musicUrl:''});state.activeFolderId=id;render();persist()}
$('#addScene').onclick=createScene;$('#addFolder').onclick=createFolder;$('#elementSearch').oninput=renderFolderTree;
function shiftLayer(d){let a=scene().layers,b=selectedLayer+d;if(b<0||b>=a.length)return;[a[selectedLayer],a[b]]=[a[b],a[selectedLayer]];selectedLayer=b;render();persist()}

function applySceneCamera(){const st=$('#stage'),world=$('#stageWorld'),v=scene()?.viewport;if(!st||!world||!v)return;const z=Math.max(.1,Math.min(10,Number(v.zoom)||1));v.zoom=z;const tx=st.clientWidth/2-(Number(v.x)||0)*z,ty=st.clientHeight/2-(Number(v.y)||0)*z,transform='translate('+tx+'px,'+ty+'px) scale('+z+')';world.style.transformOrigin='0 0';world.style.transform=transform;const elements=$('#sceneElements');if(elements){elements.style.transformOrigin='0 0';elements.style.transform=transform;elements.querySelectorAll('[data-object]').forEach(el=>{const ref=(el.dataset.object||'').split(':').map(Number),item=scene().layers[ref[0]]?.items[ref[1]];if(!item)return;const objectScale=Math.max(.1,Math.min(10,Number(item.scale)||1));item.scale=objectScale;el.style.transformOrigin=el.classList.contains('scene-character-card')?'top left':'center center';el.style.transform=el.classList.contains('token')?'translate(-50%,-50%) scale('+objectScale+')':'scale('+objectScale+')';});}$('#zoomLabel').textContent=(z*100<1?(z*100).toFixed(3):(z*100).toFixed(z*100<10?1:0))+'%';const cx=$('#cameraCoordX'),cy=$('#cameraCoordY');if(cx)cx.textContent='X: '+Math.round(2000-(Number(v.x)||2000));if(cy)cy.textContent='Y: '+Math.round(1500-(Number(v.y)||1500));}
function saveCamera(){if(scene()){scene().viewport=scene().viewport||{x:2000,y:1500,zoom:1};persist()}}
function zoomAt(next,cx,cy){const activeScene=scene(),st=$('#stage');if(!activeScene||!st)return;const v=activeScene.viewport||(activeScene.viewport={x:2000,y:1500,zoom:1}),rect=st.getBoundingClientRect(),px=cx==null?rect.width/2:cx-rect.left,py=cy==null?rect.height/2:cy-rect.top,old=Math.max(.1,Number(v.zoom)||1),n=Math.max(.1,Math.min(10,Number(next)||1)),wx=(Number(v.x)||2000)+(px-rect.width/2)/old,wy=(Number(v.y)||1500)+(py-rect.height/2)/old;v.zoom=n;v.x=wx-(px-rect.width/2)/n;v.y=wy-(py-rect.height/2)/n;applySceneCamera();saveCamera()}
// Controles de zoom delegados: siguen funcionando aunque se reconstruyan partes de la barra.
$('#cameraReset')?.addEventListener('click',()=>{const v=scene()?.viewport;if(!v)return;v.x=2000;v.y=1500;applySceneCamera();saveCamera();});
$('#undoAction')?.addEventListener('click',undoWorkspace);
$('#redoAction')?.addEventListener('click',redoWorkspace);
document.addEventListener('keydown',e=>{
 if($('.app')?.classList.contains('hidden')||e.target?.closest('input,textarea,select,[contenteditable="true"],[role="dialog"]'))return;
 if(!(e.ctrlKey||e.metaKey))return;
 const key=e.key.toLowerCase();
 if(key==='z'){e.preventDefault();if(e.shiftKey)redoWorkspace();else undoWorkspace();}
 else if(key==='y'){e.preventDefault();redoWorkspace();}
});
const workspaceBar=$('.workspacebar');
workspaceBar?.addEventListener('click',e=>{
 const control=e.target.closest('#zoomIn,#zoomOut,#zoomLabel');
 if(!control||$('.app')?.classList.contains('hidden'))return;
 e.preventDefault();
 const current=Number(scene()?.viewport?.zoom)||1;
 if(control.id==='zoomIn')zoomAt(current*1.2);
 else if(control.id==='zoomOut')zoomAt(current/1.2);
 else{scene().viewport={x:2000,y:1500,zoom:1};applySceneCamera();saveCamera();}
});
 // Zoom con rueda sobre el tablero. Los controles y campos conservan su comportamiento.
 $('#stage').addEventListener('wheel',e=>{
  if(e.target.closest('input,textarea,select,button,[contenteditable="true"]'))return;
  if($('.app')?.classList.contains('hidden'))return;
  e.preventDefault();
  const current=Number(scene()?.viewport?.zoom)||1;
  const delta=e.deltaMode===1?e.deltaY*16:e.deltaMode===2?e.deltaY*$('#stage').clientHeight:e.deltaY;
  const factor=Math.exp(-Math.max(-600,Math.min(600,delta))*.0015);
  zoomAt(current*factor,e.clientX,e.clientY);
 },{passive:false});
 // Atajos de teclado para acercar, alejar y restablecer la vista.
 document.addEventListener('keydown',e=>{
  if($('.app')?.classList.contains('hidden')||e.target?.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='+'||e.key==='=')zoomAt((Number(scene()?.viewport?.zoom)||1)*1.2);
  else if(e.key==='-'||e.key==='_')zoomAt((Number(scene()?.viewport?.zoom)||1)/1.2);
  else if(e.key==='0'&&!e.ctrlKey&&!e.metaKey){scene().viewport={x:2000,y:1500,zoom:1};applySceneCamera();saveCamera();}
 });
const sceneMenu=document.createElement('div');sceneMenu.id='sceneContextMenu';sceneMenu.className='stage-context-menu';document.body.appendChild(sceneMenu);
let workspaceTool='select';
const getWorkspaceTool=()=>workspaceTool;
const workspaceToolbar=document.querySelector('.rail-edit-tools');
workspaceToolbar?.addEventListener('click',e=>{const b=e.target.closest('[data-workspace-tool]');if(!b)return;workspaceTool=b.dataset.workspaceTool;workspaceToolbar.querySelectorAll('.workspace-tool').forEach(x=>x.classList.toggle('active',x===b));document.dispatchEvent(new CustomEvent('dm-workspace-tool-change',{detail:{tool:workspaceTool}}));});
function activateObjectScaleMode(ref){workspaceTool='scale';workspaceToolbar.querySelectorAll('.workspace-tool').forEach(x=>x.classList.toggle('active',x.dataset.workspaceTool==='scale'));const [li,ii]=String(ref||'').split(':').map(Number);if(scene().layers[li]?.items[ii]){selectedLayer=li;selectedItem={layer:li,item:ii};render()}DMWorkspaceCore.notify('Modo de escalado activo. Arrastra el elemento para ajustar su tamaño.');}
function startObjectScaling(el,ref,event){
 const [li,ii]=ref.split(':').map(Number),item=scene().layers[li]?.items[ii];
 if(!item||item.locked||event.button!==0)return;
 const initial=Math.max(.1,Math.min(10,Number(item.scale)>0?Number(item.scale):1)),rect=el.getBoundingClientRect();
 const axisX=event.clientX,axisY=event.clientY;
 // Sensibilidad independiente del tamaño del objeto: un recorrido corto
 // debe producir un cambio visible incluso en fichas e imágenes grandes.
 const sensitivity=Math.max(70,Math.min(150,rect.height*.16));
 let virtualY=axisY,locked=false,finished=false;
 const previousCursor=document.body.style.cursor;
 const badge=document.createElement('div');
 badge.className='workspace-scale-readout';
 badge.textContent=Math.round(initial*100)+'%';
 badge.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;padding:5px 8px;border:1px solid #9276b9;border-radius:6px;background:#20232bf2;color:#fff;font:700 12px/1.2 system-ui;box-shadow:0 3px 12px #0008;white-space:nowrap;transform:translate(12px,-50%)';
 document.body.appendChild(badge);
 const draw=()=>{
  const verticalDelta=axisY-virtualY;
  // Arrastrar hacia arriba aumenta y hacia abajo reduce de forma progresiva.
  const exponent=Math.max(-700,Math.min(700,verticalDelta/sensitivity));
  const factor=Math.max(.1,Math.min(10,initial*Math.exp(exponent)));
  el.style.transformOrigin='center center';
  el.style.setProperty('transform',el.classList.contains('token')?'translate(-50%,-50%) scale('+factor+')':'scale('+factor+')');
  item.scale=factor;
  badge.textContent=Math.round(factor*100)+'%';
  badge.style.left=axisX+'px';badge.style.top=virtualY+'px';
 };
 const onLockedMove=ev=>{
  if(!locked||finished)return;
  const delta=Number.isFinite(ev.movementY)?ev.movementY:(Number.isFinite(ev.mozMovementY)?ev.mozMovementY:0);
  if(delta===0)return;
  virtualY+=delta;
  draw();
 };
 const onPointerMove=ev=>{
  if(locked||finished)return;
  virtualY=ev.clientY;draw();
 };
 const finish=()=>{
  if(finished)return;finished=true;
  document.removeEventListener('pointermove',onLockedMove,true);
  document.removeEventListener('mouseup',finish,true);
  document.removeEventListener('pointerup',finish,true);
  document.removeEventListener('pointercancel',finish,true);
  document.removeEventListener('pointerlockchange',onLockChange);
  document.removeEventListener('pointerlockerror',finish);
  el.removeEventListener('pointermove',onPointerMove);
  if(document.pointerLockElement===el)document.exitPointerLock();
  badge.remove();document.body.style.cursor=previousCursor;
  item.scale=Number(item.scale)>0?Number(item.scale):initial;persist();render();
 };
 const onLockChange=()=>{
  if(finished){if(document.pointerLockElement===el)document.exitPointerLock();return;}
  if(document.pointerLockElement===el){locked=true;document.body.style.cursor='none';}
  else if(locked)finish();
 };
 badge.style.left=axisX+'px';badge.style.top=axisY+'px';
 document.addEventListener('pointermove',onLockedMove,true);
 document.addEventListener('mouseup',finish,true);
 document.addEventListener('pointerup',finish,true);
 document.addEventListener('pointercancel',finish,true);
 document.addEventListener('pointerlockchange',onLockChange);
 document.addEventListener('pointerlockerror',finish);
 el.addEventListener('pointermove',onPointerMove);
 // El bloqueo existe únicamente mientras se mantiene pulsado el botón.
 try{
  if(!el.requestPointerLock){finish();return;}
  const request=el.requestPointerLock();
  if(request&&typeof request.catch==='function')request.catch(finish);
 }catch(err){finish();}
}




$('#sceneElements').addEventListener('input',e=>{
 const stat=e.target.closest('[data-token-stat]'),name=e.target.closest('[data-token-name]');if(!stat&&!name)return;
 const ref=e.target.closest('[data-object]')?.dataset.object;if(!ref)return;
 const [li,ii]=ref.split(':').map(Number),item=scene().layers[li]?.items[ii];if(!item||item.type!=='token'||item.locked)return;
 if(name){item.name=name.value;const mark=e.target.closest('.token')?.querySelector('.token-mark');if(mark)mark.textContent=String(item.name||'??').trim().slice(0,2).toUpperCase();return;}
 const key=stat.dataset.tokenStat;item[key]=Math.max(0,Number(stat.value)||0);
 
});
$('#sceneElements').addEventListener('change',e=>{if(e.target.matches('[data-token-stat],[data-token-name]')){if(e.target.matches('[data-token-name]'))renderFolderTree();persist()}});
$('#stage').addEventListener('contextmenu',e=>DMWorkspaceCore.call('scene','showSceneContextMenu',e));
const stageBackground=$('#stageBackground');stageBackground.addEventListener('pointerdown',e=>{if(e.button!==0||workspaceTool==='select'||getComputedStyle(stageBackground).backgroundImage==='none')return;e.stopPropagation();const sc=scene();stageBackground.classList.add('background-selected');const startX=e.clientX,startY=e.clientY,bx=sc.backgroundX||0,by=sc.backgroundY||0,z=sc.viewport?.zoom||1;stageBackground.setPointerCapture(e.pointerId);let done=false;const move=ev=>{sc.backgroundX=bx+(ev.clientX-startX)/z;sc.backgroundY=by+(ev.clientY-startY)/z;stageBackground.style.left=sc.backgroundX+'px';stageBackground.style.top=sc.backgroundY+'px'};const end=()=>{if(done)return;done=true;stageBackground.removeEventListener('pointermove',move);stageBackground.removeEventListener('pointerup',end);stageBackground.removeEventListener('pointercancel',end);persist()};stageBackground.addEventListener('pointermove',move);stageBackground.addEventListener('pointerup',end);stageBackground.addEventListener('pointercancel',end)});
$('.right')?.addEventListener('contextmenu',e=>DMWorkspaceCore.call('scene','showPanelContextMenu',e));
sceneMenu.addEventListener('click',e=>{const b=e.target.closest('[data-scene-action]');if(b&&!b.disabled)DMWorkspaceCore.call('scene','handleSceneContextAction',b.dataset.sceneAction)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sceneContextMenu'))DMWorkspaceCore.call('scene','closeSceneContextMenu')});
function deleteSelectedSceneObjects(){
 const refs=selectedObjects.size?[...selectedObjects]:(selectedItem?[selectedItem.layer+':'+selectedItem.item]:[]);
 const valid=refs.filter(ref=>{const [li,ii]=ref.split(':').map(Number),item=scene()?.layers?.[li]?.items?.[ii];return !!item&&!item.locked});
 if(!valid.length)return false;
 valid.forEach(ref=>{const [li,ii]=ref.split(':').map(Number);scene().layers[li].items[ii]=null;});
 scene().layers.forEach(layer=>layer.items=(layer.items||[]).filter(Boolean));
 selectedObjects.clear();selectedItem=null;
 render();persist();
 return true;
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Delete'||e.repeat)return;
 const target=e.target;
 if(target?.isContentEditable||target?.closest?.('input,textarea,select,[contenteditable="true"],[role="dialog"]'))return;
 if($('.app')?.classList.contains('hidden'))return;
 if(deleteSelectedSceneObjects())e.preventDefault();
});
let cameraDrag=null;
let selectionDrag=null;
$('#stage').addEventListener('pointerdown',e=>{if(e.button===1){if(e.target.closest('.stage-tools'))return;e.preventDefault();cameraDrag={x:e.clientX,y:e.clientY,cx:scene().viewport.x,cy:scene().viewport.y,id:e.pointerId};$('#stage').setPointerCapture(e.pointerId);return;}if(e.button!==0||e.target.closest('.stage-tools,.canvas-note,.token,.character-mini-card,.scene-character-card,.canvas-image,.scene-statblock,.scene-spell-card,.scene-rule-card,button'))return;if(workspaceTool==='select'){e.preventDefault();if(!e.ctrlKey&&!e.metaKey)selectedObjects.clear();selectedItem=null;const box=document.createElement('div');box.className='workspace-selection-marquee';document.body.appendChild(box);selectionDrag={id:e.pointerId,x:e.clientX,y:e.clientY,box};$('#stage').setPointerCapture(e.pointerId);return;}cameraDrag={x:e.clientX,y:e.clientY,cx:scene().viewport.x,cy:scene().viewport.y,id:e.pointerId};$('#stage').setPointerCapture(e.pointerId);},true);
$('#stage').addEventListener('pointermove',e=>{if(selectionDrag&&selectionDrag.id===e.pointerId){const x=Math.min(selectionDrag.x,e.clientX),y=Math.min(selectionDrag.y,e.clientY),w=Math.abs(e.clientX-selectionDrag.x),h=Math.abs(e.clientY-selectionDrag.y);Object.assign(selectionDrag.box.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});return;}if(!cameraDrag||cameraDrag.id!==e.pointerId)return;const z=scene().viewport.zoom||1;scene().viewport.x=cameraDrag.cx-(e.clientX-cameraDrag.x)/z;scene().viewport.y=cameraDrag.cy-(e.clientY-cameraDrag.y)/z;applySceneCamera();});
$('#stage').addEventListener('pointerup',e=>{if(selectionDrag&&selectionDrag.id===e.pointerId){const box=selectionDrag.box.getBoundingClientRect();if(box.width>3||box.height>3)document.querySelectorAll('#sceneElements [data-object]').forEach(n=>{const r=n.getBoundingClientRect();if(r.right>=box.left&&r.left<=box.right&&r.bottom>=box.top&&r.top<=box.bottom){const [li,ii]=n.dataset.object.split(':').map(Number);if(!scene().layers[li]?.items[ii]?.locked)selectedObjects.add(n.dataset.object);}});selectionDrag.box.remove();selectionDrag=null;document.querySelectorAll('#sceneElements [data-object]').forEach(n=>n.classList.toggle('object-selected',selectedObjects.has(n.dataset.object)));return;}if(!cameraDrag||cameraDrag.id!==e.pointerId)return;cameraDrag=null;saveCamera();});
$('#stage').addEventListener('pointercancel',()=>{cameraDrag=null;if(selectionDrag){selectionDrag.box.remove();selectionDrag=null;}});
window.addEventListener('resize',applySceneCamera);
document.querySelectorAll('.app-logo,.brand-logo,.character-app-logo').forEach(logo=>{logo.setAttribute('role','button');logo.setAttribute('tabindex','0');logo.style.cursor='pointer';logo.setAttribute('title','Volver a campañas');logo.setAttribute('aria-label','Volver a la pantalla de campañas');const goCampaigns=()=>{$('#characterAppOverlay')?.classList.add('hidden');$('#campaignScreen').classList.remove('hidden');$('.app').classList.add('hidden');renderCampaigns();};logo.addEventListener('click',goCampaigns);logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goCampaigns();}})});
 $('#saveBtn').onclick=async()=>{const button=$('#saveBtn');button.disabled=true;try{const saved=await persist();if(saved)DMWorkspaceCore.notify('Campaña guardada en este dispositivo.');else DMWorkspaceCore.notify('No se pudo completar el guardado de la campaña.');}finally{button.disabled=false;}};
document.querySelectorAll('[data-canvas]').forEach(b=>b.onclick=()=>{if(b.dataset.canvas==='note'){DMWorkspaceCore.call('panels','addSceneNote')}else if(b.dataset.canvas==='token'){let name=prompt('Nombre del token');if(!name)return;DMWorkspaceCore.addSceneItem('Tokens',{type:'token',name,foe:confirm('¿Es una criatura adversaria?'),x:2000,y:1500});}else{DMWorkspaceCore.notify(({select:'Herramienta de selección activa.',move:'Puedes arrastrar los elementos de la escena.',draw:'Herramienta de dibujo: próxima etapa.',measure:'Herramienta de medición: próxima etapa.'})[b.dataset.canvas]||'');return}});


// Explicit boundary for the next workspace-module extraction steps.
// Escape global: se ejecuta en fase de captura para que los campos internos de
// las herramientas no bloqueen el cierre ni la limpieza de la selección.
window.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.repeat||$('.app')?.classList.contains('hidden'))return;
 const module=document.getElementById('module');
 const characterOverlay=document.getElementById('characterAppOverlay');
 const dmScreen=document.getElementById('dmScreen');
 const musicPicker=document.getElementById('sceneMusicPicker');
 const contextMenu=document.querySelector('#sceneContextMenu:not(.hidden),#panelContextMenu:not(.hidden)');
 if(contextMenu&&contextMenu.getClientRects().length){DMWorkspaceCore.call('scene','closeSceneContextMenu');e.preventDefault();e.stopImmediatePropagation();return;}
 if(musicPicker){musicPicker.querySelector('.smp-cancel')?.click();e.preventDefault();e.stopImmediatePropagation();return;}
 if(dmScreen&&!dmScreen.classList.contains('hidden')){dmScreen.querySelector('.dm-screen-close')?.click();e.preventDefault();e.stopImmediatePropagation();return;}
 if(characterOverlay&&!characterOverlay.classList.contains('hidden')){characterOverlay.classList.add('hidden');e.preventDefault();e.stopImmediatePropagation();return;}
 if(module&&!module.classList.contains('hidden')){
  module.classList.add('hidden');
  document.querySelectorAll('[data-module]').forEach(b=>b.classList.remove('active'));
  e.preventDefault();e.stopImmediatePropagation();return;
 }
 const hasSelection=selectedObjects.size>0||selectedItem!==null||
  !!document.querySelector('#sceneElements .object-selected,.background-selected');
 if(hasSelection){
  selectedObjects.clear();selectedItem=null;
  document.querySelectorAll('#sceneElements .object-selected,#sceneElements .background-selected,.background-selected').forEach(n=>n.classList.remove('object-selected','background-selected'));
  render();
  e.preventDefault();e.stopImmediatePropagation();return;
 }
 if(workspaceTool!=='select'){
  workspaceTool='select';
  workspaceToolbar?.querySelectorAll('.workspace-tool').forEach(b=>b.classList.toggle('active',b.dataset.workspaceTool==='select'));
  document.dispatchEvent(new CustomEvent('dm-workspace-tool-change',{detail:{tool:'select'}}));
  e.preventDefault();e.stopImmediatePropagation();
 }
},true);

const DMWorkspaceCore = window.DMWorkspaceCore = Object.freeze({
 registerModule:registerWorkspaceModule, call:callWorkspaceModule, notify:message=>{const fn=workspaceModules.get('panels')?.toast;if(typeof fn==='function')return fn(message);console.warn('DM Station:',message);},
 getState:()=>state, getStarter:()=>starter, ensureFolders, getScene:scene, getFolder:folder, ensureSceneLayer, ensureToolLayers, addSceneItem,
 getSelectedLayer:()=>selectedLayer, setSelectedLayer:value=>{selectedLayer=Number(value)||0},
 getSelectedItem:()=>selectedItem, setSelectedItem:value=>{selectedItem=value}, getWorkspaceTool,
 render, persist, refreshSceneCanvas, renderFolderTree, renderCampaigns, syncCharacterSceneContext, shiftLayer, buildMapGridSvg, activateObjectScaleMode
});
})();
