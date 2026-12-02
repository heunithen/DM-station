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
try{campaigns=JSON.parse(localStorage.getItem('dmstation-campaigns-v1'))||[]}catch(e){campaigns=[]}
if(!campaigns.length){try{const legacy=JSON.parse(localStorage.getItem('dmstation-workspace-v4'));if(legacy?.scenes?.length)campaigns=[{id:'legacy-'+Date.now(),name:'Confines de Valdoria',workspace:legacy,updatedAt:Date.now()}]}catch(e){}}
let selectedLayer=0,selectedItem=null,zoom=100,grid=true;
function persist(){if(activeCampaignId){const item=campaigns.find(x=>x.id===activeCampaignId);if(item){item.workspace=state;item.updatedAt=Date.now();localStorage.setItem('dmstation-campaigns-v1',JSON.stringify(campaigns))}}localStorage.setItem('dmstation-workspace-v4',JSON.stringify(state));$('.status').innerHTML='<i></i> Guardado local'}
function syncCharacterSceneContext(){const frame=$('#characterAppOverlay iframe');if(!frame?.contentWindow||!scene()?.id||!activeCampaignId)return;frame.contentWindow.postMessage({type:'dm-station:scene-context',sceneId:scene().id,campaignId:activeCampaignId},window.location.origin)}
function deleteCharactersForCampaign(campaignId){
 return new Promise((resolve,reject)=>{
  if(!campaignId||!('indexedDB' in window))return resolve(0);
  const request=indexedDB.open('dm-station-characters-html-preview');
  request.onerror=()=>reject(request.error||new Error('No se pudo abrir la biblioteca local de personajes.'));
  request.onsuccess=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains('characters')){db.close();resolve(0);return;}
   const tx=db.transaction('characters','readwrite'),store=tx.objectStore('characters'),all=store.getAll();
   let removed=0;
   all.onsuccess=()=>{
    for(const record of all.result||[]){
     if(record.campaignId===campaignId){store.delete(record.id);removed++;}
    }
   };
   tx.oncomplete=()=>{db.close();resolve(removed);};
   tx.onerror=tx.onabort=()=>{const error=tx.error||new Error('No se pudieron eliminar los personajes de la campaña.');db.close();reject(error);};
  };
 });
}

function renderCampaigns(){const box=$('#campaignList');box.innerHTML=campaigns.length?campaigns.slice().sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0)).map((x,i)=>{const themes=[['#66627d','#252a3b','✦','FANTASÍA'],['#6b5a50','#29232a','♜','AVENTURA'],['#4d6670','#202a35','◇','MISTERIO'],['#655477','#282337','⚔','CAMPAÑA']];const t=themes[i%themes.length];const desc=x.description||'Una aventura por descubrir. Continúa donde quedó la última sesión.';return '<article class="campaign-card campaign-card-wrap"><button class="campaign-card-open" data-campaign="'+esc(x.id)+'"><div class="campaign-cover" style="background:linear-gradient(135deg,'+t[0]+','+t[1]+')"><span class="cover-tag">'+t[3]+'</span><span class="cover-symbol">'+t[2]+'</span></div><div class="campaign-card-body"><b>'+esc(x.name)+'</b><span class="campaign-description">'+esc(desc)+'</span><div class="campaign-meta"><span>'+(x.workspace?.scenes?.length||0)+' escenas</span><strong>Última sesión · '+new Date(x.updatedAt||Date.now()).toLocaleDateString('es-CL')+'</strong></div></div></button><button class="campaign-delete" data-delete-campaign="'+esc(x.id)+'" title="Eliminar campaña" aria-label="Eliminar campaña">Eliminar</button></article>'}).join(''):'<div class="campaign-empty">Todavía no hay campañas guardadas.<br>Crea una campaña para comenzar a preparar tu partida.</div>';box.querySelectorAll('[data-campaign]').forEach(b=>b.onclick=()=>openCampaign(b.dataset.campaign));box.querySelectorAll('[data-delete-campaign]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const id=b.dataset.deleteCampaign,item=campaigns.find(x=>x.id===id);if(!item)return;if(!confirm('¿Eliminar la campaña «'+item.name+'», sus escenas y todos los personajes vinculados? Esta acción no se puede deshacer.'))return;b.disabled=true;try{await deleteCharactersForCampaign(id,item);campaigns=campaigns.filter(x=>x.id!==id);if(activeCampaignId===id)activeCampaignId=null;localStorage.setItem('dmstation-campaigns-v1',JSON.stringify(campaigns));renderCampaigns()}catch(error){b.disabled=false;alert('No se pudo eliminar la campaña y sus personajes. No se eliminó la campaña. '+(error?.message||''))}})}
function openCampaign(id){const item=campaigns.find(x=>x.id===id);if(!item)return;activeCampaignId=id;state=item.workspace||JSON.parse(JSON.stringify(starter));if(!state.scenes?.length)state=JSON.parse(JSON.stringify(starter));ensureFolders(state);$('#campaignScreen').classList.add('hidden');$('.app').classList.remove('hidden');$('#campaignName').textContent='⌂  '+item.name+' ▾';render();persist();activateFolderMusic()}
function showCreateCampaignDialog(){
 const overlay=document.createElement('div');
 overlay.id='createCampaignDialog';
 overlay.style.cssText='position:fixed;inset:0;z-index:200;background:#080810bb;display:grid;place-items:center;padding:20px;color:#eeeaf7';
 overlay.innerHTML='<form style="width:min(420px,100%);background:#252633;border:1px solid #514765;border-radius:10px;padding:22px;box-shadow:0 18px 60px #0009"><h2 style="font:500 22px Georgia,serif;margin:0 0 8px">Nueva campaña</h2><p style="font-size:12px;color:#aaa8ba;margin:0 0 18px">Escribe el nombre de tu nueva aventura.</p><label for="newCampaignName" style="display:block;font-size:11px;color:#c5c1d2;margin-bottom:6px">Nombre</label><input id="newCampaignName" maxlength="80" required autofocus placeholder="Nombre de la campaña" style="box-sizing:border-box;width:100%;padding:11px;border:1px solid #514765;border-radius:6px;background:#1d1e29;color:#fff;font:inherit;outline:none"><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px"><button type="button" id="cancelCreateCampaign" style="padding:9px 13px;border:1px solid #514765;border-radius:6px;background:#30313f;color:#e6e3ef;cursor:pointer">Cancelar</button><button type="submit" style="padding:9px 13px;border:1px solid #8664bd;border-radius:6px;background:#7251a8;color:white;font-weight:650;cursor:pointer">Crear campaña</button></div></form>';
 document.body.append(overlay);
 const form=overlay.querySelector('form'),input=overlay.querySelector('#newCampaignName');
 const close=()=>overlay.remove();
 overlay.querySelector('#cancelCreateCampaign').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 form.onsubmit=e=>{
  e.preventDefault();
  const name=input.value.trim();
  if(!name){input.focus();return}
  const workspace=JSON.parse(JSON.stringify(starter));
  workspace.scenes=workspace.scenes.slice(0,1);
  const item={id:'campaign-'+Date.now(),name,workspace,updatedAt:Date.now()};
  campaigns.push(item);
  localStorage.setItem('dmstation-campaigns-v1',JSON.stringify(campaigns));
  close();
  openCampaign(item.id);
 };
 input.focus();
}
$('#createCampaign').onclick=showCreateCampaignDialog;

function scene(){return state.scenes[state.activeScene]}

function renderFolderTree(){
 const q=($('#elementSearch')?.value||'').toLowerCase();
 $('#folderTree').innerHTML=state.folders.map(f=>{
  const scenes=state.scenes.map((x,i)=>{
   if(x.folderId!==f.id)return '';
   const active=i===state.activeScene;
   const layers=active?x.layers.map((l,li)=>{
    const items=(l.items||[]).map((it,ii)=>({it,ii})).filter(o=>!q||(o.it.name||'').toLowerCase().includes(q)||(l.name||'').toLowerCase().includes(q));
    if(q&&!items.length&&!l.name.toLowerCase().includes(q))return '';
    return '<div class="tree-layer"><div class="tree-node"><button class="tree-toggle" data-layer-toggle="'+li+'">'+(l._treeOpen===false?'＋':'−')+'</button><button class="tree-layer-name '+(li===selectedLayer?'selected':'')+'" data-tree-layer="'+li+'">▰ '+esc(l.name)+'</button><button class="tree-eye" data-tree-eye="'+li+'">'+(l.visible?'◉':'○')+'</button></div><div class="tree-objects '+(l._treeOpen===false?'hidden':'')+'">'+items.map(o=>'<button class="tree-object '+(selectedItem&&selectedItem.layer===li&&selectedItem.item===o.ii?'selected':'')+'" data-tree-item="'+li+':'+o.ii+'">'+(o.it.type==='token'?'♙':o.it.type==='map'?'▦':o.it.type==='image'?'▧':o.it.type==='rule-card'?'▣':'▤')+' '+esc(o.it.name||'Elemento')+'</button>').join('')+'</div></div>';
   }).join(''):'';
   return '<div class="tree-scene-wrap"><div class="tree-scene-row"><button class="tree-scene '+(active?'selected':'')+'" data-scene-index="'+i+'">▧ '+esc(x.name)+'</button><button class="tree-scene-music" data-scene-music="'+esc(x.id)+'" title="Asignar música">♫</button><button class="tree-scene-play" data-scene-play="'+esc(x.id)+'" title="Reproducir o pausar">▶</button></div>'+layers+'</div>';
  }).join('');
  return '<section class="folder-block"><div class="folder-row"><button class="folder-toggle" data-folder="'+esc(f.id)+'">▾</button><button class="folder-name" data-folder-open="'+esc(f.id)+'">▰ '+esc(f.name)+'</button><button class="folder-menu" data-folder-music="'+esc(f.id)+'" title="Música de carpeta">♫</button></div><div class="folder-scenes">'+scenes+'</div><div class="folder-music-note">'+(f.musicUrl?'♫ Música asociada':'Sin música asociada')+'</div></section>';
 }).join('');
 document.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{const list=b.closest('.folder-block').querySelector('.folder-scenes');list.classList.toggle('hidden');b.textContent=list.classList.contains('hidden')?'▸':'▾'});
 document.querySelectorAll('[data-folder-open]').forEach(b=>b.onclick=()=>{state.activeFolderId=b.dataset.folderOpen;const first=state.scenes.findIndex(x=>x.folderId===state.activeFolderId);if(first>=0)state.activeScene=first;selectedItem=null;render();persist();activateFolderMusic()});
 document.querySelectorAll('[data-folder-music]').forEach(b=>b.onclick=()=>{const f=state.folders.find(x=>x.id===b.dataset.folderMusic);const url=prompt('URL del archivo de música (MP3, OGG o WAV). Deja vacío para quitarla.',f.musicUrl||'');if(url===null)return;f.musicUrl=url.trim();if(f.id===state.activeFolderId)activeAudioFolder=null;render();persist();if(f.id===state.activeFolderId)activateFolderMusic()});
 document.querySelectorAll('[data-scene-music]').forEach(b=>b.onclick=e=>{e.stopPropagation();selectSceneMusic(b.dataset.sceneMusic)});document.querySelectorAll('[data-scene-play]').forEach(b=>b.onclick=e=>{e.stopPropagation();playSceneMusic(b.dataset.scenePlay,true)});
 document.querySelectorAll('[data-scene-index]').forEach(b=>b.onclick=()=>{state.activeScene=+b.dataset.sceneIndex;state.activeFolderId=scene().folderId;selectedLayer=0;selectedItem=null;render();persist();activateFolderMusic()});
 document.querySelectorAll('[data-layer-toggle]').forEach(b=>b.onclick=()=>{const l=scene().layers[+b.dataset.layerToggle];l._treeOpen=l._treeOpen===false?true:false;renderFolderTree();persist()});
 document.querySelectorAll('[data-tree-layer]').forEach(b=>b.onclick=()=>{selectedLayer=+b.dataset.treeLayer;selectedItem=null;render();persist()});
 document.querySelectorAll('[data-tree-item]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.treeItem.split(':').map(Number);selectedLayer=li;selectedItem={layer:li,item:ii};scene().layers[li].visible=true;render();const el=document.querySelector('[data-object="'+li+':'+ii+'"]');if(el){el.classList.add('object-selected');el.scrollIntoView({block:'center',behavior:'smooth'})}persist()});
 document.querySelectorAll('[data-tree-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();const li=+b.dataset.treeEye;scene().layers[li].visible=!scene().layers[li].visible;render();persist()});
}

function folder(){return state.folders.find(f=>f.id===state.activeFolderId)||state.folders.find(f=>f.id===scene()?.folderId)||state.folders[0]}
function miniCardValue(value,fallback='—'){const v=String(value??'').trim();return esc(v||fallback)}
function renderCharacterMiniCard(it,ref,pos){
 const abilities=it.abilities||{},names=[['FUE','Fuerza'],['DES','Destreza'],['CON','Constitución'],['INT','Inteligencia'],['SAB','Sabiduría'],['CAR','Carisma']];
 const abilityRows=names.map(([short,name])=>'<span><b>'+short+'</b><strong>'+miniCardValue(abilities[name])+'</strong></span>').join('');
 const skills=(it.skills||[]).map(x=>'<div class="cyber-skill-row"><b>'+esc(x.name||'Habilidad')+'</b><strong>'+miniCardValue(x.value)+'</strong></div>').join('')||'<small class="cyber-sheet-empty">Sin habilidades registradas</small>';
 const attacks=(it.attacks||[]).filter(x=>!(/maestría|competencia/i.test(x.name))).map(x=>'<div class="cyber-sheet-row"><b>'+esc(x.name)+'</b><span>'+miniCardValue(x.value)+'</span></div>').join('')||'<small class="cyber-sheet-empty">Sin armas registradas</small>';
 const features=(it.features||[]).filter(x=>/rasgos de clase|rasgos de especie|dote de origen|otros rasgos/i.test(x.name)).map(x=>'<div class="cyber-sheet-row"><b>'+esc(x.name.replace('Rasgos de ',''))+'</b><span>'+miniCardValue(x.value)+'</span></div>').join('')||'<small class="cyber-sheet-empty">Sin capacidades registradas</small>';
 const identity=[it.species,it.className,it.subclass,'Nivel '+Number(it.level||1)].filter(Boolean).join(' · ');
 const portrait=it.portrait?'<img src="'+it.portrait+'" alt="">':'<div class="cyber-sheet-portrait-placeholder">♙</div>';
 return '<article class="character-mini-card character-summary-card cyber-character-sheet" data-object="'+ref+'" style="'+pos+'"><header class="cyber-sheet-header">'+portrait+'<div class="cyber-sheet-identity"><b>'+esc(it.name||'Personaje')+'</b><em>'+esc(identity||it.background||'Aventurero')+'</em><small>'+esc(it.background||'')+'</small></div><span class="cyber-sheet-level">COMP. '+miniCardValue(it.proficiencyBonus)+'</span></header><div class="cyber-sheet-columns"><div class="cyber-sheet-left"><section class="cyber-sheet-section"><h4>Stats</h4><div class="cyber-sheet-stats">'+abilityRows+'</div></section><section class="cyber-sheet-section"><h4>Armor</h4><div class="cyber-sheet-armor"><span><b>CA</b><strong>'+miniCardValue(it.ac)+'</strong></span><span><b>PG</b><strong>'+Number(it.hp||0)+' / '+Number(it.maxHp||0)+'</strong></span><span><b>Iniciativa</b><strong>'+miniCardValue(it.initiative)+'</strong></span><span><b>Velocidad</b><strong>'+miniCardValue(it.speed)+'</strong></span></div></section><section class="cyber-sheet-section"><h4>Weapons</h4>'+attacks+'</section><section class="cyber-sheet-section"><h4>Gear &amp; abilities</h4>'+(it.equipment?'<div class="cyber-sheet-equipment">'+miniCardValue(it.equipment)+'</div>':'')+features+'</section></div><section class="cyber-sheet-section cyber-sheet-skills"><h4>Skills</h4>'+skills+'</section></div></article>';
}
function render(){
 ensureFolders(state);
 syncCharacterSceneContext();
 const s=scene();
 s?.layers?.forEach(l=>{if(String(l.name||'').trim().toLowerCase()==='fondo'){l.name='Maps';l.kind='Maps'}});
 if(!state.activeFolderId||!state.folders.some(f=>f.id===state.activeFolderId))state.activeFolderId=s?.folderId||state.folders[0]?.id;
 $('#sceneCount').textContent=state.scenes.length+' escenas';
 renderFolderTree();
 document.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{const block=b.closest('.folder-block');const list=block.querySelector('.folder-scenes');list.classList.toggle('hidden');b.textContent=list.classList.contains('hidden')?'▸':'▾'});
 document.querySelectorAll('[data-folder-open]').forEach(b=>b.onclick=()=>{state.activeFolderId=b.dataset.folderOpen;const first=state.scenes.findIndex(x=>x.folderId===state.activeFolderId);if(first>=0)state.activeScene=first;render();persist();activateFolderMusic()});
 document.querySelectorAll('[data-folder-music]').forEach(b=>b.onclick=()=>{const f=state.folders.find(x=>x.id===b.dataset.folderMusic);const url=prompt('URL del archivo de música (MP3, OGG o WAV). Deja vacío para quitarla.',f.musicUrl||'');if(url===null)return;f.musicUrl=url.trim();if(f.id===state.activeFolderId)activeAudioFolder=null;render();persist();if(f.id===state.activeFolderId)activateFolderMusic()});
 document.querySelectorAll('[data-scene-index]').forEach(b=>b.onclick=()=>{state.activeScene=+b.dataset.sceneIndex;state.activeFolderId=scene().folderId;selectedLayer=0;render();persist();activateFolderMusic()});
 if(!s)return;$('#sceneName').textContent=s.name;$('#crumbScene').textContent=s.name;$('#sceneIcon').textContent=s.icon;$('#sceneType').textContent='· '+s.type;$('#stage').dataset.scene=s.name;const bg=$('#stageBackground');bg.style.left=(Number(s.backgroundX)||0)+'px';bg.style.top=(Number(s.backgroundY)||0)+'px';bg.style.scale=String(s.backgroundScale||1);bg.style.zIndex='0';bg.classList.remove('background-selected');

 if($('#layerCount'))$('#layerCount').textContent=s.layers.length+' capas';
 if($('#layerList'))$('#layerList').innerHTML=[...s.layers].reverse().map((l,rev)=>{let i=s.layers.length-1-rev;return '<div class="layer '+(i===selectedLayer?'selected':'')+'" data-layer="'+i+'"><button class="eye" data-eye="'+i+'" title="Mostrar u ocultar">'+(l.visible?'◉':'○')+'</button><span class="layer-thumb"></span><span class="layer-name">'+esc(l.name)+'<small>'+esc(l.kind)+'</small></span><span class="layer-menu">⋮</span></div>'}).join('');
 document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-eye]'))return;selectedLayer=+b.dataset.layer;render()});
 document.querySelectorAll('[data-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();s.layers[+b.dataset.eye].visible=!s.layers[+b.dataset.eye].visible;render();persist()});
 if(!s.worldVersion){s.layers.forEach(l=>(l.items||[]).forEach(it=>{it.x=Math.round((2000+(Number(it.x||50)-50)*12)/50)*50;it.y=Math.round((1500+(Number(it.y||50)-50)*12)/50)*50;if(it.type==='image')it.width=Math.max(100,Math.round(4000*(Number(it.width||25)/100)/50)*50)}));s.worldVersion=1}
 s.viewport=s.viewport||{x:2000,y:1500,zoom:1};
 let html='';
 // Los mapas se insertan primero para que queden siempre detrás de todos los elementos.
 s.layers.forEach((l,li)=>{if(l.visible)(l.items||[]).forEach((it,ii)=>{if(it.type==='map'&&(it.sourceDataUrl||it.dataUrl))html+='<div class="canvas-image canvas-map" data-object="'+li+':'+ii+'" style="left:'+Number(it.x||2000)+'px;top:'+Number(it.y||1500)+'px;width:'+(Number(it.width)||1000)+'px;z-index:20;"><img alt="'+esc(it.name)+'" src="'+(it.sourceDataUrl||it.dataUrl)+'"></div>';})});
 s.layers.forEach(l=>{if(!l.visible)return;l.items.forEach((it)=>{const x=Number(it.x)||2000,y=Number(it.y)||1500,pos='left:'+x+'px;top:'+y+'px;z-index:20;';if(it.type==='note')html+='<article class="canvas-note" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><b>'+esc(it.name||'Nota')+'</b><small>'+esc(it.text||'')+'</small></article>';else if(it.type==='token')html+='<div class="token '+(it.foe?'foe':'')+'" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><b>'+esc(String(it.name||'??').trim().slice(0,2).toUpperCase())+'</b><span>'+esc(it.name||'Token')+'</span><div class="token-hp-track"><i style="width:'+Math.max(0,Math.min(100,Number(it.maxHp)>0?Number(it.hp||0)/Number(it.maxHp)*100:100))+'%"></i></div>'+(Number(it.maxHp)>0?'<small class="token-stat-bubble">♥ '+Number(it.hp||0)+'/'+Number(it.maxHp)+'</small>':'')+(Number(it.tempHp)>0?'<small class="token-temp-bubble">+'+Number(it.tempHp)+' PG temp.</small>':'')+(Number(it.ac)>0?'<small class="token-ac-bubble">CA '+Number(it.ac)+'</small>':'')+'</div>';else if(it.type==='spell-card')html+='<article class="scene-spell-card" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><span>'+(Number(it.level)===0?'TRUCO':'NIVEL '+Number(it.level))+' · '+esc(it.school||'')+'</span></header><div class="spell-card-tags">'+((it.special||[]).some(x=>String(x).includes('R'))?'<i>Ritual</i>':'')+((it.special||[]).some(x=>String(x).includes('C'))?'<i>Concentración</i>':'')+'</div><div class="spell-card-meta"><span><b>Lanzamiento</b>'+esc(it.castingTime||'—')+'</span><span><b>Alcance</b>'+esc(it.range||'—')+'</span><span><b>Componentes</b>'+esc(it.components||'—')+'</span><span><b>Duración</b>'+esc(it.duration||'—')+'</span></div><p>'+esc(it.description||'')+'</p><footer>'+esc((it.classes||[]).join(' · '))+'</footer></article>';else if(it.type==='rule-card')html+='<article class="scene-rule-card" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><small>'+esc(it.category||'Regla')+'</small></header><div>'+esc(it.description||'').replace(/\n/g,'<br>')+'</div><footer>'+esc(it.source||'')+'</footer></article>';else if(it.type==='statblock')html+='<article class="scene-statblock" data-object="'+s.layers.indexOf(l)+':'+l.items.indexOf(it)+'" style="'+pos+'"><header><b>'+esc(it.name)+'</b><small>'+esc(it.cr||'Creature')+'</small></header>'+formatMonsterStatBlock(it.statBlock||'',it.name)+'</article>';else if(it.type==='character-card')html+=renderCharacterMiniCard(it,s.layers.indexOf(l)+':'+l.items.indexOf(it),pos);})});
 // Las imágenes normales también quedan por encima de los mapas.
 s.layers.forEach((l,li)=>{if(l.visible)(l.items||[]).forEach((it,ii)=>{if(it.type==='image'&&(it.sourceDataUrl||it.dataUrl))html+='<div class="canvas-image" data-object="'+li+':'+ii+'" style="left:'+Number(it.x||2000)+'px;top:'+Number(it.y||1500)+'px;width:'+(Number(it.width)||1000)+'px;z-index:20;"><img alt="'+esc(it.name)+'" src="'+(it.sourceDataUrl||it.dataUrl)+'"></div>';})});
 $('#sceneElements').innerHTML=html;
 renderSceneGridOverlays();
 applySceneCamera();
 document.querySelectorAll('[data-object]').forEach(el=>{el.classList.toggle('object-selected',!!selectedItem&&el.dataset.object===selectedItem.layer+':'+selectedItem.item)});document.querySelectorAll('[data-edit-note]').forEach(b=>b.onclick=e=>{e.stopPropagation();const [li,ii]=b.dataset.editNote.split(':').map(Number);openModule('Notas');editSceneNote(li,ii)});
 document.querySelectorAll('.canvas-map').forEach(el=>el.ondblclick=e=>{e.preventDefault();e.stopPropagation();const [li,ii]=el.dataset.object.split(':').map(Number);openMapEditor({itemRef:{layer:li,item:ii}})});
 document.querySelectorAll('.canvas-note,.token,.character-mini-card,.canvas-image,.scene-statblock,.scene-spell-card,.scene-rule-card').forEach(el=>{el.querySelectorAll('img').forEach(img=>img.draggable=false);el.ondragstart=e=>e.preventDefault();el.onpointerdown=e=>{if(e.button!==0||e.target.closest('button'))return;const ref=el.dataset.object;if(workspaceTool==='scale'){e.preventDefault();e.stopPropagation();window.startObjectScaling?.(el,ref,e);return;}if(workspaceTool==='delete'){e.preventDefault();e.stopPropagation();const [li,ii]=ref.split(':').map(Number),layer=scene().layers[li];if(layer?.items[ii]){layer.items.splice(ii,1);if(selectedItem?.layer===li&&selectedItem?.item===ii)selectedItem=null;render();persist();toast('Elemento eliminado.')}return;}e.preventDefault();e.stopPropagation();if(ref){const [li,ii]=ref.split(':').map(Number);selectedLayer=li;selectedItem={layer:li,item:ii};}el.classList.add('object-selected');el.setPointerCapture(e.pointerId);const startX=e.clientX,startY=e.clientY,left=parseFloat(el.style.left),top=parseFloat(el.style.top),scale=Math.max(.0001,Number(scene().viewport?.zoom)||1);let move=ev=>{el.style.left=(left+(ev.clientX-startX)/scale)+'px';el.style.top=(top+(ev.clientY-startY)/scale)+'px'};let ended=false,end=()=>{if(ended)return;ended=true;el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);el.removeEventListener('lostpointercapture',end);const ref=el.dataset.object;if(ref){const [li,ii]=ref.split(':').map(Number),item=scene().layers[li]?.items[ii];if(item){item.x=Math.round(parseFloat(el.style.left)/50)*50;item.y=Math.round(parseFloat(el.style.top)/50)*50;render();persist()}}};el.addEventListener('pointermove',move);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end)}});
}
function buildMapGridSvg(width,height,cfg={}){const w=Math.max(1,Number(width)||1000),h=Math.max(1,Number(height)||1000),size=Math.max(1,Number(cfg.size)||50),color=/^#[0-9a-f]{6}$/i.test(cfg.color||'')?cfg.color:'#ffffff',thickness=Math.max(.1,Number(cfg.thickness)||1),opacity=Math.max(0,Math.min(1,Number(cfg.opacity??55)/100)),ox=Number(cfg.offsetX)||0,oy=Number(cfg.offsetY)||0,enabled=cfg.enabled!==false;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><defs><pattern id="mapGrid" width="'+size+'" height="'+size+'" patternUnits="userSpaceOnUse" x="'+ox+'" y="'+oy+'"><path d="M '+size+' 0 H 0 V '+size+'" fill="none" stroke="'+color+'" stroke-width="'+thickness+'" stroke-opacity="'+opacity+'"/></pattern></defs>'+(enabled?'<rect width="100%" height="100%" fill="url(#mapGrid)"/>':'')+'</svg>'}
function renderSceneGridOverlays(){const s=scene();document.querySelectorAll('#sceneElements [data-object]').forEach(el=>{const [li,ii]=el.dataset.object.split(':').map(Number),item=s.layers[li]?.items[ii];let layer=el.querySelector(':scope > .object-grid-overlay');if(item?.type!=='map'){layer?.remove();return}if(!layer){layer=document.createElement('div');layer.className='object-grid-overlay';el.appendChild(layer)}layer.innerHTML=item.gridSvg||buildMapGridSvg(item.imageWidth||1000,item.imageHeight||1000,item.gridSettings||{});});}
function refreshSceneCanvas(){render();requestAnimationFrame(()=>render())}
function esc(x){return String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function createScene(){let name=prompt('Nombre de la nueva escena');if(!name?.trim())return;const f=folder();const id='scene-'+Date.now();state.scenes.push({id,folderId:f?.id,name:name.trim(),type:'Narrativa',icon:'◇',kicker:'NUEVA ESCENA',subtitle:'',layers:[{name:'Elementos',visible:true,kind:'General',items:[]}]});if(f)f.sceneIds.push(id);state.activeScene=state.scenes.length-1;state.activeFolderId=f?.id;selectedLayer=0;render();persist()}
function createFolder(){let name=prompt('Nombre de la carpeta');if(!name?.trim())return;const id='folder-'+Date.now();state.folders.push({id,name:name.trim(),sceneIds:[],musicUrl:''});state.activeFolderId=id;render();persist()}
$('#addScene').onclick=createScene;$('#addFolder').onclick=createFolder;$('#elementSearch').oninput=renderFolderTree;$('#openFiles').onclick=()=>openModule('Archivos');
function shiftLayer(d){let a=scene().layers,b=selectedLayer+d;if(b<0||b>=a.length)return;[a[selectedLayer],a[b]]=[a[b],a[selectedLayer]];selectedLayer=b;render();persist()}

function applySceneCamera(){const st=$('#stage'),world=$('#stageWorld'),v=scene()?.viewport;if(!st||!world||!v)return;const z=Math.max(.1,Math.min(2.3,Number(v.zoom)||1));v.zoom=z;const tx=st.clientWidth/2-(Number(v.x)||0)*z,ty=st.clientHeight/2-(Number(v.y)||0)*z,transform='translate('+tx+'px,'+ty+'px) scale('+z+')';world.style.transformOrigin='0 0';world.style.transform=transform;const elements=$('#sceneElements');if(elements){elements.style.transformOrigin='0 0';elements.style.transform=transform;elements.querySelectorAll('[data-object]').forEach(el=>{const ref=(el.dataset.object||'').split(':').map(Number),item=scene().layers[ref[0]]?.items[ref[1]];if(!item)return;el.style.transformOrigin='center center';el.style.transform='scale('+String(Number(item.scale)||1)+')';});}$('#zoomLabel').textContent=(z*100<1?(z*100).toFixed(3):(z*100).toFixed(z*100<10?1:0))+'%';}
function saveCamera(){if(scene()){scene().viewport=scene().viewport||{x:2000,y:1500,zoom:1};persist()}}
function zoomAt(next,cx,cy){const st=$('#stage'),v=scene().viewport,rect=st.getBoundingClientRect(),px=cx==null?rect.width/2:cx-rect.left,py=cy==null?rect.height/2:cy-rect.top,old=v.zoom||1,n=Math.max(.1,Math.min(2.3,Number(next)||1)),wx=v.x+(px-rect.width/2)/old,wy=v.y+(py-rect.height/2)/old;v.zoom=n;v.x=wx-(px-rect.width/2)/n;v.y=wy-(py-rect.height/2)/n;applySceneCamera();saveCamera()}
$('#zoomIn').onclick=()=>zoomAt((scene().viewport?.zoom||1)*1.2);
$('#zoomOut').onclick=()=>zoomAt((scene().viewport?.zoom||1)/1.2);
$('#zoomLabel').onclick=()=>{scene().viewport={x:2000,y:1500,zoom:1};applySceneCamera();saveCamera()};
const sceneMenu=document.createElement('div');sceneMenu.id='sceneContextMenu';sceneMenu.className='stage-context-menu';document.body.appendChild(sceneMenu);
let workspaceTool='select';
const workspaceToolbar=document.createElement('div');
workspaceToolbar.className='workspace-toolbar';
workspaceToolbar.setAttribute('role','toolbar');
workspaceToolbar.setAttribute('aria-label','Herramientas del espacio de trabajo');
workspaceToolbar.innerHTML='<button type="button" class="workspace-tool active" data-workspace-tool="select" title="Seleccionar y mover"><span>↖</span>Seleccionar</button><button type="button" class="workspace-tool" data-workspace-tool="scale" title="Escalar objetos"><span>⤢</span>Escalar</button><button type="button" class="workspace-tool" data-workspace-tool="delete" title="Eliminar objetos"><span>⌫</span>Eliminar</button>';
document.querySelector('.stage-wrap')?.appendChild(workspaceToolbar);
workspaceToolbar.addEventListener('click',e=>{const b=e.target.closest('[data-workspace-tool]');if(!b)return;workspaceTool=b.dataset.workspaceTool;workspaceToolbar.querySelectorAll('.workspace-tool').forEach(x=>x.classList.toggle('active',x===b));});
function startObjectScaling(el,ref,event){
 const [li,ii]=ref.split(':').map(Number),item=scene().layers[li]?.items[ii];
 if(!item||event.button!==0)return;
 const initial=Number(item.scale)>0?Number(item.scale):1,rect=el.getBoundingClientRect();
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
  const factor=initial*Math.exp(exponent);
  el.style.transformOrigin='center center';
  el.style.setProperty('transform','scale('+factor+')');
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

window.startObjectScaling=startObjectScaling;


$('#stage').addEventListener('contextmenu',showSceneContextMenu);
const stageBackground=$('#stageBackground');stageBackground.addEventListener('pointerdown',e=>{if(e.button!==0||getComputedStyle(stageBackground).backgroundImage==='none')return;e.stopPropagation();const sc=scene();stageBackground.classList.add('background-selected');const startX=e.clientX,startY=e.clientY,bx=sc.backgroundX||0,by=sc.backgroundY||0,z=sc.viewport?.zoom||1;stageBackground.setPointerCapture(e.pointerId);let done=false;const move=ev=>{sc.backgroundX=bx+(ev.clientX-startX)/z;sc.backgroundY=by+(ev.clientY-startY)/z;stageBackground.style.left=sc.backgroundX+'px';stageBackground.style.top=sc.backgroundY+'px'};const end=()=>{if(done)return;done=true;stageBackground.removeEventListener('pointermove',move);stageBackground.removeEventListener('pointerup',end);stageBackground.removeEventListener('pointercancel',end);persist()};stageBackground.addEventListener('pointermove',move);stageBackground.addEventListener('pointerup',end);stageBackground.addEventListener('pointercancel',end)});
$('.right').addEventListener('contextmenu',e=>{const folderRow=e.target.closest('[data-folder-open]'),sceneRow=e.target.closest('[data-scene-index]'),itemRow=e.target.closest('[data-tree-item]');if(!folderRow&&!sceneRow&&!itemRow)return;e.preventDefault();const m=$('#sceneContextMenu');if(!m)return;contextMenuObject=null;if(folderRow){contextMenuPanelTarget={type:'folder',id:folderRow.dataset.folderOpen};const f=state.folders.find(x=>x.id===contextMenuPanelTarget.id);m.innerHTML='<div class="menu-caption">Carpeta: '+esc(f?.name||'')+'</div><button data-scene-action="delete">Eliminar carpeta y sus escenas</button>';}else if(sceneRow){contextMenuPanelTarget={type:'scene',index:Number(sceneRow.dataset.sceneIndex)};const sc=state.scenes[contextMenuPanelTarget.index];m.innerHTML='<div class="menu-caption">Escena: '+esc(sc?.name||'')+'</div><button data-scene-action="delete">Eliminar escena</button>';}else{contextMenuPanelTarget=null;contextMenuObject=itemRow.dataset.treeItem;contextMenuWorld=scene().viewport||{x:2000,y:1500};const [li,ii]=contextMenuObject.split(':').map(Number),item=scene().layers[li]?.items[ii];if(!item)return;m.innerHTML='<div class="menu-caption">'+esc(item.name||'Elemento')+'</div><button data-scene-action="delete">Eliminar</button><button data-scene-action="copy">Copiar este objeto</button>'+(item.type==='map'?'<button data-scene-action="edit-map">Editar mapa y cuadrícula</button>':'')+(item.characterId?'<button data-scene-action="open-character">Abrir ficha completa</button><button data-scene-action="toggle-view">Cambiar presentación</button><button data-scene-action="character-trait-note">Colocar rasgo en la escena</button>':'');}m.style.display='block';m.style.left=Math.max(6,Math.min(innerWidth-m.offsetWidth-6,e.clientX))+'px';m.style.top=Math.max(6,Math.min(innerHeight-m.offsetHeight-6,e.clientY))+'px'});
sceneMenu.addEventListener('click',e=>{const b=e.target.closest('[data-scene-action]');if(b&&!b.disabled)handleSceneContextAction(b.dataset.sceneAction)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sceneContextMenu'))closeSceneContextMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSceneContextMenu()});
let cameraDrag=null;
$('#stage').addEventListener('pointerdown',e=>{
 if(e.button===1){
  if(e.target.closest('.stage-tools'))return;
  e.preventDefault();
  cameraDrag={x:e.clientX,y:e.clientY,cx:scene().viewport.x,cy:scene().viewport.y,id:e.pointerId};
  $('#stage').setPointerCapture(e.pointerId);
  return;
 }
 if(e.button!==0||e.target.closest('.stage-tools,.canvas-note,.token,.character-mini-card,.canvas-image,.scene-statblock,.scene-spell-card,.scene-rule-card,button'))return;
 cameraDrag={x:e.clientX,y:e.clientY,cx:scene().viewport.x,cy:scene().viewport.y,id:e.pointerId};
 $('#stage').setPointerCapture(e.pointerId);
},true);
$('#stage').addEventListener('pointermove',e=>{if(!cameraDrag||cameraDrag.id!==e.pointerId)return;const z=scene().viewport.zoom||1;scene().viewport.x=cameraDrag.cx-(e.clientX-cameraDrag.x)/z;scene().viewport.y=cameraDrag.cy-(e.clientY-cameraDrag.y)/z;applySceneCamera()});
$('#stage').addEventListener('pointerup',e=>{if(!cameraDrag||cameraDrag.id!==e.pointerId)return;cameraDrag=null;saveCamera()});
$('#stage').addEventListener('pointercancel',()=>{cameraDrag=null});
$('#stage').addEventListener('wheel',e=>{e.preventDefault();zoomAt((scene().viewport?.zoom||1)*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY)},{passive:false});
window.addEventListener('resize',applySceneCamera);
$('#fullscreen').onclick=()=>{$('#stage').requestFullscreen?.()};$('#saveBtn').onclick=()=>{persist();toast('Campaña guardada en este dispositivo.')};
document.querySelectorAll('[data-canvas]').forEach(b=>b.onclick=()=>{let l=scene().layers[selectedLayer];if(b.dataset.canvas==='note'){addSceneNote()}else if(b.dataset.canvas==='token'){let name=prompt('Nombre del token');if(!name)return;l.items.push({type:'token',name,foe:confirm('¿Es una criatura adversaria?'),x:2000,y:1500})}else{toast(({select:'Herramienta de selección activa.',move:'Puedes arrastrar los elementos de la escena.',draw:'Herramienta de dibujo: próxima etapa.',measure:'Herramienta de medición: próxima etapa.'})[b.dataset.canvas]||'');return}l.visible=true;render();persist()});

const DM_TOOL_DATA={spells:null,monsters:null,rules:null};
async function loadToolJson(path){const r=await fetch(path);if(!r.ok)throw new Error('No se pudo cargar '+path);return r.json()}
async function initSpellModule(){
 const box=$('#moduleBody');
 box.innerHTML='<div class="spell-filters"><input id="spellSearch" class="module-input" type="search" placeholder="Nombre o texto del conjuro…"><div class="spell-filter-grid"><label>Nivel<select id="spellLevel" class="module-input"><option value="">Todos los niveles</option>'+Array.from({length:10},(_,i)=>'<option value="'+i+'">'+(i===0?'Truco':'Nivel '+i)+'</option>').join('')+'</select></label><label>Escuela<select id="spellSchool" class="module-input"><option value="">Todas las escuelas</option>'+['Abjuración','Adivinación','Conjuración','Encantamiento','Evocación','Ilusión','Nigromancia','Transmutación'].map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Clase<select id="spellClass" class="module-input"><option value="">Todas las clases</option>'+['artífice','bárbaro','bardo','brujo','clérigo','druida','explorador','hechicero','mago','paladín'].map(x=>'<option value="'+x+'">'+x[0].toUpperCase()+x.slice(1)+'</option>').join('')+'</select></label><label>Concentración<select id="spellConcentration" class="module-input"><option value="">Cualquiera</option><option value="yes">Requiere concentración</option><option value="no">Sin concentración</option></select></label><label>Ritual<select id="spellRitual" class="module-input"><option value="">Cualquiera</option><option value="yes">Es ritual</option><option value="no">No es ritual</option></select></label><label>Componente<select id="spellComponent" class="module-input"><option value="">Cualquiera</option><option value="V">Verbal</option><option value="S">Somático</option><option value="M">Material</option></select></label><label>Tiempo de lanzamiento<select id="spellCasting" class="module-input"><option value="">Cualquiera</option><option value="Acción">Acción</option><option value="Reacción">Reacción</option><option value="minuto">1 minuto o más</option></select></label><label>Alcance<input id="spellRange" class="module-input" type="search" placeholder="Ej. toque, 9 m…"></label><label>Duración<input id="spellDuration" class="module-input" type="search" placeholder="Ej. instantáneo, 1 hora…"></label></div></div><div id="spellCount" class="tool-count">Aplica al menos un filtro para consultar los conjuros.</div><div id="spellResults" class="spell-results"></div>';
 try{DM_TOOL_DATA.spells ||= await loadToolJson('./src/characters/data/spells.json')}catch(e){$('#spellCount').textContent='No se pudo cargar el catálogo de conjuros.';return}
 let visibleSpells=[];
 const ids=['spellSearch','spellLevel','spellSchool','spellClass','spellConcentration','spellRitual','spellComponent','spellCasting','spellRange','spellDuration'];
 const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
 const render=()=>{
  const val=id=>$('#'+id).value, q=norm(val('spellSearch')),level=val('spellLevel'),school=val('spellSchool'),cls=val('spellClass'),con=val('spellConcentration'),ritual=val('spellRitual'),component=val('spellComponent'),casting=val('spellCasting'),range=norm(val('spellRange')),duration=norm(val('spellDuration'));
  const active=ids.some(id=>val(id).trim()!=='');
  if(!active){visibleSpells=[];$('#spellCount').textContent='391 conjuros disponibles. Ajusta uno o varios filtros para mostrar resultados.';$('#spellResults').innerHTML='<p class="tool-empty">Los resultados aparecerán aquí cuando apliques filtros.</p>';return}
  const list=DM_TOOL_DATA.spells.filter(sp=>{
   const specials=sp.special||[],components=String(sp.components||''),desc=norm(sp.description);
   return (!q||norm(sp.name+' '+sp.description).includes(q))&&(level===''||Number(sp.level)===Number(level))&&(!school||sp.school===school)&&(!cls||(sp.classes||[]).some(c=>norm(c)===norm(cls)))&&(!con||(norm(sp.duration).includes('concentracion')===(con==='yes')))&&(!ritual||((specials.some(v=>String(v).split(',').map(x=>x.trim()).includes('R')))===(ritual==='yes')))&&(!component||new RegExp('(^|[,\\s])'+component+'([,\\s]|$)').test(components))&&(!casting||(casting==='minuto'?/minuto|hora/.test(norm(sp.castingTime)):norm(sp.castingTime).includes(norm(casting))))&&(!range||norm(sp.range).includes(range))&&(!duration||norm(sp.duration).includes(duration));
  });
  visibleSpells=list;$('#spellCount').textContent=list.length+' de '+DM_TOOL_DATA.spells.length+' conjuros';$('#spellResults').innerHTML=list.slice(0,160).map((sp,i)=>'<details class="spell-entry"><summary><span><b>'+esc(sp.name)+'</b><small>'+(sp.level===0?'TRUCO':'NIVEL '+sp.level)+' · '+esc(sp.school||'')+' · '+esc((sp.classes||[]).join(', '))+'</small></span><span class="spell-summary-meta">'+esc(sp.castingTime||'')+'<br>'+esc(sp.range||'')+'</span></summary><div class="spell-description"><div class="spell-card-ribbon"><span>'+(sp.level===0?'TRUCO':'NIVEL '+sp.level)+'</span><span>'+esc(sp.school||'Sin escuela')+'</span></div><div class="spell-card-stats"><div><small>LANZAMIENTO</small><b>'+esc(sp.castingTime||'—')+'</b></div><div><small>ALCANCE</small><b>'+esc(sp.range||'—')+'</b></div><div><small>COMPONENTES</small><b>'+esc(sp.components||'—')+'</b></div><div><small>DURACIÓN</small><b>'+esc(sp.duration||'—')+'</b></div></div><div class="spell-card-text">'+esc(sp.description||'').split(/\n\s*\n/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')+'</div><div class="spell-card-footer"><span>'+esc((sp.classes||[]).join(' · '))+'</span><button class="module-btn primary" data-spell-card="'+i+'">Añadir carta a escena</button></div></div></details>').join('')||'<p class="tool-empty">No hay conjuros que coincidan con esos filtros.</p>';
 };
 $('#spellResults').addEventListener('click',ev=>{const b=ev.target.closest('[data-spell-card]');if(!b)return;const sp=visibleSpells[+b.dataset.spellCard];if(!sp)return;const layer=scene().layers.find(l=>l.kind==='Tokens')||scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'spell-card',name:sp.name,level:sp.level,school:sp.school,castingTime:sp.castingTime,range:sp.range,components:sp.components,duration:sp.duration,special:sp.special||[],classes:sp.classes||[],description:sp.description||'',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;refreshSceneCanvas();persist();toast('Carta de '+sp.name+' añadida a la escena.')});
 ids.forEach(id=>$('#'+id).addEventListener(id==='spellSearch'||id==='spellRange'||id==='spellDuration'?'input':'change',render));render();
}


async function initRulesModule(){
 const box=$('#moduleBody');
 try{DM_TOOL_DATA.rules ||= await loadToolJson('./src/tools-data/rules.json')}catch(e){box.innerHTML='<p class="tool-count">No se pudo cargar el compendio de reglas.</p>';return}
 const rules=DM_TOOL_DATA.rules;
 const ruleByName=new Map(rules.map(rule=>[String(rule.name).toLocaleLowerCase('es'),rule]));
 const uniqueTraitNames=new Map();
 rules.filter(rule=>rule.category==='Rasgos de clase'||rule.category==='Rasgos de subclase').forEach(rule=>{const shortName=String(rule.name).split(' — ').slice(-1)[0].toLocaleLowerCase('es');if(uniqueTraitNames.has(shortName))uniqueTraitNames.set(shortName,null);else uniqueTraitNames.set(shortName,rule)});
 let migratedRuleNotes=false;
 state.scenes.forEach(sc=>(sc.layers||[]).forEach(layer=>(layer.items||[]).forEach(item=>{if(item.type!=='note'||item.color!=='blue')return;const rule=ruleByName.get(String(item.name||'').toLocaleLowerCase('es'))||uniqueTraitNames.get(String(item.name||'').toLocaleLowerCase('es'));if(!rule)return;item.type='rule-card';item.name=rule.name;item.category=rule.category;item.source=rule.source||'Manual del Jugador 2024';item.description=item.text||rule.description||'';delete item.text;delete item.color;migratedRuleNotes=true})));
 if(migratedRuleNotes){persist();refreshSceneCanvas()}
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es').trim();
 const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const title=value=>String(value||'').toLocaleLowerCase('es').replace(/^./,c=>c.toLocaleUpperCase('es'));
 const paragraphs=value=>String(value||'').replace(/\r/g,'').split(/\n\s*\n+/).map(x=>x.replace(/\n/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
 const formatRuleDescription=value=>String(value||'').replace(/\r/g,'').split(/\n\s*\n+/).map(block=>{
  const lines=block.split('\n').map(line=>line.trim()).filter(Boolean);
  if(lines.some(line=>line.startsWith('INICIO TABLA:')||line.startsWith('TABLA:'))){
   let html='',paragraph=[];
   const flush=()=>{if(paragraph.length){html+='<p>'+escape(paragraph.join(' ').replace(/\s+/g,' ').trim())+'</p>';paragraph=[];}};
   for(let i=0;i<lines.length;i++){
    if(!lines[i].startsWith('INICIO TABLA:')&&!lines[i].startsWith('TABLA:')){paragraph.push(lines[i]);continue;}
    flush();
    const title=lines[i].replace(/^(?:INICIO TABLA|TABLA):\s*/,'');
    let end=i+1;
    while(end<lines.length&&lines[end]!=='FIN TABLA'&&lines[end]!=='FIN DE TABLA'&&!lines[end].startsWith('INICIO TABLA:')&&!lines[end].startsWith('TABLA:'))end++;
    const tableLines=lines.slice(i+1,end);
    const header=tableLines.find(line=>line.startsWith('COLUMNAS:'));
    const rows=tableLines.filter(line=>line.startsWith('FILA:')).map(line=>line.replace(/^FILA:\s*/,'').split('|').map(cell=>cell.trim()));
    const cells=header?header.replace(/^COLUMNAS:\s*/,'').split('|').map(cell=>cell.trim()):[];
    html+='<p class="rule-table-title"><strong>'+escape(title)+'</strong></p><div class="rule-table-scroll"><table class="rule-inline-table">'+(cells.length?'<thead><tr>'+cells.map(cell=>'<th>'+escape(cell)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+escape(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    i=end<lines.length&&(lines[end]==='FIN TABLA'||lines[end]==='FIN DE TABLA')?end:end-1;
   }
   flush();return html;
  }
  const bulletAt=lines.findIndex(line=>line.startsWith('• '));
  if(bulletAt>=0){
   const heading=lines.slice(0,bulletAt).filter(line=>!line.includes('|')).join(' ');
   const header=lines.slice(0,bulletAt).find(line=>line.includes('|'));
   const rows=lines.slice(bulletAt).map(line=>line.replace(/^•\s*/, '').split('|').map(cell=>cell.trim()));
   const cells=(header||'').split('|').map(cell=>cell.trim());
   return (heading?'<p class="rule-table-title"><strong>'+escape(heading)+'</strong></p>':'')+
    '<div class="rule-table-scroll"><table class="rule-inline-table">'+(cells.length>1?'<thead><tr>'+cells.map(cell=>'<th>'+escape(cell)+'</th>').join('')+'</tr></thead>':'')+
    '<tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+escape(cell)+'</td>').join('')).join('')+'</tbody></table></div>';
  }
  return '<p>'+escape(lines.join(' ').replace(/\s+/g,' ').trim())+'</p>';
 }).join('');
 const categories=[...new Set(rules.map(r=>r.category||'General'))].sort((a,b)=>a.localeCompare(b,'es'));
 const sources=[...new Set(rules.map(r=>r.source||'Manual del Jugador 2024'))].sort();
 const letters=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
 $('#rulesCategory').innerHTML='<option value="">Todas las categorías</option>'+categories.map(c=>'<option value="'+escape(c)+'">'+escape(c)+'</option>').join('');
 $('#rulesSource').innerHTML='<option value="">Todas las fuentes</option>'+sources.map(c=>'<option value="'+escape(c)+'">'+escape(c)+'</option>').join('');
 $('#rulesLetter').innerHTML='<option value="">Todas las letras</option>'+letters.map(c=>'<option>'+c+'</option>').join('');
 let openAll=false;
 const render=()=>{
  const query=normalize($('#rulesSearch').value),category=$('#rulesCategory').value,source=$('#rulesSource').value,letter=$('#rulesLetter').value,pageMin=Number($('#rulesPageMin').value)||0,pageMax=Number($('#rulesPageMax').value)||Infinity;
  const active=!!(query||category||source||letter||pageMin||pageMax!==Infinity);
  if(!active){$('#rulesCount').textContent=rules.length+' entradas disponibles';$('#rulesNavigation').innerHTML='';$('#rulesList').innerHTML='<p class="tool-empty">Aplica al menos un filtro para consultar las reglas.</p>';return}
  const list=rules.filter(r=>(!category||r.category===category)&&(!source||(r.source||'Manual del Jugador 2024')===source)&&(!letter||title(r.name).charAt(0).toLocaleUpperCase('es')===letter)&&((Number(r.pdfPage)||0)>=pageMin)&&((Number(r.pdfPage)||0)<=pageMax)&&(!query||normalize(r.name+' '+r.description+' '+r.category).includes(query))).sort((a,b)=>a.name.localeCompare(b.name,'es',{sensitivity:'base'}));
  const usedLetters=[...new Set(list.map(r=>title(r.name).charAt(0)))].sort((a,b)=>a.localeCompare(b,'es'));
  $('#rulesCount').textContent=list.length+' / '+rules.length+' reglas';$('#rulesNavigation').innerHTML=usedLetters.length?'<span>Ir a:</span>'+usedLetters.map(l=>'<a href="#scene-rules-letter-'+encodeURIComponent(l)+'">'+escape(l)+'</a>').join(''):'';
  $('#rulesList').innerHTML=list.length?usedLetters.map(l=>'<section class="rules-group"><h3 class="rules-letter" id="scene-rules-letter-'+encodeURIComponent(l)+'">'+escape(l)+'</h3>'+list.filter(r=>title(r.name).charAt(0)===l).map(rule=>{
   const related=[...String(rule.description||'').matchAll(/[“"«]([^”"»]+)[”"»]/g)].map(m=>m[1].trim()).filter(n=>rules.some(r=>normalize(r.name)===normalize(n)&&normalize(r.name)!==normalize(rule.name))).filter((n,i,a)=>a.findIndex(x=>normalize(x)===normalize(n))===i).slice(0,8);
   const name=title(rule.name),highlight=(()=>{if(query.length<2)return escape(name);const at=normalize(name).indexOf(query);if(at<0)return escape(name);return escape(name.slice(0,at))+'<mark>'+escape(name.slice(at,at+query.length))+'</mark>'+escape(name.slice(at+query.length))})();
   if(rule.category==='Abreviatura')return '<div class="rule-abbreviation"><strong>'+highlight+'</strong><span class="rule-category category-abreviatura">'+escape(rule.category)+'</span><span class="rule-abbreviation-meaning">→ '+escape(paragraphs(rule.description).join(' '))+'</span><span class="rule-page">p. '+escape(rule.pdfPage??'—')+'</span></div>';
   return '<details class="rule-card" id="scene-rule-'+encodeURIComponent(rule.name)+'" '+(openAll?'open':'')+'><summary><span class="rule-name">'+highlight+'</span><span class="rule-category category-'+normalize(rule.category).replace(/\s+/g,'-')+'">'+escape(rule.category)+'</span><span class="rule-page">p. '+escape(rule.pdfPage??'—')+'</span></summary><div class="rule-details"><div class="rule-description">'+formatRuleDescription(rule.description)+'</div>'+(related.length?'<div class="rule-related"><strong>Ver también:</strong> '+related.map(n=>'<button type="button" data-related-rule="'+escape(n)+'">'+escape(title(n))+'</button>').join(' · ')+'</div>':'')+'<button type="button" class="module-btn rule-note-button" data-rule-note="'+escape(rule.name)+'">Colocar regla en la escena</button><small class="rule-source">'+escape(rule.source||'Manual del Jugador 2024')+'</small></div></details>';
  }).join('')+'</section>').join(''):'<p class="rules-empty">No hay reglas que coincidan con los filtros.</p>';
  $('#rulesList').querySelectorAll('[data-related-rule]').forEach(b=>b.onclick=()=>{$('#rulesSearch').value=b.dataset.relatedRule;$('#rulesCategory').value='';render();setTimeout(()=>document.getElementById('scene-rule-'+encodeURIComponent(b.dataset.relatedRule))?.scrollIntoView({behavior:'smooth',block:'center'}),60)});
  $('#rulesList').querySelectorAll('[data-rule-note]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const rule=rules.find(r=>r.name===b.dataset.ruleNote);if(!rule)return;const layer=scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'rule-card',name:rule.name,category:rule.category||'Regla',source:rule.source||'Manual del Jugador 2024',description:rule.description||'',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;refreshSceneCanvas();persist();toast('Regla colocada en la escena.')});
 };
 ['rulesSearch','rulesCategory','rulesSource','rulesLetter','rulesPageMin','rulesPageMax'].forEach(id=>$('#'+id).addEventListener(id==='rulesSearch'?'input':'change',render));
 $('#rulesOpenAll').onclick=()=>{openAll=!openAll;$('#rulesOpenAll').textContent=openAll?'Cerrar todas':'Abrir todas';render()};
 render();
}


function encounterBudget(level,size,diff){return window.DMEncounterRules.ENCOUNTER_BUDGETS[level][diff]*size}
function formatMonsterStatBlock(raw,monsterName=''){
 const lines=String(raw||'').replace(/\r/g,'').split('\n').map(line=>line.trim()).filter(Boolean);
 const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // El nombre ya está en el encabezado de la ficha: no repetirlo dentro del stat block.
 if(lines.length&&monsterName&&lines[0].toLocaleLowerCase('en')===String(monsterName).trim().toLocaleLowerCase('en'))lines.shift();
 const sections=new Set(['TRAITS','ACTIONS','BONUS ACTIONS','REACTIONS','LEGENDARY ACTIONS','MYTHIC ACTIONS']);
 const statLabels=/^(AC|Initiative|HP|Speed|STR|DEX|CON|INT|WIS|CHA|Saving Throws|Skills|Resistances|Immunities|Condition Immunities|Gear|Senses|Passive Perception|Languages|CR|Environment|Treasure)\b/;
 const actionHeading=value=>{
  const match=String(value||'').match(/^([A-Z][^.!?]{1,55}\.)\s+(.+)$/);
  if(!match)return null;
  const title=match[1].slice(0,-1).trim();
  if(/^(Failure|Success|Hit|Miss|Damage|D20 Test|Terrain)\b/i.test(title))return null;
  if(/:/.test(title)||/,/.test(title.replace(/\([^)]*\)/g,'')))return null;
  if(/^(The|A|An|Each|While|When|If|At|After|Before|Until|Once|As|On|In|For|From|With|Without|This|These|Those|It|Its)\b/.test(title))return null;
  if(/\blevel\s+\d+\s+version\b/i.test(title))return null;
  const bare=title.replace(/\([^)]*\)/g,' ').trim();
  const words=bare.match(/[A-Za-zÀ-ÿ]+(?:['’][A-Za-zÀ-ÿ]+)?/g)||[];
  const connectors=new Set(['of','the','and','or','in','on','to','a','an','with','for','from','by','at','per','into','as']);
  if(!words.length||words.some((word,index)=>index>0&&!connectors.has(word.toLowerCase())&&!(word[0]===word[0].toUpperCase()&&word.slice(1)===word.slice(1).toLowerCase())))return null;
  return match;
 };
 const output=[];
 let inSection=false,pending=[],pendingAction=false;
 const flush=()=>{
  if(!pending.length)return;
  const text=pending.join(' ');
  if(pendingAction){
   const action=actionHeading(text);
   output.push('<p class="monster-statblock-action">'+(action?'<strong>'+escapeHtml(action[1])+'</strong>'+(action[2]?' '+escapeHtml(action[2]):''):escapeHtml(text))+'</p>');
  }else output.push('<p class="monster-statblock-text">'+escapeHtml(text)+'</p>');
  pending=[];pendingAction=false;
 };
 for(let index=0;index<lines.length;index++){
  const line=lines[index];
  if(sections.has(line.toUpperCase())){
   flush();inSection=true;output.push('<h4 class="monster-statblock-section">'+escapeHtml(line)+'</h4>');continue;
  }
  if(!inSection){
   flush();
   if(index===0)output.push('<div class="monster-statblock-profile">'+escapeHtml(line)+'</div>');
   else output.push('<div class="monster-statblock-line">'+escapeHtml(line)+'</div>');
   continue;
  }
  if(statLabels.test(line)){flush();output.push('<div class="monster-statblock-line">'+escapeHtml(line)+'</div>');continue;}
  const next=lines[index+1]||'';
  if(/^[A-Z][^.!?]{1,55}\.$/.test(line)&&next){
   const combined=line+' '+next;
   if(actionHeading(combined)){flush();pending=[combined];pendingAction=true;index++;continue;}
  }
  if(actionHeading(line)){
   flush();pending=[line];pendingAction=true;
  }else pending.push(line);
 }
 flush();
 return '<div class="monster-statblock">'+output.join('')+'</div>';
}function initBestiaryModule(){
 const box=$('#moduleBody');
 (async()=>{
  try{DM_TOOL_DATA.monsters ||= await loadToolJson('./src/tools-data/monsters.json')}catch(e){$('#bestiaryCount').textContent='No se pudo cargar el bestiario.';return}
  const R=window.DMEncounterRules;
  const monsters=DM_TOOL_DATA.monsters.map(monster=>{
   const first=String(monster.statBlock||'').split(/\r?\n/)[0],m=first.match(/^(Tiny|Small|Medium|Large|Huge|Gargantuan)\s+([^,]+)/i);
   return {monster,cr:R.crValue(monster),xp:R.monsterXp(monster),ac:Number((monster.statBlock||'').match(/\bAC\s+(\d+)/i)?.[1]||0),hp:Number((monster.statBlock||'').match(/\bHP\s+(\d+)/i)?.[1]||0),size:m?m[1]:'',type:m?m[2]:''};
  }).sort((a,b)=>R.numericCr(a.cr)-R.numericCr(b.cr)||a.monster.name.localeCompare(b.monster.name,'es'));
  const unique=(key)=>[...new Set(monsters.map(x=>x[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
  const fill=(id,label,values)=>$('#'+id).innerHTML='<option value="">'+label+'</option>'+values.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('');
  fill('bestiaryCr','Todos los VD',[...new Set(monsters.map(x=>x.cr))].sort((a,b)=>R.numericCr(a)-R.numericCr(b)));
  fill('bestiaryGroup','Todos los grupos',[...new Set(monsters.map(x=>x.monster.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es')));
  fill('bestiarySize','Todos los tamaños',unique('size'));
  fill('bestiaryType','Todos los tipos',unique('type'));
  let filteredMonsters=[];
  const ids=['bestiarySearch','bestiaryCr','bestiaryGroup','bestiarySize','bestiaryType'];
  const renderBestiary=()=>{
   const val=id=>$('#'+id).value,q=val('bestiarySearch').trim().toLocaleLowerCase('es'),cr=val('bestiaryCr'),group=val('bestiaryGroup'),size=val('bestiarySize'),type=val('bestiaryType');
   if(!ids.some(id=>val(id).trim()!=='')){filteredMonsters=[];$('#bestiaryCount').textContent=monsters.length+' criaturas disponibles';$('#bestiaryResults').innerHTML='<p class="tool-empty">Aplica al menos un filtro para consultar criaturas.</p>';return}
   const list=monsters.filter(x=>(!q||(x.monster.name+' '+x.monster.group+' '+x.monster.description+' '+x.type).toLocaleLowerCase('es').includes(q))&&(!cr||x.cr===cr)&&(!group||x.monster.group===group)&&(!size||x.size===size)&&(!type||x.type===type));
   filteredMonsters=list;$('#bestiaryCount').textContent=list.length+' de '+monsters.length+' criaturas';
   $('#bestiaryResults').innerHTML=list.slice(0,160).map((x,i)=>'<details class="bestiary-entry"><summary><span><b>'+esc(x.monster.name)+'</b><small>'+esc(x.size+' '+x.type)+' · VD '+esc(x.cr)+' · '+x.xp.toLocaleString('es-CL')+' PX · CA '+(x.ac||'—')+' · PG '+(x.hp||'—')+'</small></span><span class="bestiary-actions"><button class="module-btn bestiary-token" data-bestiary-token="'+i+'" type="button">Añadir token</button><button class="module-btn bestiary-statblock" data-bestiary-statblock="'+i+'" type="button">Statblock</button></span></summary><div class="bestiary-description">'+(x.monster.description?'<p>'+esc(x.monster.description)+'</p>':'')+formatMonsterStatBlock(x.monster.statBlock||'No stat block available.',x.monster.name)+'</div></details>').join('')||'<p>No hay criaturas que coincidan con esos filtros.</p>';
   $('#bestiaryResults').querySelectorAll('[data-bestiary-token]').forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const item=filteredMonsters[+b.dataset.bestiaryToken];if(!item)return;const layer=scene().layers.find(x=>x.kind==='Tokens')||scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'token',name:item.monster.name,hp:item.hp,maxHp:item.hp,ac:item.ac,foe:true,x:Math.round((v.x+(Math.random()-.5)*300)/50)*50,y:Math.round((v.y+(Math.random()-.5)*250)/50)*50});layer.visible=true;render();persist();toast(item.monster.name+' añadido a la escena.')});
  };
  $('#bestiaryResults').addEventListener('click',ev=>{const b=ev.target.closest('[data-bestiary-statblock]');if(!b)return;ev.preventDefault();ev.stopPropagation();const x=filteredMonsters[+b.dataset.bestiaryStatblock];if(!x)return;const layer=scene().layers.find(l=>l.kind==='Tokens')||scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'statblock',name:x.monster.name,cr:x.cr,x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50,statBlock:x.monster.statBlock||x.monster.description||''});layer.visible=true;refreshSceneCanvas();persist();toast('Statblock de '+x.monster.name+' añadido a la escena.')});
  ids.forEach(id=>$('#'+id).addEventListener(id==='bestiarySearch'?'input':'change',renderBestiary));
  renderBestiary();
 })();
}

function initInitiativeModule(){
 const data=scene();data.initiativeParticipants ||= [];data.initiativeRound ||= 1;data.initiativeTurn ||= 0;const activeInitiativeId=data.initiativeParticipants[data.initiativeTurn]?.id;data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=Math.max(0,data.initiativeParticipants.findIndex(p=>p.id===activeInitiativeId));
 const source=$('#initiativeSource'),list=$('#initiativeList');
 const candidates=[];
 (window.dmStationCharacters||[]).forEach(ch=>candidates.push({key:'character:'+ch.id,label:'Personaje · '+ch.name,participant:{id:'character:'+ch.id,name:ch.name,initiative:readInitiativeNumber(ch.initiative),kind:'character',characterId:ch.id}}));
 data.layers.forEach((layer,li)=>(layer.items||[]).forEach((item,ii)=>{
  if(item.type!=='token'&&item.type!=='character-card')return;
  const id=item._initiativeId||(item._initiativeId='scene:'+li+':'+ii+':'+Date.now());
  const key='token:'+id;
  candidates.push({key,label:'Token · '+(item.name||'Sin nombre')+' ('+layer.name+')',participant:{id:key,name:item.name||'Token',initiative:readInitiativeNumber(item.initiative),kind:'token',layerIndex:li,itemIndex:ii,sceneItemId:id}});
 }));
 source.innerHTML='<option value="">Seleccionar participante…</option>'+candidates.map(c=>{const used=data.initiativeParticipants.some(p=>p.id===c.participant.id);return '<option value="'+esc(c.key)+'" '+(used?'disabled':'')+'>'+esc(c.label)+(used?' · En iniciativa':'')+'</option>'}).join('');
 const renderInitiative=()=>{
  const participants=data.initiativeParticipants;
  $('#initiativeCount').textContent=participants.length+' participante'+(participants.length===1?'':'s');
  $('#initiativeRound').textContent='Ronda '+data.initiativeRound;
  list.innerHTML=participants.length?participants.map((p,i)=>'<div class="initiative-entry '+(i===data.initiativeTurn?'initiative-active':'')+'"><span class="initiative-position">'+(i+1)+'</span><span class="initiative-name">'+esc(p.name)+'<small>'+(p.kind==='character'?'Personaje':'Token')+'</small></span><label class="initiative-score">Iniciativa<input type="number" step="1" value="'+Number(p.initiative||0)+'" data-initiative-value="'+esc(p.id)+'"></label><button class="module-btn initiative-remove" type="button" data-initiative-remove="'+esc(p.id)+'" aria-label="Quitar '+esc(p.name)+'">×</button></div>').join(''):'<p>Aún no hay participantes. Selecciona un personaje o token para añadirlo.</p>';
  list.querySelectorAll('[data-initiative-value]').forEach(input=>input.onchange=()=>{const p=participants.find(x=>x.id===input.dataset.initiativeValue);if(p){const activeId=participants[data.initiativeTurn]?.id;p.initiative=Number(input.value)||0;participants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=Math.max(0,participants.findIndex(x=>x.id===activeId));persist();renderInitiative()}});
  list.querySelectorAll('[data-initiative-remove]').forEach(button=>button.onclick=()=>{data.initiativeParticipants=data.initiativeParticipants.filter(p=>p.id!==button.dataset.initiativeRemove);data.initiativeTurn=Math.min(data.initiativeTurn,Math.max(0,data.initiativeParticipants.length-1));persist();renderInitiative();refreshSources()});
 };
 const refreshSources=()=>{
  const current=source.value;
  source.innerHTML='<option value="">Seleccionar participante…</option>'+candidates.map(c=>{const used=data.initiativeParticipants.some(p=>p.id===c.participant.id);return '<option value="'+esc(c.key)+'" '+(used?'disabled':'')+'>'+esc(c.label)+(used?' · En iniciativa':'')+'</option>'}).join('');
  if(candidates.some(c=>c.key===current&&!data.initiativeParticipants.some(p=>p.id===c.participant.id)))source.value=current;
 };
 $('#initiativeAdd').onclick=()=>{
  const candidate=candidates.find(c=>c.key===source.value);if(!candidate)return toast('Selecciona un personaje o token.');
  if(data.initiativeParticipants.some(p=>p.id===candidate.participant.id))return toast('Ese participante ya está en iniciativa.');
  data.initiativeParticipants.push({...candidate.participant});data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=0;persist();refreshSources();renderInitiative();
 };
 $('#initiativeSort').onclick=()=>{data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=0;persist();renderInitiative();toast('Iniciativa ordenada de mayor a menor.')};
 $('#initiativeNext').onclick=()=>{if(!data.initiativeParticipants.length)return;if(data.initiativeTurn>=data.initiativeParticipants.length-1){data.initiativeTurn=0;data.initiativeRound++}else data.initiativeTurn++;persist();renderInitiative()};
 function readInitiativeNumber(value){const m=String(value??'').replace(/−/g,'-').match(/[+-]?\d+/);return m?Number(m[0]):0}
 renderInitiative();refreshSources();
}
function initEncounterModule(){
 const box=$('#moduleBody');
 box.innerHTML='<div class="encounter-tool"><p>Compra monstruos con un presupuesto estricto de PX. El generador utiliza las plantillas del creador original.</p><div class="encounter-config-grid"><label>Nivel del grupo<select id="encLevel" class="module-input">'+Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'" '+(i===2?'selected':'')+'>Nivel '+(i+1)+'</option>').join('')+'</select></label><label>Personajes<input id="encParty" class="module-input" type="number" min="1" max="12" value="4"></label><label>Dificultad<select id="encDifficulty" class="module-input"><option value="easy">Fácil</option><option value="normal" selected>Normal</option><option value="hard">Difícil</option></select></label></div><div id="encBudget" class="encounter-budget"></div><section class="encounter-random"><label>Plantilla<select id="encTemplate" class="module-input"><option value="any">Combinar plantillas</option><option value="solo">Jefe individual</option><option value="boss_minions">Jefe con secuaces</option><option value="duo">Dúo</option><option value="trio">Trío</option><option value="horde">Horda</option></select></label><button class="module-btn primary" id="encGenerate">Generar 3 alternativas</button><div id="encGenerated"></div></section><div class="encounter-catalog-head"><b>Catálogo de monstruos</b><input id="encSearch" class="module-input" placeholder="Buscar monstruo…"><select id="encCr" class="module-input"><option value="">Todos los VD</option></select></div><div id="encMonsterList" class="enc-monster-list"></div><section class="encounter-selection"><div class="encounter-selection-head"><b>Encuentro construido</b><button class="module-btn" id="encClear">Vaciar</button></div><div id="encSelected"></div><div class="encounter-selection-actions"><button class="module-btn primary" id="encSave">Guardar encuentro</button><button class="module-btn" id="encPlace">Colocar tokens en escena</button></div><div id="encSaved"></div></section></div>';
 (async()=>{
  try{DM_TOOL_DATA.monsters ||= await loadToolJson('./src/tools-data/monsters.json')}catch(e){$('#encMonsterList').textContent='No se pudo cargar el bestiario.';return}
  const R=window.DMEncounterRules, monsters=DM_TOOL_DATA.monsters.map(monster=>({monster,cr:R.crValue(monster),xp:R.monsterXp(monster)})).filter(x=>x.xp>0).sort((a,b)=>R.numericCr(a.cr)-R.numericCr(b.cr)||a.monster.name.localeCompare(b.monster.name,'es'));
  let selected=[],generated=[],saved=scene().encounters||[];
  const budget=()=>encounterBudget(+$('#encLevel').value,Math.max(1,+$('#encParty').value||1),$('#encDifficulty').value);
  const spent=()=>selected.reduce((n,x)=>n+R.monsterXp(x.monster)*x.quantity,0);
  const renderBudget=()=>{$('#encBudget').innerHTML='<b>Presupuesto: '+budget().toLocaleString('es-CL')+' PX</b><small>Gastados: '+spent().toLocaleString('es-CL')+' · Restantes: '+(budget()-spent()).toLocaleString('es-CL')+' · Criaturas: '+selected.reduce((n,x)=>n+x.quantity,0)+'</small><div class="enc-budget-track"><i style="width:'+Math.min(100,spent()/budget()*100)+'%"></i></div>'};
  const renderSelected=()=>{$('#encSelected').innerHTML=selected.length?selected.map(x=>'<div class="enc-selected-row"><span><b>'+esc(x.monster.name)+'</b><small>VD '+R.crValue(x.monster)+' · '+R.monsterXp(x.monster).toLocaleString('es-CL')+' PX c/u</small></span><button class="module-btn" data-dec="'+esc(x.monster.name)+'">−</button><b>'+x.quantity+'</b><button class="module-btn" data-inc="'+esc(x.monster.name)+'">＋</button><button class="module-btn" data-remove="'+esc(x.monster.name)+'">×</button></div>').join(''):'<p>Añade monstruos desde el catálogo o genera una composición.</p>';$('#encSelected').querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));$('#encSelected').querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));$('#encSelected').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{selected=selected.filter(x=>x.monster.name!==b.dataset.remove);refresh()});renderBudget()};
  const renderSaved=()=>{$('#encSaved').innerHTML=saved.length?'<h4>Encuentros guardados</h4>'+saved.map((e,i)=>'<div class="module-row"><span><b>'+esc(e.name)+'</b><small>'+e.creatures+' criaturas · '+e.spent.toLocaleString('es-CL')+' PX</small></span><button class="module-btn" data-load-saved="'+i+'">Cargar</button><button class="module-btn" data-use-saved="'+i+'">Escena</button><button class="module-btn" data-del-saved="'+i+'">×</button></div>').join(''):'<p>No hay encuentros guardados en esta campaña.</p>';$('#encSaved').querySelectorAll('[data-load-saved]').forEach(b=>b.onclick=()=>{selected=saved[+b.dataset.loadSaved].items;refresh()});$('#encSaved').querySelectorAll('[data-use-saved]').forEach(b=>b.onclick=()=>placeEncounter(saved[+b.dataset.useSaved]));$('#encSaved').querySelectorAll('[data-del-saved]').forEach(b=>b.onclick=()=>{saved.splice(+b.dataset.delSaved,1);scene().encounters=saved;persist();renderSaved()})};
  const renderCatalog=()=>{const q=$('#encSearch').value.toLocaleLowerCase('es'),cr=$('#encCr').value,list=monsters.filter(x=>(!q||x.monster.name.toLocaleLowerCase('es').includes(q))&&(!cr||x.cr===cr));$('#encMonsterList').innerHTML=list.slice(0,100).map(x=>'<div class="enc-monster-row"><span><b>'+esc(x.monster.name)+'</b><small>VD '+x.cr+' · '+x.xp.toLocaleString('es-CL')+' PX</small></span><button class="module-btn" data-add-monster="'+esc(x.monster.name)+'">＋</button></div>').join('')||'<p>No hay resultados.</p>';$('#encMonsterList').querySelectorAll('[data-add-monster]').forEach(b=>b.onclick=()=>{const item=monsters.find(x=>x.monster.name===b.dataset.addMonster);if(!item)return;if(!R.canPurchase(spent(),item.xp,budget())){toast('La compra supera el presupuesto disponible.');return}const found=selected.find(x=>x.monster.name===item.monster.name);if(found)found.quantity++;else selected.push({monster:item.monster,quantity:1});refresh()})};
  const changeQty=(name,delta)=>{const x=selected.find(x=>x.monster.name===name);if(!x)return;if(delta>0&&!R.canPurchase(spent(),R.monsterXp(x.monster),budget())){toast('La cantidad supera el presupuesto.');return}x.quantity+=delta;if(x.quantity<=0)selected=selected.filter(y=>y!==x);refresh()};
  const refresh=()=>{renderSelected();renderCatalog()};
  const addGenerated=enc=>{selected=enc.items.map(x=>({...x}));refresh();toast('Composición cargada en el constructor.')};
  const generate=()=>{generated=[];const ids=$('#encTemplate').value==='any'?['solo','boss_minions','duo','trio','horde']:[$('#encTemplate').value];const seen=new Set();for(let attempt=0;generated.length<3&&attempt<100;attempt++){const template=ids[attempt%ids.length],candidate=R.createEncounterFromTemplate(monsters,budget(),template).encounter;if(candidate&&!seen.has(candidate.key)){seen.add(candidate.key);generated.push(candidate)}}$('#encGenerated').innerHTML=generated.map((e,i)=>'<article class="enc-generated-card"><b>Alternativa '+(i+1)+' · '+R.ENCOUNTER_TEMPLATES[e.template].label+'</b><small>'+e.creatures+' criaturas · '+e.spent.toLocaleString('es-CL')+' / '+budget().toLocaleString('es-CL')+' PX ('+(e.spent/budget()*100).toFixed(1)+' %)</small><p>'+e.items.map(x=>esc(x.monster.name)+(x.quantity>1?' × '+x.quantity:'')).join(' · ')+'</p><button class="module-btn primary" data-use-generated="'+i+'">Usar encuentro</button><button class="module-btn" data-place-generated="'+i+'">Colocar tokens en escena</button></article>').join('')||'<p>No se encontraron composiciones válidas para ese presupuesto y plantilla.</p>';$('#encGenerated').querySelectorAll('[data-use-generated]').forEach(b=>b.onclick=()=>addGenerated(generated[+b.dataset.useGenerated]));$('#encGenerated').querySelectorAll('[data-place-generated]').forEach(b=>b.onclick=()=>placeEncounter(generated[+b.dataset.placeGenerated]))};
  const placeEncounter=enc=>{const layer=scene().layers.find(x=>x.kind==='Tokens')||scene().layers[selectedLayer]||scene().layers[0];enc.items.forEach(x=>{for(let i=0;i<x.quantity;i++){const hp=Number((x.monster.statBlock||'').match(/HP\s+(\d+)/i)?.[1]||0),ac=Number((x.monster.statBlock||'').match(/AC\s+(\d+)/i)?.[1]||10);const v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'token',name:x.monster.name,hp,maxHp:hp,ac,foe:true,x:Math.round((v.x+(Math.random()-.5)*350)/50)*50,y:Math.round((v.y+(Math.random()-.5)*250)/50)*50})}});layer.visible=true;render();persist();toast('Encuentro añadido a la escena.')};
  $('#encSave').onclick=()=>{if(!selected.length)return toast('El encuentro está vacío.');const name=prompt('Nombre del encuentro','Encuentro '+(saved.length+1));if(!name?.trim())return;const entry={id:'enc-'+Date.now(),name:name.trim(),items:selected.map(x=>({...x})),spent:spent(),creatures:selected.reduce((n,x)=>n+x.quantity,0),template:$('#encTemplate').value};saved.push(entry);scene().encounters=saved;persist();renderSaved();toast('Encuentro guardado en esta escena.')};
  $('#encClear').onclick=()=>{selected=[];refresh()};$('#encPlace').onclick=()=>{if(!selected.length)return toast('El encuentro está vacío.');placeEncounter({items:selected})};$('#encGenerate').onclick=generate;
  ['encLevel','encParty','encDifficulty'].forEach(id=>$('#'+id).addEventListener('change',()=>{renderBudget();renderCatalog()}));$('#encSearch').oninput=renderCatalog;
  const crs=[...new Set(monsters.map(x=>x.cr))].sort((a,b)=>R.numericCr(a)-R.numericCr(b));$('#encCr').innerHTML='<option value="">Todos los VD</option>'+crs.map(x=>'<option>'+x+'</option>').join('');$('#encCr').onchange=renderCatalog;
  renderBudget();renderCatalog();renderSelected();renderSaved();
 })();
}
let sceneClipboard=[];
let contextMenuObject=null,contextMenuWorld={x:2000,y:1500},contextMenuPanelTarget=null;
function sceneWorldPoint(clientX,clientY){const st=$('#stage'),v=scene().viewport||{x:2000,y:1500,zoom:1},r=st.getBoundingClientRect(),z=v.zoom||1;return{x:Math.round((v.x+(clientX-r.left-st.clientWidth/2)/z)/50)*50,y:Math.round((v.y+(clientY-r.top-st.clientHeight/2)/z)/50)*50}}
function closeSceneContextMenu(){const m=$('#sceneContextMenu');if(m)m.style.display='none';contextMenuObject=null;contextMenuPanelTarget=null}
function showSceneContextMenu(e){
 e.preventDefault();const stage=$('#stage'),m=$('#sceneContextMenu');if(!m)return;
 // Resolver el objeto directamente bajo el puntero: el evento puede llegar desde una capa/fondo contenedor.
 const hit=document.elementFromPoint(e.clientX,e.clientY),target=hit?.closest('[data-object]')||[...($('#sceneElements')?.querySelectorAll('[data-object]')||[])].filter(el=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom}).sort((a,b)=>a.getBoundingClientRect().width*a.getBoundingClientRect().height-b.getBoundingClientRect().width*b.getBoundingClientRect().height)[0],background=(hit?.closest('[data-background]')||e.target.closest('[data-background]'))&&getComputedStyle($('#stageBackground')).backgroundImage!=='none'?$('#stageBackground'):null;
 contextMenuObject=target?.dataset.object||(background?'background':null);if(background&&!target)background.classList.add('background-selected');contextMenuWorld=sceneWorldPoint(e.clientX,e.clientY);
 const parts=contextMenuObject&&contextMenuObject!=='background'?contextMenuObject.split(':').map(Number):null,item=parts?scene().layers[parts[0]]?.items[parts[1]]:null;
 const canCopy=!!item;const hasTokens=scene().layers.some(l=>l.visible&&(l.items||[]).some(x=>x.type==='token'));
 let content='';
 if(contextMenuObject==='background')content='<div class="menu-caption">Fondo de escena</div><button data-scene-action="scale">Escalar proporcionalmente</button><button data-scene-action="background-reset">Restablecer posición y tamaño</button>';
 else if(item)content='<div class="menu-caption">'+esc(item.name||({note:'Nota',token:'Token','character-card':'Mini ficha',statblock:'Statblock',image:'Imagen',map:'Map','rule-card':'Regla'}[item.type]||'Objeto'))+'</div><button data-scene-action="delete">Eliminar</button><button data-scene-action="copy">Copiar este objeto</button><button data-scene-action="scale">Escalar proporcionalmente</button>'+(item.type==='map'?'<button data-scene-action="edit-map">Editar mapa y cuadrícula</button>':'')+(item.characterId?'<button data-scene-action="open-character">Abrir ficha completa</button><button data-scene-action="toggle-view">Cambiar a '+(item.type==='token'?'mini ficha':'token')+'</button><button data-scene-action="character-trait-note">Colocar rasgo en la escena</button>':'');
 else content='<div class="menu-caption">Crear en esta posición</div><button data-scene-action="import-map">＋ Importar imagen como Map</button><button data-scene-action="note">＋ Nueva nota</button><button data-scene-action="token">＋ Token de personaje</button><button data-scene-action="beast">＋ Token de criatura</button>';
 m.innerHTML=content+'<div class="menu-separator"></div><button data-scene-action="copy-layer" '+(!hasTokens?'disabled':'')+'>Copiar todos los tokens visibles de la escena</button><button data-scene-action="paste" '+(!sceneClipboard.length?'disabled':'')+'>Pegar'+(sceneClipboard.length?' ('+sceneClipboard.length+')':'')+'</button>';
 m.style.display='block';const w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(6,Math.min(innerWidth-w-6,e.clientX))+'px';m.style.top=Math.max(6,Math.min(innerHeight-h-6,e.clientY))+'px';
}
function getMapsLayerIndex(targetScene){const layers=targetScene.layers||(targetScene.layers=[]);let index=layers.findIndex(l=>/^(maps|fondo)$/i.test(String(l.name||'').trim())||/^(maps|fondo)$/i.test(String(l.kind||'').trim()));if(index<0){index=layers.length;layers.push({name:'Maps',kind:'Maps',visible:true,items:[]})}const layer=layers[index];layer.name='Maps';layer.kind='Maps';layer.visible=true;layer.items=layer.items||[];return index;}
function openMapEditor({dataUrl,name='Mapa',layerIndex=selectedLayer,position=null,itemRef=null}){
 const existing=itemRef?scene().layers[itemRef.layer]?.items[itemRef.item]:null,source=existing?.sourceDataUrl||existing?.dataUrl||dataUrl;
 if(!source){toast('No se encontró la imagen del mapa.');return}
 closeSceneContextMenu();
 const overlay=document.createElement('section');overlay.className='map-editor-screen';
 const cfg=JSON.parse(JSON.stringify(existing?.gridSettings||{size:50,color:'#ffffff',thickness:1,opacity:55,offsetX:0,offsetY:0,enabled:true}));
 overlay.innerHTML='<div class="map-editor-preview"><div class="map-editor-image"><img id="mapEditorImage" alt="Vista previa del mapa"><div id="mapEditorGrid"></div></div></div><aside class="map-editor-panel"><h2>Preparar mapa</h2><p>Configura la cuadrícula antes de incorporar el mapa a la escena. Se conserva como una capa vectorial editable.</p><label>Nombre del mapa<input id="mapEditorName" type="text" maxlength="100"></label><label>Tamaño de celda (px)<input id="mapGridSize" type="number" min="1" step="1"></label><div class="map-editor-row"><label>Color<input id="mapGridColor" type="color"></label><label>Grosor (px)<input id="mapGridThickness" type="number" min="0.1" max="30" step="0.1"></label></div><label>Opacidad <output id="mapGridOpacityValue"></output><input id="mapGridOpacity" type="range" min="0" max="100" step="1"></label><div class="map-editor-row"><label>Desplazamiento X<input id="mapGridOffsetX" type="number" step="1"></label><label>Desplazamiento Y<input id="mapGridOffsetY" type="number" step="1"></label></div><label style="display:flex;align-items:center;gap:8px"><input id="mapGridEnabled" type="checkbox" style="width:auto"> Mostrar cuadrícula</label><div class="map-editor-actions"><button type="button" id="mapEditorCancel">Cancelar</button><button type="button" class="primary" id="mapEditorSave">Guardar mapa</button></div></aside>';
 document.body.appendChild(overlay);const $m=id=>overlay.querySelector('#'+id),img=$m('mapEditorImage'),grid=$m('mapEditorGrid'),nameInput=$m('mapEditorName');
 nameInput.value=existing?.name||name.replace(/\\.[^.]+$/,'');$m('mapGridSize').value=cfg.size||50;$m('mapGridColor').value=cfg.color||'#ffffff';$m('mapGridThickness').value=cfg.thickness??1;$m('mapGridOpacity').value=cfg.opacity??55;$m('mapGridOffsetX').value=cfg.offsetX||0;$m('mapGridOffsetY').value=cfg.offsetY||0;$m('mapGridEnabled').checked=cfg.enabled!==false;
 const read=()=>{cfg.size=Math.max(1,Number($m('mapGridSize').value)||50);cfg.color=$m('mapGridColor').value;cfg.thickness=Math.max(.1,Number($m('mapGridThickness').value)||1);cfg.opacity=Math.max(0,Math.min(100,Number($m('mapGridOpacity').value)||0));cfg.offsetX=Number($m('mapGridOffsetX').value)||0;cfg.offsetY=Number($m('mapGridOffsetY').value)||0;cfg.enabled=$m('mapGridEnabled').checked;$m('mapGridOpacityValue').textContent=cfg.opacity+'%';if(img.naturalWidth&&img.naturalHeight)grid.innerHTML=buildMapGridSvg(img.naturalWidth,img.naturalHeight,cfg)};
 ['mapGridSize','mapGridColor','mapGridThickness','mapGridOpacity','mapGridOffsetX','mapGridOffsetY','mapGridEnabled'].forEach(id=>$m(id).addEventListener('input',read));img.onload=read;img.onerror=()=>toast('No se pudo mostrar la imagen del mapa.');img.src=source;
 const close=()=>overlay.remove();$m('mapEditorCancel').onclick=close;
 $m('mapEditorSave').onclick=()=>{if(!img.naturalWidth||!img.naturalHeight){toast('Espera a que termine de cargar la imagen.');return}read();const mapData={type:'map',name:nameInput.value.trim()||'Mapa',sourceDataUrl:source,imageWidth:img.naturalWidth,imageHeight:img.naturalHeight,width:existing?existing.width:img.naturalWidth,scale:existing?.scale||1,gridSettings:cfg,gridSvg:buildMapGridSvg(img.naturalWidth,img.naturalHeight,cfg),x:existing?.x??position?.x??(scene().viewport?.x||2000),y:existing?.y??position?.y??(scene().viewport?.y||1500)};if(itemRef){Object.assign(scene().layers[itemRef.layer].items[itemRef.item],mapData);selectedLayer=itemRef.layer;selectedItem={layer:itemRef.layer,item:itemRef.item}}else{const targetLayerIndex=getMapsLayerIndex(scene()),layer=scene().layers[targetLayerIndex];layer.items.push(mapData);selectedLayer=targetLayerIndex;selectedItem={layer:targetLayerIndex,item:layer.items.length-1}}close();render();persist();toast(itemRef?'Mapa actualizado.':'Mapa importado.')};
}
function handleSceneContextAction(action){
 const panelTarget=contextMenuPanelTarget;
 if(action==='delete'&&panelTarget?.type==='folder'){const index=state.folders.findIndex(f=>f.id===panelTarget.id),target=state.folders[index];if(target){if(state.folders.length<=1){toast('No puedes eliminar la única carpeta.');closeSceneContextMenu();return;}const count=state.scenes.filter(sc=>sc.folderId===target.id).length;if(confirm('¿Eliminar la carpeta «'+target.name+'» y sus '+count+' escena(s)? La biblioteca de personajes de la campaña se conservará. Esta acción no se puede deshacer.')){state.scenes=state.scenes.filter(sc=>sc.folderId!==target.id);state.folders.splice(index,1);if(!state.scenes.length){const keep=state.folders[0];const fresh=JSON.parse(JSON.stringify(starter.scenes[0]));fresh.id='scene-'+Date.now();fresh.folderId=keep.id;state.scenes.push(fresh);keep.sceneIds=[fresh.id];}else state.folders.forEach(f=>f.sceneIds=state.scenes.filter(sc=>sc.folderId===f.id).map(sc=>sc.id));state.activeScene=Math.max(0,Math.min(state.activeScene,state.scenes.length-1));state.activeFolderId=scene().folderId;selectedLayer=0;selectedItem=null;render();persist();activateFolderMusic();toast('Carpeta eliminada.');}}closeSceneContextMenu();return;}
 if(action==='delete'&&panelTarget?.type==='scene'){const index=panelTarget.index,target=state.scenes[index];if(target){if(state.scenes.length<=1){toast('No puedes eliminar la única escena de la campaña.');closeSceneContextMenu();return;}if(confirm('¿Eliminar la escena «'+target.name+'»? Los personajes de la campaña se conservarán.')){state.scenes.splice(index,1);state.folders.forEach(f=>f.sceneIds=(f.sceneIds||[]).filter(id=>id!==target.id));if(state.activeScene===index)state.activeScene=Math.min(index,state.scenes.length-1);else if(state.activeScene>index)state.activeScene--;state.activeFolderId=scene().folderId;selectedLayer=0;selectedItem=null;render();persist();activateFolderMusic();toast('Escena eliminada.');}}closeSceneContextMenu();return;}
 const pos=contextMenuWorld,isBackground=contextMenuObject==='background',ref=contextMenuObject&&!isBackground?contextMenuObject.split(':').map(Number):null,source=ref?scene().layers[ref[0]]?.items[ref[1]]:null;
 if(action==='scale'&&source){closeSceneContextMenu();if(typeof window.activateObjectScaleMode==='function')window.activateObjectScaleMode(ref.join(':'));else toast('No se pudo iniciar el modo de escalado. Recarga la página.');return}if(action==='scale'&&isBackground){const current=scene().backgroundScale||1,raw=prompt('Escala proporcional en porcentaje (100 = tamaño actual).',String(Math.round(current*100)));if(raw!==null){const pct=Number(raw);if(Number.isFinite(pct)&&pct>=10&&pct<=1000){scene().backgroundScale=pct/100;render();persist();toast('Tamaño proporcional actualizado.')}else toast('Introduce un valor entre 10 y 1000.')}}
 if(action==='grid-size'&&source?.type==='map'){const cfg=source.gridSettings||(source.gridSettings={size:50,color:'#ffffff'});if(cfg){const raw=prompt('Tamaño de cada cuadro en píxeles del objeto (10 a 300).',String(cfg.size||50));if(raw!==null){const size=Number(raw);if(Number.isFinite(size)&&size>=10&&size<=300){cfg.size=size;render();persist();toast('Tamaño de cuadrícula actualizado.')}else toast('Introduce un tamaño entre 10 y 300.')}}}
 if(action==='background-reset'&&isBackground){scene().backgroundX=0;scene().backgroundY=0;scene().backgroundScale=1;render();persist();toast('Fondo restablecido.')}
 if(action==='character-trait-note'&&source?.characterId){const ch=(window.dmStationCharacters||[]).find(x=>String(x.id)===String(source.characterId)),traits=ch?.traits||[];if(!traits.length)toast('Este personaje no tiene rasgos disponibles para colocar.');else{const labels=traits.map((t,i)=>(i+1)+'. '+t.name+(t.section?' · '+t.section:'')).join('\n'),choice=prompt('Elige un rasgo para colocar en la escena:\n'+labels,'1'),trait=traits[Number(choice)-1];if(trait){const layer=scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'rule-card',name:trait.name,category:'Rasgo de personaje',source:trait.section||ch.className||'Personaje',description:trait.value||trait.description||'',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;refreshSceneCanvas();persist();toast('Rasgo colocado en la escena.')}}}
 if(action==='open-character'&&source?.characterId){$('#characterAppOverlay').classList.remove('hidden');$('#characterAppOverlay').classList.remove('minimized');$('#characterAppOverlay').querySelector('iframe')?.contentWindow.postMessage({type:'dm-station:open-character',id:source.characterId},window.location.origin)}
 if(action==='toggle-view'&&source?.characterId){source.type=source.type==='token'?'character-card':'token';render();persist();toast('Presentación del personaje cambiada.')}
 if(action==='delete'&&source){if(confirm('¿Eliminar este elemento de la escena?')){scene().layers[ref[0]].items.splice(ref[1],1);render();persist()}}
 if(action==='copy'&&source){sceneClipboard=[JSON.parse(JSON.stringify(source))];toast('Objeto copiado.')}
 if(action==='copy-layer'){sceneClipboard=scene().layers.filter(l=>l.visible).flatMap(l=>(l.items||[]).filter(x=>x.type==='token').map(x=>JSON.parse(JSON.stringify(x))));toast(sceneClipboard.length+' tokens copiados.')}
 if(action==='paste'&&sceneClipboard.length){const base=sceneClipboard[0],dx=pos.x-(Number(base.x)||0),dy=pos.y-(Number(base.y)||0),layer=scene().layers[selectedLayer]||scene().layers[0];sceneClipboard.forEach((x,i)=>{const copy=JSON.parse(JSON.stringify(x));copy.x=(Number(copy.x)||0)+dx+i*50;copy.y=(Number(copy.y)||0)+dy+i*50;layer.items.push(copy)});layer.visible=true;render();persist();toast(sceneClipboard.length+' elemento(s) pegado(s).')}
 if(action==='edit-map'&&source?.type==='map'){closeSceneContextMenu();openMapEditor({name:source.name,itemRef:{layer:ref[0],item:ref[1]}});return}
 if(action==='grid-size'&&source?.type==='map'){closeSceneContextMenu();openMapEditor({name:source.name,itemRef:{layer:ref[0],item:ref[1]}});return}
 if(action==='import-map'){const input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=()=>{const file=input.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>openMapEditor({dataUrl:reader.result,name:file.name,layerIndex:selectedLayer,position:pos});reader.onerror=()=>toast('No se pudo leer el archivo.');reader.readAsDataURL(file)};input.click()}
 if(action==='note'){const title=prompt('Título de la nota');if(title?.trim()){const body=prompt('Contenido de la nota','')||'';const l=scene().layers[selectedLayer]||scene().layers[0];l.items.push({type:'note',name:title.trim(),text:body,color:'yellow',x:pos.x,y:pos.y});l.visible=true;render();persist()}}
 if(action==='token'||action==='beast'){const name=prompt(action==='beast'?'Nombre de la criatura':'Nombre del personaje');if(name?.trim()){const l=scene().layers[selectedLayer]||scene().layers[0];l.items.push({type:'token',name:name.trim(),foe:action==='beast',x:pos.x,y:pos.y,hp:0,maxHp:0,tempHp:0,ac:10});l.visible=true;render();persist()}}
 closeSceneContextMenu();
}
function removeSceneObject(el){
 const ref=el.dataset.object||el.dataset.deleteRef;if(!ref)return;const [li,ii]=ref.split(':').map(Number),layer=scene().layers[li];if(!layer||!layer.items[ii])return;
 if(!confirm('¿Eliminar este elemento de la escena?'))return;layer.items.splice(ii,1);if(selectedItem?.layer===li&&selectedItem?.item===ii)selectedItem=null;render();persist();toast('Elemento eliminado.');
}

const modules={
'Archivos':()=>'<p>Archivos vinculados a esta escena. Las imágenes se pueden colocar en el tablero; otros archivos quedan disponibles como referencia.</p><label class="module-btn primary" for="sceneFileInput">＋ Importar archivos</label><input id="sceneFileInput" type="file" multiple accept="image/*,.pdf,.txt,.doc,.docx,.mp3,.ogg,.wav" hidden><div id="sceneFileList"></div>',
'Capas':()=>'<p>Capas internas de edición de la escena actual. La parte superior de la lista es el primer plano.</p><div class="layer-actions"><button id="addLayer">＋ Capa</button><button id="moveLayerUp">↑</button><button id="moveLayerDown">↓</button><button id="deleteLayer">⌫</button></div><div id="layerList"></div>'+scene().layers.slice().reverse().map(l=>'<div class="module-row">'+esc(l.name)+'<small>'+esc(l.kind)+'</small></div>').join(''),
'Personajes':()=>'<p>Elige un personaje guardado para llevarlo a la escena como token o mini ficha. También puedes crear uno nuevo.</p><button class="module-btn primary" id="launchCharacterApp">＋ Crear personaje</button><div id="sceneCharacterList"><p>Cargando personajes…</p></div>',
'Bestiario':()=>'<div class="bestiary-tool"><p>Busca criaturas por nombre, grupo, tamaño, tipo o valor de desafío.</p><input id="bestiarySearch" class="module-input" type="search" placeholder="Nombre, grupo o descripción…"><div class="bestiary-filters spell-filter-grid"><label>Valor de desafío<select id="bestiaryCr" class="module-input"><option value="">Todos los VD</option></select></label><label>Grupo<select id="bestiaryGroup" class="module-input"><option value="">Todos los grupos</option></select></label><label>Tamaño<select id="bestiarySize" class="module-input"><option value="">Todos los tamaños</option></select></label><label>Tipo de criatura<select id="bestiaryType" class="module-input"><option value="">Todos los tipos</option></select></label></div><div id="bestiaryCount" class="tool-count">Cargando bestiario…</div><div id="bestiaryResults" class="bestiary-results"></div></div>',
'Conjuros':()=>'<p>Catálogo de conjuros D&D 2024. Filtra por nivel, escuela, clase, componentes y características del lanzamiento.</p>',
'Reglas':()=>'<div class="rules-tool"><p>Busca reglas por término, categoría, letra o página del manual.</p><div class="rules-toolbar"><label>Buscar regla<input id="rulesSearch" class="module-input" type="search" placeholder="Nombre, término o descripción…"></label><label>Categoría<select id="rulesCategory" class="module-input"><option value="">Todas las categorías</option></select></label><label>Fuente<select id="rulesSource" class="module-input"><option value="">Todas las fuentes</option></select></label><label>Letra inicial<select id="rulesLetter" class="module-input"><option value="">Todas las letras</option></select></label><label>Página desde<input id="rulesPageMin" class="module-input" type="number" min="1" placeholder="Mínima"></label><label>Página hasta<input id="rulesPageMax" class="module-input" type="number" min="1" placeholder="Máxima"></label><div class="rules-toolbar-actions"><span id="rulesCount">1174 entradas disponibles</span><button id="rulesOpenAll" class="module-btn">Abrir todas</button></div></div><nav id="rulesNavigation" class="rules-navigation" aria-label="Navegación alfabética"></nav><div id="rulesList" class="rules-list"></div></div>',
'Encuentros':()=>'<p>Constructor de encuentros por presupuesto de PX y plantillas.</p>',
'Iniciativa':()=>'<div class="initiative-tool"><p>Añade personajes guardados o tokens de la escena. Edita su iniciativa y ordena el turno de mayor a menor.</p><div class="initiative-add-row"><label>Personaje o token<select id="initiativeSource" class="module-input"><option value="">Seleccionar participante…</option></select></label><button id="initiativeAdd" class="module-btn primary" type="button">＋ Añadir</button></div><div class="initiative-toolbar"><button id="initiativeSort" class="module-btn primary" type="button">Ordenar por iniciativa</button><button id="initiativeNext" class="module-btn" type="button">Siguiente turno →</button><span id="initiativeRound" class="tool-count">Ronda 1</span></div><div id="initiativeCount" class="tool-count">Sin participantes</div><div id="initiativeList" class="initiative-list"></div></div>',
'Dados':()=>'<div class="dice-tool"><p>Configura una tirada o escribe una fórmula de D&D.</p><label class="dice-label">Fórmula</label><input id="diceFormula" class="module-input" value="1d20" placeholder="Ej. 2d6+3"><div class="dice-builder"><label>Tipo de tirada<select id="diceKind" class="module-input"><option value="generic">General</option><option value="check">Prueba de característica</option><option value="save">Tirada de salvación</option><option value="attack">Ataque</option><option value="initiative">Iniciativa</option><option value="damage">Daño</option><option value="healing">Curación</option><option value="hit-dice">Dados de golpe</option><option value="death-save">Salvación contra muerte</option><option value="percentile">Percentil</option></select></label><label>Dados<select id="diceCount" class="module-input">'+Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('')+'</select></label><label>Tipo<select id="diceType" class="module-input">'+[4,6,8,10,12,20,100].map(n=>'<option value="'+n+'" '+(n===20?'selected':'')+'>d'+n+'</option>').join('')+'</select></label><label>Modificador<input id="diceMod" class="module-input" type="number" value="0" min="-999" max="999"></label><label>Clase de dificultad (CD)<input id="diceCD" class="module-input" type="number" min="1" max="999" placeholder="Opcional"></label></div><label class="dice-animation-toggle"><input id="diceCritical" type="checkbox"> Daño crítico: duplicar los dados</label><div class="dice-modes"><label><input type="radio" name="diceMode" value="normal" checked> Normal</label><label><input type="radio" name="diceMode" value="advantage"> Ventaja</label><label><input type="radio" name="diceMode" value="disadvantage"> Desventaja</label></div><label class="dice-animation-toggle"><input id="diceAnimation" type="checkbox" checked> Mostrar animación de lanzamiento</label><button id="diceRoll" class="module-btn primary dice-roll"><img class="dice-roll-icon" src="./assets/d20icon.webp" alt="">Lanzar dados</button><div class="dice-log-head"><b>Historial de tiradas</b><button id="diceClear" class="module-btn">Limpiar</button></div><div id="diceLog" class="dice-log" aria-live="polite"></div></div>',
'Notas':()=>'<div class="notes-tool"><p>Notas adhesivas de la escena actual. Se guardan con la escena y puedes moverlas directamente sobre el tablero.</p><div class="notes-create"><input id="noteTitle" class="module-input" placeholder="Título de la nota"><textarea id="noteText" class="module-input" placeholder="Escribe el contenido…" rows="4"></textarea><div class="notes-create-row"><label>Color<select id="noteColor" class="module-input"><option value="yellow">Amarillo</option><option value="pink">Rosa</option><option value="blue">Azul</option><option value="green">Verde</option></select></label><button id="noteSave" class="module-btn primary">＋ Crear nota en escena</button></div></div><div id="sceneNotesList"></div></div>',
'Música':()=>'<div class="music-tool"><p>Selecciona una carpeta de música de tu equipo. Las canciones se guardan localmente en este navegador y quedan asociadas a la carpeta de campaña.</p><div class="music-folder-head"><b>'+esc(folder()?.name||'Carpeta actual')+'</b><label class="module-btn primary" for="musicFolderInput">＋ Elegir carpeta de música</label><input id="musicFolderInput" type="file" webkitdirectory directory multiple accept="audio/*,.mp3,.ogg,.wav,.m4a,.aac,.flac" hidden></div><div id="musicStatus" class="tool-count"></div><div class="music-player"><div class="music-now"><span class="music-disc">♫</span><div><b id="musicNowTitle">Ninguna canción seleccionada</b><small id="musicNowMeta">Elige una canción de la lista</small></div></div><div class="music-progress"><span id="musicElapsed">0:00</span><input id="musicSeek" type="range" min="0" max="1000" value="0"><span id="musicDuration">0:00</span></div><div class="music-controls"><button id="musicShuffle" class="module-btn">⤨</button><button id="musicPrev" class="module-btn">◀◀</button><button id="musicPlay" class="module-btn primary music-play">▶</button><button id="musicNext" class="module-btn">▶▶</button><button id="musicRepeat" class="module-btn">↻</button><label class="music-volume">Volumen <input id="musicVolume" type="range" min="0" max="1" step="0.01" value="0.65"></label></div></div><div class="music-list-head"><b>Canciones encontradas</b><span id="musicCount">0 canciones</span></div><div id="musicTrackList" class="music-track-list"></div></div>',
'Ayuda':()=>'<p>DM Station es un espacio de trabajo local para el DM.</p><div class="module-row">Campaña → Carpetas → Escenas</div><div class="module-row">Las carpetas agrupan escenas relacionadas y pueden tener una música asociada.</div><div class="module-row">Los cambios de esta maqueta se guardan en el almacenamiento local del navegador.</div>',
'Ajustes':()=>'<p>Preferencias generales de la aplicación.</p><div class="module-row">Almacenamiento<small>Local en este navegador</small></div><div class="module-row">Modo de trabajo<small>DM individual · D&D</small></div>'
};
function restoreCharacterApp(){ $('#characterAppOverlay').classList.remove('minimized'); $('#closeCharacterApp').textContent='← Volver'; closeModule(); }
$('#closeCharacterApp').onclick=()=>{ if($('#characterAppOverlay').classList.contains('minimized')){restoreCharacterApp();return;} $('#characterAppOverlay').classList.add('hidden'); };
window.addEventListener('message',event=>{
 if(event.origin!==window.location.origin || event.source!==$('#characterAppOverlay iframe')?.contentWindow) return;
 const data=event.data;
 if(data?.type==='dm-station:roll' && typeof data.notation==='string'){
  window.rollDiceFromExternal?.(data.notation,data.label||'');
 }
 if(data?.type==='dm-station:characters' && Array.isArray(data.characters)){
  window.dmStationCharacters=data.characters;renderSceneCharacterList(data.characters);if($('#moduleTitle')?.textContent==='Iniciativa')initInitiativeModule();
 }
});
function openModule(name){
function renderSceneFiles(){
 const box=$('#sceneFileList');if(!box)return;const files=scene().files||[];
 box.innerHTML=files.length?files.map((f,i)=>'<div class="module-row"><span>▧ '+esc(f.name)+'<small>'+(f.type||'Archivo')+' · '+Math.max(1,Math.round((f.size||0)/1024))+' KB</small></span><span class="file-actions">'+(f.type&&f.type.startsWith('image/')?'<button class="module-btn" data-place-file="'+i+'">Colocar</button>':'')+'<button class="module-btn" data-download-file="'+i+'">Abrir</button><button class="module-btn" data-rename-file="'+i+'">Renombrar</button><button class="module-btn" data-delete-file="'+i+'">⌫</button></span></div>').join(''):'<p>No hay archivos asociados a esta escena.</p>';
 box.querySelectorAll('[data-place-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.placeFile],l=scene().layers[selectedLayer]||scene().layers[0];l.items.push({type:'image',name:f.name,dataUrl:f.dataUrl,x:2000,y:1500,width:1000});l.visible=true;render();persist();toast('Imagen añadida a la escena.')});
 box.querySelectorAll('[data-download-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.downloadFile],a=document.createElement('a');a.href=f.dataUrl;a.download=f.name;a.target='_blank';a.click()});
 box.querySelectorAll('[data-rename-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.renameFile],n=prompt('Nuevo nombre',f.name);if(n&&n.trim()){f.name=n.trim();renderSceneFiles();persist()}});
 box.querySelectorAll('[data-delete-file]').forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar este archivo de la escena?')){files.splice(+b.dataset.deleteFile,1);renderSceneFiles();persist()}});
}
$('#moduleTitle').textContent=name;$('#moduleBody').innerHTML=modules[name]?modules[name](): '<p>Herramienta disponible en la siguiente etapa.</p>';const wide=['Bestiario','Conjuros','Reglas'].includes(name);$('#module').style.width=wide?'min(760px,calc(100vw - 100px))':'';$('#module').style.maxWidth=wide?'calc(100vw - 100px)':'';$('#module').classList.toggle('module-wide',wide);$('#module').classList.remove('hidden');if(name==='Notas')initNotesModule();if(name==='Música')initMusicModule();if(name==='Reglas')initRulesModule();if(name==='Conjuros')initSpellModule();if(name==='Bestiario')initBestiaryModule();if(name==='Encuentros')initEncounterModule();if(name==='Iniciativa'){initInitiativeModule();$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)}if(name==='Personajes'){$('#launchCharacterApp').onclick=()=>{closeModule();$('#characterAppOverlay').classList.remove('hidden');syncCharacterSceneContext();$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)};window.dmStationCharacters=[];syncCharacterSceneContext();$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)};if(name==='Dados')initDiceTool();if(name==='Capas'){$('#deleteLayer').onclick=()=>{if(scene().layers.length<=1)return toast('Debe quedar al menos una capa.');if(!confirm('¿Eliminar esta capa y todos sus elementos?'))return;scene().layers.splice(selectedLayer,1);selectedLayer=Math.max(0,selectedLayer-1);render();persist();openModule('Capas')}}if(name==='Archivos'){renderSceneFiles();$('#sceneFileInput').onchange=async e=>{for(const file of [...e.target.files]){if(file.size>2*1024*1024){toast(file.name+' supera el límite de 2 MB.');continue}const dataUrl=await new Promise(resolve=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result);fr.readAsDataURL(file)});scene().files=scene().files||[];scene().files.push({name:file.name,type:file.type,size:file.size,dataUrl})}persist();renderSceneFiles();e.target.value=''}}if(name==='Capas'){const box=$('#moduleBody');const list=box.querySelector('#layerList');if(list){list.innerHTML=scene().layers.slice().reverse().map((l,rev)=>{const i=scene().layers.length-1-rev;return '<div class=\"layer '+(i===selectedLayer?'selected':'')+'\" data-layer=\"'+i+'\"><button class=\"eye\" data-eye=\"'+i+'\">'+(l.visible?'◉':'○')+'</button><span class=\"layer-name\">'+esc(l.name)+'</span></div>'}).join('');box.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{selectedLayer=+b.dataset.layer;openModule('Capas')});box.querySelectorAll('[data-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();scene().layers[+b.dataset.eye].visible=!scene().layers[+b.dataset.eye].visible;render();openModule('Capas');persist()});box.querySelector('#addLayer').onclick=()=>{let n=prompt('Nombre de la capa','Nueva capa');if(n?.trim()){scene().layers.push({name:n.trim(),visible:true,kind:'Elementos',items:[]});selectedLayer=scene().layers.length-1;render();openModule('Capas');persist()}};box.querySelector('#moveLayerUp').onclick=()=>{shiftLayer(1);openModule('Capas')};box.querySelector('#moveLayerDown').onclick=()=>{shiftLayer(-1);openModule('Capas')};box.querySelector('#deleteLayer').onclick=()=>{if(scene().layers.length===1){toast('Una escena debe conservar al menos una capa.');return}scene().layers.splice(selectedLayer,1);selectedLayer=Math.max(0,selectedLayer-1);render();openModule('Capas');persist()}}}}
function closeModule(){$('#module').classList.add('hidden')}

function noteLayer(){let l=scene().layers.find(x=>x.kind==='Notas');if(!l){l={name:'Notas de escena',visible:true,kind:'Notas',items:[]};scene().layers.push(l)}l.visible=true;return l}
function addSceneNote(){const title=$('#noteTitle')?.value?.trim()||prompt('Título de la nota');if(!title)return;const body=$('#noteText')?.value??(prompt('Contenido de la nota','Añade información para esta escena.')||'');noteLayer().items.push({type:'note',name:title,text:body,color:$('#noteColor')?.value||'yellow',x:Math.round((2000+(Math.random()-.5)*500)/50)*50,y:Math.round((1500+(Math.random()-.5)*350)/50)*50});render();persist();if($('#noteTitle'))$('#noteTitle').value='';if($('#noteText'))$('#noteText').value='';renderSceneNotes();toast('Nota añadida a la escena.')}
function editSceneNote(li,ii){const n=scene().layers[li]?.items[ii];if(!n||n.type!=='note')return;const t=prompt('Título de la nota',n.name||'');if(t===null)return;const body=prompt('Contenido de la nota',n.text||'');if(body===null)return;n.name=t.trim()||'Nota';n.text=body;render();persist();if($('#moduleTitle')?.textContent==='Notas')renderSceneNotes()}
function renderSceneNotes(){const box=$('#sceneNotesList');if(!box)return;const a=[];scene().layers.forEach((l,li)=>(l.items||[]).forEach((n,ii)=>{if(n.type==='note')a.push({n,li,ii})}));box.innerHTML=a.length?a.map(o=>'<div class="module-row scene-note-row"><span><b>'+esc(o.n.name)+'</b><small>'+esc(o.n.text||'Sin contenido')+'</small></span><span><button class="module-btn" data-note-edit="'+o.li+':'+o.ii+'">Editar</button><button class="module-btn" data-note-show="'+o.li+':'+o.ii+'">Ver</button><button class="module-btn" data-note-delete="'+o.li+':'+o.ii+'">×</button></span></div>').join(''):'<p>Esta escena todavía no tiene notas adhesivas.</p>';box.querySelectorAll('[data-note-edit]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteEdit.split(':').map(Number);editSceneNote(li,ii)});box.querySelectorAll('[data-note-show]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteShow.split(':').map(Number);selectedLayer=li;scene().layers[li].visible=true;selectedItem={layer:li,item:ii};render();persist();closeModule()});box.querySelectorAll('[data-note-delete]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteDelete.split(':').map(Number);if(!confirm('¿Eliminar esta nota?'))return;scene().layers[li].items.splice(ii,1);render();persist();renderSceneNotes()})}
function initNotesModule(){if($('#noteSave'))$('#noteSave').onclick=addSceneNote}
const DM_MUSIC_DB='dmstation-music-library-v1';let dmMusicDb=null,dmMusicUrl=null,dmMusicCurrentId=null,dmMusicShuffle=false,dmMusicRepeat='all';
function musicDB(){if(dmMusicDb)return Promise.resolve(dmMusicDb);return new Promise((resolve,reject)=>{const q=indexedDB.open(DM_MUSIC_DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('tracks',{keyPath:'id'});q.onsuccess=()=>{dmMusicDb=q.result;resolve(dmMusicDb)};q.onerror=()=>reject(q.error)})}
async function musicPut(v){const db=await musicDB();return new Promise((ok,no)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').put(v);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
async function musicGet(id){const db=await musicDB();return new Promise((ok,no)=>{const q=db.transaction('tracks').objectStore('tracks').get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function musicDelete(id){const db=await musicDB();return new Promise((ok,no)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').delete(id);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
function musicList(){const f=folder();f.musicTracks ||= [];return f.musicTracks}
function timeFmt(n){return Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00'}
function renderMusicList(){const box=$('#musicTrackList');if(!box)return;const a=musicList();$('#musicCount').textContent=a.length+' canciones';$('#musicStatus').textContent=a.length?'Carpeta lista · '+a.length+' archivos de audio':'No hay canciones en esta carpeta. Elige una carpeta para importarlas.';box.innerHTML=a.length?a.map((t,i)=>'<div class="music-track '+(t.id===dmMusicCurrentId?'playing':'')+'"><button class="music-track-play" data-mplay="'+i+'">▶</button><span class="music-track-copy"><b>'+esc(t.displayName||t.fileName)+'</b><small>'+esc(t.relativePath||t.fileName)+'</small></span><button class="module-btn" data-mrename="'+i+'">Renombrar</button><button class="module-btn" data-mremove="'+i+'">×</button></div>').join(''):'<p class="music-empty">La lista de reproducción está vacía.</p>';box.querySelectorAll('[data-mplay]').forEach(b=>b.onclick=()=>playMusic(+b.dataset.mplay));box.querySelectorAll('[data-mrename]').forEach(b=>b.onclick=()=>{const t=a[+b.dataset.mrename],n=prompt('Nombre que se mostrará en DM Station',t.displayName||t.fileName);if(n===null||!n.trim())return;t.displayName=n.trim();persist();renderMusicList();if(t.id===dmMusicCurrentId)$('#musicNowTitle').textContent=t.displayName});box.querySelectorAll('[data-mremove]').forEach(b=>b.onclick=async()=>{const t=a[+b.dataset.mremove];if(!confirm('¿Quitar esta canción de la lista?'))return;if(dmMusicCurrentId===t.id){$('#folderAudio').pause();$('#folderAudio').removeAttribute('src');$('#folderAudio').load();dmMusicCurrentId=null}await musicDelete(t.id).catch(()=>{});a.splice(+b.dataset.mremove,1);persist();renderMusicList()})}
async function importMusic(files){const valid=[...files].filter(x=>x.type.startsWith('audio/')||/\.(mp3|ogg|wav|m4a|aac|flac|opus|wma)$/i.test(x.name));if(!valid.length){toast('No se encontraron archivos de audio compatibles.');return}const f=folder();f.musicTracks ||= [];for(const file of valid){const path=file.webkitRelativePath||file.name,id=f.id+'::'+path,old=f.musicTracks.find(x=>x.id===id),t={id,fileName:file.name,relativePath:path,displayName:old?.displayName||file.name,size:file.size,type:file.type||'audio/*'};await musicPut({...t,blob:file});if(old)Object.assign(old,t);else f.musicTracks.push(t)}persist();renderMusicList();toast(valid.length+' canciones importadas.')}
async function playMusic(i){const t=musicList()[i];if(!t)return;try{const rec=await musicGet(t.id);if(!rec?.blob)throw Error('Archivo no disponible. Vuelve a elegir la carpeta.');const a=$('#folderAudio');a.pause();if(dmMusicUrl)URL.revokeObjectURL(dmMusicUrl);dmMusicUrl=URL.createObjectURL(rec.blob);a.src=dmMusicUrl;a.loop=false;a.volume=Number($('#musicVolume')?.value??$('#rightMusicVolume')?.value??.6);dmMusicCurrentId=t.id;window.dmMusicCurrentFolder=folder().id;const nowTitle=$('#musicNowTitle'),nowMeta=$('#musicNowMeta'),rightNow=$('#rightMusicNow');if(nowTitle)nowTitle.textContent=t.displayName||t.fileName;if(nowMeta)nowMeta.textContent=t.relativePath||t.fileName;if(rightNow)rightNow.textContent=t.displayName||t.fileName;renderMusicList();await a.play()}catch(e){toast(e.message||'No se pudo reproducir la canción.')}}
function musicStep(dir){const a=musicList();if(!a.length)return;let i=a.findIndex(x=>x.id===dmMusicCurrentId);if(dmMusicShuffle&&a.length>1){let n=i;while(n===i)n=Math.floor(Math.random()*a.length);i=n}else i=(i+dir+a.length)%a.length;playMusic(i)}
function initMusicModule(){const a=$('#folderAudio');$('#musicFolderInput').onchange=async e=>{try{await importMusic(e.target.files)}catch(err){toast('Error al importar música: '+err.message)}e.target.value=''};$('#musicPlay').onclick=async()=>{if(!dmMusicCurrentId){if(musicList().length)await playMusic(0)}else if(a.paused)a.play().catch(()=>toast('No se pudo iniciar la reproducción.'));else a.pause()};$('#musicPrev').onclick=()=>musicStep(-1);$('#musicNext').onclick=()=>musicStep(1);$('#musicShuffle').onclick=()=>{dmMusicShuffle=!dmMusicShuffle;$('#musicShuffle').classList.toggle('primary',dmMusicShuffle)};$('#musicRepeat').onclick=()=>{dmMusicRepeat=dmMusicRepeat==='all'?'one':dmMusicRepeat==='one'?'off':'all';$('#musicRepeat').textContent=dmMusicRepeat==='one'?'↻¹':dmMusicRepeat==='off'?'↻̸':'↻';$('#musicRepeat').classList.toggle('primary',dmMusicRepeat!=='off')};$('#musicVolume').oninput=e=>a.volume=+e.target.value;$('#musicSeek').oninput=e=>{if(a.duration>0)a.currentTime=a.duration*e.target.value/1000};a.ontimeupdate=()=>{if($('#musicSeek')){$('#musicSeek').value=a.duration?Math.round(a.currentTime/a.duration*1000):0;$('#musicElapsed').textContent=timeFmt(a.currentTime);$('#musicDuration').textContent=timeFmt(a.duration)}};a.onplay=()=>{if($('#musicPlay'))$('#musicPlay').textContent='Ⅱ';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='Ⅱ';document.querySelectorAll('[data-scene-play]').forEach(b=>b.textContent=b.dataset.scenePlay===window.dmMusicSceneId?'Ⅱ':'▶')};a.onpause=()=>{if($('#musicPlay'))$('#musicPlay').textContent='▶';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='▶';document.querySelectorAll('[data-scene-play]').forEach(b=>b.textContent='▶')};a.onended=()=>{if(dmMusicRepeat==='one'){a.currentTime=0;a.play();return}if(dmMusicRepeat==='off'&&musicList().findIndex(x=>x.id===dmMusicCurrentId)===musicList().length-1)return;musicStep(1)};renderMusicList()}

let activeAudioFolder=null;
async function selectSceneMusic(sceneId){
 const s=state.scenes.find(x=>x.id===sceneId);if(!s)return;
 const f=state.folders.find(x=>x.id===s.folderId),tracks=f?.musicTracks||[];
 if(!tracks.length){toast('Primero importa canciones en Música para esta carpeta.');openModule('Música');return}
 const current=tracks.findIndex(t=>t.id===s.musicTrackId),list=tracks.map((t,i)=>(i+1)+'. '+(t.displayName||t.fileName)).join('\n');
 const choice=prompt('Elige la canción para esta escena:\n'+list,current>=0?String(current+1):'1');
 if(choice===null)return;const index=Number(choice)-1;
 if(!Number.isInteger(index)||index<0||index>=tracks.length){toast('Número de canción no válido.');return}
 s.musicTrackId=tracks[index].id;persist();renderFolderTree();toast('Música asignada a '+s.name+'.');
 if(scene().id===s.id)playSceneMusic(s.id,false);
}
async function playSceneMusic(sceneId,toggle=true){
 const s=state.scenes.find(x=>x.id===sceneId);if(!s)return;
 const f=state.folders.find(x=>x.id===s.folderId),track=f?.musicTracks?.find(t=>t.id===s.musicTrackId);
 if(!track){await selectSceneMusic(sceneId);return}
 const a=$('#folderAudio');
 if(window.dmMusicSceneId===s.id&&dmMusicCurrentId===track.id){if(toggle){const button=document.querySelector('[data-scene-play="'+sceneId+'"]');if(a.paused){a.play().then(()=>{if(button)button.textContent='Ⅱ'}).catch(()=>toast('No se pudo reproducir la canción.'))}else{a.pause();if(button)button.textContent='▶'}}return}
 try{
  const target=Number($('#musicVolume')?.value??a.volume??.6);
  const fade=async(from,to,duration)=>{const steps=12;for(let i=1;i<=steps;i++){a.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps));await new Promise(resolve=>setTimeout(resolve,duration/steps))}};
  await fade(a.volume,0,220);
  const rec=await musicGet(track.id);if(!rec?.blob)throw Error('Archivo no disponible. Vuelve a elegir la carpeta.');
  a.pause();if(dmMusicUrl)URL.revokeObjectURL(dmMusicUrl);dmMusicUrl=URL.createObjectURL(rec.blob);a.src=dmMusicUrl;a.loop=false;
  dmMusicCurrentId=track.id;window.dmMusicCurrentFolder=f.id;window.dmMusicSceneId=s.id;
  const nowTitle=$('#musicNowTitle'),nowMeta=$('#musicNowMeta');if(nowTitle)nowTitle.textContent=track.displayName||track.fileName;if(nowMeta)nowMeta.textContent=track.relativePath||track.fileName;const rightNow=$('#rightMusicNow');if(rightNow)rightNow.textContent=track.displayName||track.fileName;
  a.volume=0;await a.play();const button=document.querySelector('[data-scene-play="'+sceneId+'"]');if(button)button.textContent='Ⅱ';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='Ⅱ';await fade(0,target,420);renderMusicList();
 }catch(e){toast(e.message||'No se pudo reproducir la música.')}
}
function activateFolderMusic(){
 const f=folder();if(!f)return;
 const currentScene=scene();if(currentScene?.musicTrackId){if(window.dmMusicSceneId!==currentScene.id)playSceneMusic(currentScene.id,false);activeAudioFolder=f.id;return}
 if(activeAudioFolder===f.id)return;
 const audio=$('#folderAudio');if(!audio)return;
 activeAudioFolder=f.id;
 if(f.musicUrl){if(audio.src!==new URL(f.musicUrl,location.href).href)audio.src=f.musicUrl;audio.play().catch(()=>toast('Pulsa reproducir para iniciar la música de esta carpeta.'))}
 else{/* Sin música propia: conservar la reproducción actual hasta definir el comportamiento. */}
}
document.querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-module]').forEach(x=>x.classList.toggle('active',x===b));openModule(b.dataset.module)});
$('#rightMusicPrev').onclick=()=>musicStep(-1);$('#rightMusicNext').onclick=()=>musicStep(1);$('#rightMusicPlay').onclick=async()=>{const a=$('#folderAudio');if(a.paused){if(scene().musicTrackId)await playSceneMusic(scene().id,true);else if(!dmMusicCurrentId&&musicList().length)await playMusic(0);else a.play().catch(()=>toast('No se pudo iniciar la música.'));}else a.pause();$('#rightMusicPlay').textContent=a.paused?'▶':'Ⅱ'};$('#rightMusicVolume').oninput=e=>{const value=+e.target.value;$('#folderAudio').volume=value;const slider=$('#musicVolume');if(slider)slider.value=String(value)};
$('#closeModule').onclick=closeModule;$('#settingsBtn').onclick=()=>openModule('Ajustes');$('#campaignName').onclick=()=>{persist();$('.app').classList.add('hidden');$('#campaignScreen').classList.remove('hidden');renderCampaigns()};
function renderSceneCharacterList(characters){
 const box=$('#sceneCharacterList');if(!box)return;
 box.innerHTML=characters.length?characters.map(ch=>'<div class="module-row character-choice"><span><b>'+esc(ch.name)+'</b><small>'+esc(ch.className||'Aventurero')+' · Nivel '+esc(ch.level||1)+' · PG '+esc(ch.hp)+'/'+esc(ch.maxHp)+' · CA '+esc(ch.ac)+'</small></span><span class="character-choice-actions"><button class="module-btn" data-character-token="'+esc(ch.id)+'">Token</button><button class="module-btn" data-character-card="'+esc(ch.id)+'">Mini ficha</button></span></div>').join(''):'<p>No hay personajes guardados. Crea uno para poder añadirlo a la escena.</p>';
 box.querySelectorAll('[data-character-token]').forEach(b=>b.onclick=()=>placeCharacterInScene(b.dataset.characterToken,'token'));
 box.querySelectorAll('[data-character-card]').forEach(b=>b.onclick=()=>placeCharacterInScene(b.dataset.characterCard,'card'));
}
function placeCharacterInScene(id,mode){
 const ch=(window.dmStationCharacters||[]).find(x=>String(x.id)===String(id));if(!ch)return;
 const layer=scene().layers.find(x=>x.kind==='Tokens')||scene().layers[selectedLayer]||scene().layers[0];
 const v=scene().viewport||{x:2000,y:1500};layer.items.push({...(mode==='card'?JSON.parse(JSON.stringify(ch)):{}),type:mode==='token'?'token':'character-card',characterId:ch.id,name:ch.name,portrait:ch.portrait||'',className:ch.className||'',level:ch.level||1,hp:Number(ch.hp)||0,maxHp:Number(ch.maxHp)||0,tempHp:Number(ch.tempHp)||0,ac:Number(ch.ac)||0,foe:false,x:Math.round((v.x+(Math.random()-.5)*400)/50)*50,y:Math.round((v.y+(Math.random()-.5)*300)/50)*50});
 layer.visible=true;render();persist();toast((mode==='token'?'Token':'Mini ficha')+' de '+ch.name+' añadido a la escena.');
}
function addTokenFromModule(name){let l=scene().layers.find(x=>x.kind==='Tokens')||scene().layers[0];l.items.push({type:'token',name,foe:true,x:2000,y:1500});render();persist();toast(name+' añadido a la escena.')}
function filterModule(q){document.querySelectorAll('#moduleResults .module-row').forEach(r=>r.classList.toggle('hidden',!r.textContent.toLowerCase().includes(q.toLowerCase())))}
function roll(d){let max=Number(d.slice(1));let n=Math.floor(Math.random()*max)+1;$('#rollResult').textContent=n+' ('+d+')'}
function toast(msg){let e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.append(e);setTimeout(()=>e.remove(),2200)}
ensureFolders(state);renderCampaigns();
