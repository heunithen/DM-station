(function(){
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panelsCore = window.DMWorkspaceCore;
if (!panelsCore) throw new Error('DM Station: falta la API del núcleo del workspace.');
let sceneCharacters=[];
function restoreCharacterApp(){ $('#characterAppOverlay').classList.remove('minimized'); $('#closeCharacterApp').textContent='← Volver'; closeModule(); }
$('#closeCharacterApp').onclick=()=>{ if($('#characterAppOverlay').classList.contains('minimized')){restoreCharacterApp();return;} $('#characterAppOverlay').classList.add('hidden'); };
window.addEventListener('message',event=>{
 if(event.origin!==window.location.origin || event.source!==$('#characterAppOverlay iframe')?.contentWindow) return;
 const data=event.data;
 if(data?.type==='dm-station:roll' && typeof data.notation==='string'){
  panelsCore.call('dice','rollFromExternal',data.notation,data.label||'');
 }
 if(data?.type==='dm-station:characters' && Array.isArray(data.characters)){
  sceneCharacters=data.characters;renderSceneCharacterList(sceneCharacters);if($('#moduleTitle')?.textContent==='Iniciativa')panelsCore.call('tools','initInitiativeModule');
 }
});
function openModule(name){
function renderSceneFiles(){
 const box=$('#sceneFileList');if(!box)return;const files=panelsCore.getScene().files||[];
 box.innerHTML=files.length?files.map((f,i)=>'<div class="module-row"><span>▧ '+esc(f.name)+'<small>'+(f.type||'Archivo')+' · '+Math.max(1,Math.round((f.size||0)/1024))+' KB</small></span><span class="file-actions">'+(f.type&&f.type.startsWith('image/')?'<button class="module-btn" data-place-file="'+i+'">Colocar</button>':'')+'<button class="module-btn" data-download-file="'+i+'">Abrir</button><button class="module-btn" data-rename-file="'+i+'">Renombrar</button><button class="module-btn" data-delete-file="'+i+'">⌫</button></span></div>').join(''):'<p>No hay archivos asociados a esta escena.</p>';
 box.querySelectorAll('[data-place-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.placeFile],l=panelsCore.getScene().layers[panelsCore.getSelectedLayer()]||panelsCore.getScene().layers[0];l.items.push({type:'image',name:f.name,assetId:f.assetId,assetUrl:f.assetUrl,dataUrl:f.dataUrl,x:2000,y:1500,width:1000});l.visible=true;panelsCore.render();panelsCore.persist();toast('Imagen añadida a la escena.')});
 box.querySelectorAll('[data-download-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.downloadFile],a=document.createElement('a');a.href=f.assetUrl||f.dataUrl;a.download=f.name;a.target='_blank';a.click()});
 box.querySelectorAll('[data-rename-file]').forEach(b=>b.onclick=()=>{const f=files[+b.dataset.renameFile],n=prompt('Nuevo nombre',f.name);if(n&&n.trim()){f.name=n.trim();renderSceneFiles();panelsCore.persist()}});
 box.querySelectorAll('[data-delete-file]').forEach(b=>b.onclick=()=>{if(confirm('¿Eliminar este archivo de la escena?')){files.splice(+b.dataset.deleteFile,1);renderSceneFiles();panelsCore.persist()}});
}
$('#moduleTitle').textContent=name;$('#moduleBody').innerHTML=(name==='Bitácora'?panelsCore.call('journal','getContent'):panelsCore.call('scene','getModuleContent',name)?.()) || '<p>Herramienta disponible en la siguiente etapa.</p>';if(name==='Ajustes'){const toggle=$('#dmColorSystemToggle');if(toggle){toggle.checked=localStorage.getItem('dmstation-character-colors')!=='off';toggle.addEventListener('change',()=>{localStorage.setItem('dmstation-character-colors',toggle.checked?'on':'off');document.documentElement.classList.toggle('dm-color-system-enabled',toggle.checked);document.dispatchEvent(new CustomEvent('dmstation:color-system-change',{detail:{enabled:toggle.checked}}));});}}const wide=['Bestiario','Conjuros','Reglas','Bitácora'].includes(name);$('#module').style.width=wide?'min(760px,calc(100vw - 100px))':'';$('#module').style.maxWidth=wide?'calc(100vw - 100px)':'';$('#module').classList.toggle('module-wide',wide);$('#module').classList.remove('hidden');if(name==='Notas')initNotesModule();if(name==='Bitácora')panelsCore.call('journal','init');if(name==='Música')initMusicModule();if(name==='Reglas')panelsCore.call('tools','initRulesModule');if(name==='Conjuros')panelsCore.call('tools','initSpellModule');if(name==='Bestiario'){const init=panelsCore.call('tools','initBestiaryModule');if(!init){const count=$('#bestiaryCount'),results=$('#bestiaryResults');if(count)count.textContent='No se pudo iniciar el bestiario.';if(results)results.innerHTML='<p class="tool-error">No se encontró el módulo del bestiario. Recarga la aplicación e inténtalo de nuevo.</p>'}}if(name==='Encuentros')panelsCore.call('tools','initEncounterModule');if(name==='Iniciativa'){panelsCore.call('tools','initInitiativeModule');$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)}if(name==='Personajes'){$('#launchCharacterApp').onclick=()=>{closeModule();$('#characterAppOverlay').classList.remove('hidden');panelsCore.syncCharacterSceneContext();$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)};sceneCharacters=[];panelsCore.syncCharacterSceneContext();$('#characterAppOverlay iframe').contentWindow.postMessage({type:'dm-station:request-characters'},window.location.origin)};if(name==='Dados')panelsCore.call('dice','initDiceTool');if(name==='Capas'){$('#deleteLayer').onclick=()=>{if(panelsCore.getScene().layers.length<=1)return toast('Debe quedar al menos una capa.');if(!confirm('¿Eliminar esta capa y todos sus elementos?'))return;panelsCore.getScene().layers.splice(panelsCore.getSelectedLayer(),1);panelsCore.setSelectedLayer(Math.max(0,panelsCore.getSelectedLayer()-1));panelsCore.render();panelsCore.persist();openModule('Capas')}}if(name==='Archivos'){renderSceneFiles();$('#sceneFileInput').onchange=async e=>{try{for(const file of [...e.target.files]){const assetId=await panelsCore.call('assets','putBlob',file,file.name);const assetUrl=URL.createObjectURL(file);panelsCore.getScene().files=panelsCore.getScene().files||[];panelsCore.getScene().files.push({name:file.name,type:file.type,size:file.size,assetId,assetUrl})}await panelsCore.persist();renderSceneFiles()}catch(error){toast('No se pudo importar el archivo: '+(error?.message||''))}finally{e.target.value=''}}}if(name==='Capas'){const box=$('#moduleBody');const list=box.querySelector('#layerList');if(list){list.innerHTML=panelsCore.getScene().layers.slice().reverse().map((l,rev)=>{const i=panelsCore.getScene().layers.length-1-rev;return '<div class=\"layer '+(i===panelsCore.getSelectedLayer()?'selected':'')+'\" data-layer=\"'+i+'\"><button class=\"eye\" data-eye=\"'+i+'\">'+(l.visible?'◉':'○')+'</button><span class=\"layer-name\">'+esc(l.name)+'</span></div>'}).join('');box.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{panelsCore.setSelectedLayer(+b.dataset.layer);openModule('Capas')});box.querySelectorAll('[data-eye]').forEach(b=>b.onclick=e=>{e.stopPropagation();panelsCore.getScene().layers[+b.dataset.eye].visible=!panelsCore.getScene().layers[+b.dataset.eye].visible;panelsCore.render();openModule('Capas');panelsCore.persist()});box.querySelector('#addLayer').onclick=()=>{let n=prompt('Nombre de la capa','Nueva capa');if(n?.trim()){panelsCore.getScene().layers.push({name:n.trim(),visible:true,kind:'Elementos',items:[]});panelsCore.setSelectedLayer(panelsCore.getScene().layers.length-1);panelsCore.render();openModule('Capas');panelsCore.persist()}};box.querySelector('#moveLayerUp').onclick=()=>{panelsCore.shiftLayer(1);openModule('Capas')};box.querySelector('#moveLayerDown').onclick=()=>{panelsCore.shiftLayer(-1);openModule('Capas')};box.querySelector('#deleteLayer').onclick=()=>{if(panelsCore.getScene().layers.length===1){toast('Una escena debe conservar al menos una capa.');return}panelsCore.getScene().layers.splice(panelsCore.getSelectedLayer(),1);panelsCore.setSelectedLayer(Math.max(0,panelsCore.getSelectedLayer()-1));panelsCore.render();openModule('Capas');panelsCore.persist()}}}}
function closeModule(){$('#module').classList.add('hidden')}

function noteLayer(){let l=panelsCore.getScene().layers.find(x=>x.kind==='Notas');if(!l){l={name:'Notas de escena',visible:true,kind:'Notas',items:[]};panelsCore.getScene().layers.push(l)}l.visible=true;return l}
function addSceneNote(){const title=$('#noteTitle')?.value?.trim()||prompt('Título de la nota');if(!title)return;const body=$('#noteText')?.value??(prompt('Contenido de la nota','Añade información para esta escena.')||'');noteLayer().items.push({type:'note',name:title,text:body,color:$('#noteColor')?.value||'yellow',x:Math.round((2000+(Math.random()-.5)*500)/50)*50,y:Math.round((1500+(Math.random()-.5)*350)/50)*50});panelsCore.render();panelsCore.persist();if($('#noteTitle'))$('#noteTitle').value='';if($('#noteText'))$('#noteText').value='';renderSceneNotes();toast('Nota añadida a la escena.')}
function editSceneNote(li,ii){const n=panelsCore.getScene().layers[li]?.items[ii];if(!n||n.type!=='note')return;const t=prompt('Título de la nota',n.name||'');if(t===null)return;const body=prompt('Contenido de la nota',n.text||'');if(body===null)return;n.name=t.trim()||'Nota';n.text=body;panelsCore.render();panelsCore.persist();if($('#moduleTitle')?.textContent==='Notas')renderSceneNotes()}
function renderSceneNotes(){const box=$('#sceneNotesList');if(!box)return;const a=[];panelsCore.getScene().layers.forEach((l,li)=>(l.items||[]).forEach((n,ii)=>{if(n.type==='note')a.push({n,li,ii})}));box.innerHTML=a.length?a.map(o=>'<div class="module-row scene-note-row"><span><b>'+esc(o.n.name)+'</b><small>'+esc(o.n.text||'Sin contenido')+'</small></span><span><button class="module-btn" data-note-edit="'+o.li+':'+o.ii+'">Editar</button><button class="module-btn" data-note-show="'+o.li+':'+o.ii+'">Ver</button><button class="module-btn" data-note-delete="'+o.li+':'+o.ii+'">×</button></span></div>').join(''):'<p>Esta escena todavía no tiene notas adhesivas.</p>';box.querySelectorAll('[data-note-edit]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteEdit.split(':').map(Number);editSceneNote(li,ii)});box.querySelectorAll('[data-note-show]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteShow.split(':').map(Number);panelsCore.setSelectedLayer(li);panelsCore.getScene().layers[li].visible=true;panelsCore.setSelectedItem({layer:li,item:ii});panelsCore.render();panelsCore.persist();closeModule()});box.querySelectorAll('[data-note-delete]').forEach(b=>b.onclick=()=>{const [li,ii]=b.dataset.noteDelete.split(':').map(Number);if(!confirm('¿Eliminar esta nota?'))return;panelsCore.getScene().layers[li].items.splice(ii,1);panelsCore.render();panelsCore.persist();renderSceneNotes()})}
function initNotesModule(){if($('#noteSave'))$('#noteSave').onclick=addSceneNote}
const DM_MUSIC_DB='dmstation-music-library-v1';let dmMusicDb=null,dmMusicUrl=null,dmMusicCurrentId=null,dmMusicShuffle=false,dmMusicRepeat='all';
function musicDB(){if(dmMusicDb)return Promise.resolve(dmMusicDb);return new Promise((resolve,reject)=>{const q=indexedDB.open(DM_MUSIC_DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('tracks',{keyPath:'id'});q.onsuccess=()=>{dmMusicDb=q.result;resolve(dmMusicDb)};q.onerror=()=>reject(q.error)})}
async function musicPut(v){const db=await musicDB();return new Promise((ok,no)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').put(v);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
async function musicGet(id){const db=await musicDB();return new Promise((ok,no)=>{const q=db.transaction('tracks').objectStore('tracks').get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})}
async function musicDelete(id){const db=await musicDB();return new Promise((ok,no)=>{const tx=db.transaction('tracks','readwrite');tx.objectStore('tracks').delete(id);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
function musicList(){const f=panelsCore.getFolder();if(!f)return [];f.musicTracks ||= [];return f.musicTracks}
let dmMusicPlaylist=null,dmMusicPlaylistScope=null;
function currentMusicPlaylist(){return dmMusicPlaylist||musicList()}
function sceneMusicTracks(scene){const folder=panelsCore.getState().folders.find(x=>x.id===scene?.folderId),tracks=folder?.musicTracks||[];const ids=Array.isArray(scene?.musicTrackIds)?scene.musicTrackIds:(scene?.musicTrackId?[scene.musicTrackId]:[]);return ids.map(id=>tracks.find(t=>t.id===id)).filter(Boolean)}
async function saveMusicFolderHandle(folderId,handle){await musicPut({id:'__music_folder__'+folderId,directoryHandle:handle})}
async function getMusicFolderHandle(folderId){const rec=await musicGet('__music_folder__'+folderId);return rec?.directoryHandle||null}
async function scanMusicDirectory(handle){
 const found=[];
 async function walk(dir,prefix=''){for await(const entry of dir.values()){const path=prefix?prefix+'/'+entry.name:entry.name;if(entry.kind==='directory')await walk(entry,path);else if(/\.mp3$/i.test(entry.name))found.push({handle:entry,path,name:entry.name})}}
 await walk(handle);return found.sort((a,b)=>a.path.localeCompare(b.path,'es',{numeric:true,sensitivity:'base'}));
}
async function loadConnectedMusicFolder({askPermission=false,silent=false}={}){
 const f=panelsCore.getFolder();if(!f)return false;
 try{
  const handle=await getMusicFolderHandle(f.id);if(!handle)return false;
  let permission=await handle.queryPermission({mode:'read'});
  if(permission!=='granted'&&askPermission)permission=await handle.requestPermission({mode:'read'});
  if(permission!=='granted'){const status=$('#musicStatus');if(status)status.textContent='La carpeta está guardada, pero necesita autorización. Pulsa «Conectar carpeta local» para reactivarla.';return false}
  const files=await scanMusicDirectory(handle),tracks=musicList(),previous=new Map(tracks.map(t=>[t.id,t])),fresh=[];
  for(const file of files){const id=f.id+'::'+file.path,old=previous.get(id),t={id,fileName:file.name,relativePath:file.path,displayName:old?.displayName||file.name,size:0,type:'audio/mpeg',source:'directory'};await musicPut({...t,fileHandle:file.handle});fresh.push(t)}
  const keep=new Set(fresh.map(t=>t.id));for(const old of tracks){if(!keep.has(old.id))await musicDelete(old.id).catch(()=>{})}
  f.musicTracks=fresh;panelsCore.persist();renderMusicList();if(!silent)toast(fresh.length+' archivos MP3 encontrados en la carpeta local.');return true;
 }catch(error){if(!silent)toast('No se pudo leer la carpeta: '+(error?.message||error));return false}
}
async function connectMusicDirectory(){
 if(!globalThis.showDirectoryPicker){toast('Este navegador no permite conectar carpetas directamente. Usa «Importar MP3» como alternativa.');return}
 try{const handle=await globalThis.showDirectoryPicker({id:'dm-station-music',mode:'read'});const permission=await handle.requestPermission({mode:'read'});if(permission!=='granted'){toast('No se concedió permiso para leer la carpeta.');return}await saveMusicFolderHandle(panelsCore.getFolder().id,handle);await loadConnectedMusicFolder({silent:false})}catch(error){if(error?.name!=='AbortError')toast('No se pudo conectar la carpeta: '+(error?.message||error))}
}
function timeFmt(n){return Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00'}
function renderMusicList(){const box=$('#musicTrackList');if(!box)return;const a=musicList();$('#musicCount').textContent=a.length+' canciones';$('#musicStatus').textContent=a.length?'Carpeta lista · '+a.length+' archivos de audio':'No hay canciones en esta carpeta. Elige una carpeta para importarlas.';box.innerHTML=a.length?a.map((t,i)=>'<div class="music-track '+(t.id===dmMusicCurrentId?'playing':'')+'"><button class="music-track-play" data-mplay="'+i+'">▶</button><span class="music-track-copy"><b>'+esc(t.displayName||t.fileName)+'</b><small>'+esc(t.relativePath||t.fileName)+'</small></span><button class="module-btn" data-mrename="'+i+'">Renombrar</button><button class="module-btn" data-mremove="'+i+'">×</button></div>').join(''):'<p class="music-empty">La lista de reproducción está vacía.</p>';box.querySelectorAll('[data-mplay]').forEach(b=>b.onclick=()=>playMusic(+b.dataset.mplay));box.querySelectorAll('[data-mrename]').forEach(b=>b.onclick=()=>{const t=a[+b.dataset.mrename],n=prompt('Nombre que se mostrará en DM Station',t.displayName||t.fileName);if(n===null||!n.trim())return;t.displayName=n.trim();panelsCore.persist();renderMusicList();if(t.id===dmMusicCurrentId)$('#musicNowTitle').textContent=t.displayName});box.querySelectorAll('[data-mremove]').forEach(b=>b.onclick=async()=>{const t=a[+b.dataset.mremove];if(!confirm('¿Quitar esta canción de la lista?'))return;if(dmMusicCurrentId===t.id){$('#folderAudio').pause();$('#folderAudio').removeAttribute('src');$('#folderAudio').load();dmMusicCurrentId=null}await musicDelete(t.id).catch(()=>{});a.splice(+b.dataset.mremove,1);panelsCore.persist();renderMusicList()})}
async function importMusic(files){const valid=[...files].filter(x=>x.type.startsWith('audio/')||/\.(mp3|ogg|wav|m4a|aac|flac|opus|wma)$/i.test(x.name));if(!valid.length){toast('No se encontraron archivos de audio compatibles.');return}const f=panelsCore.getFolder();f.musicTracks ||= [];for(const file of valid){const path=file.webkitRelativePath||file.name,id=f.id+'::'+path,old=f.musicTracks.find(x=>x.id===id),t={id,fileName:file.name,relativePath:path,displayName:old?.displayName||file.name,size:file.size,type:file.type||'audio/*'};await musicPut({...t,blob:file});if(old)Object.assign(old,t);else f.musicTracks.push(t)}panelsCore.persist();renderMusicList();toast(valid.length+' canciones importadas.')}
async function playMusic(i,playlist=musicList(),scope='folder'){const t=playlist[i];if(!t)return;try{const rec=await musicGet(t.id);const mediaFile=rec?.fileHandle?await rec.fileHandle.getFile():rec?.blob;if(!mediaFile)throw Error('Archivo no disponible. Vuelve a conectar la carpeta local.');const a=$('#folderAudio');a.pause();if(dmMusicUrl)URL.revokeObjectURL(dmMusicUrl);dmMusicUrl=URL.createObjectURL(mediaFile);a.src=dmMusicUrl;a.loop=false;a.volume=Number($('#musicVolume')?.value??$('#rightMusicVolume')?.value??.6);dmMusicCurrentId=t.id;dmMusicPlaylist=playlist;dmMusicPlaylistScope=scope;dmMusicSceneId=scope.startsWith('scene:')?scope.slice(6):null;const nowTitle=$('#musicNowTitle'),nowMeta=$('#musicNowMeta'),rightNow=$('#rightMusicNow');if(nowTitle)nowTitle.textContent=t.displayName||t.fileName;if(nowMeta)nowMeta.textContent=t.relativePath||t.fileName;if(rightNow)rightNow.textContent=t.displayName||t.fileName;renderMusicList();await a.play()}catch(e){toast(e.message||'No se pudo reproducir la canción.')}}
function musicStep(dir){const list=currentMusicPlaylist();if(!list.length)return;let i=list.findIndex(x=>x.id===dmMusicCurrentId);if(dmMusicShuffle&&list.length>1){let n=i;while(n===i)n=Math.floor(Math.random()*list.length);i=n}else i=(i+dir+list.length)%list.length;playMusic(i,list,dmMusicPlaylistScope||'folder')}
function initMusicModule(){const a=$('#folderAudio');$('#connectMusicFolder').onclick=connectMusicDirectory;$('#refreshMusicFolder').onclick=()=>loadConnectedMusicFolder({askPermission:true});$('#musicFolderInput').onchange=async e=>{try{await importMusic(e.target.files)}catch(err){toast('Error al importar música: '+err.message)}e.target.value=''};$('#musicPlay').onclick=async()=>{if(!dmMusicCurrentId){if(musicList().length)await playMusic(0)}else if(a.paused)a.play().catch(()=>toast('No se pudo iniciar la reproducción.'));else a.pause()};$('#musicPrev').onclick=()=>musicStep(-1);$('#musicNext').onclick=()=>musicStep(1);$('#musicShuffle').onclick=()=>{dmMusicShuffle=!dmMusicShuffle;$('#musicShuffle').classList.toggle('primary',dmMusicShuffle)};$('#musicRepeat').onclick=()=>{dmMusicRepeat=dmMusicRepeat==='all'?'one':dmMusicRepeat==='one'?'off':'all';$('#musicRepeat').textContent=dmMusicRepeat==='one'?'↻¹':dmMusicRepeat==='off'?'↻̸':'↻';$('#musicRepeat').classList.toggle('primary',dmMusicRepeat!=='off')};$('#musicVolume').oninput=e=>a.volume=+e.target.value;$('#musicSeek').oninput=e=>{if(a.duration>0)a.currentTime=a.duration*e.target.value/1000};a.ontimeupdate=()=>{if($('#musicSeek')){$('#musicSeek').value=a.duration?Math.round(a.currentTime/a.duration*1000):0;$('#musicElapsed').textContent=timeFmt(a.currentTime);$('#musicDuration').textContent=timeFmt(a.duration)}};a.onplay=()=>{if($('#musicPlay'))$('#musicPlay').textContent='Ⅱ';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='Ⅱ';document.querySelectorAll('[data-scene-play]').forEach(b=>b.textContent=b.dataset.scenePlay===dmMusicSceneId?'Ⅱ':'▶')};a.onpause=()=>{if($('#musicPlay'))$('#musicPlay').textContent='▶';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='▶';document.querySelectorAll('[data-scene-play]').forEach(b=>b.textContent='▶')};a.onended=()=>{const list=currentMusicPlaylist(),index=list.findIndex(x=>x.id===dmMusicCurrentId);if(dmMusicRepeat==='one'){a.currentTime=0;a.play();return}if(dmMusicRepeat==='off'&&index===list.length-1)return;if(list.length)musicStep(1)};renderMusicList();loadConnectedMusicFolder({silent:true})}

let activeAudioFolder=null,dmMusicSceneId=null;
async function selectSceneMusic(sceneId){
 const scene=panelsCore.getState().scenes.find(x=>x.id===sceneId);if(!scene)return;
 const folder=panelsCore.getState().folders.find(x=>x.id===scene.folderId),tracks=folder?.musicTracks||[];
 if(!tracks.length){toast('Primero añade canciones a la música general de esta carpeta.');openModule('Música');return}
 document.getElementById('sceneMusicPicker')?.remove();
 const selected=sceneMusicTracks(scene).map(t=>t.id).filter(id=>tracks.some(t=>t.id===id));
 const overlay=document.createElement('div');overlay.id='sceneMusicPicker';overlay.className='scene-music-picker-backdrop';
 overlay.innerHTML=`<style>
 #sceneMusicPicker{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,5,12,.78);backdrop-filter:blur(5px)}
 #sceneMusicPicker .smp-dialog{width:min(620px,96vw);max-height:min(760px,90vh);display:flex;flex-direction:column;background:#211d30;border:1px solid #65577f;border-radius:14px;box-shadow:0 24px 80px #000b;color:#f2eef8;overflow:hidden}
 #sceneMusicPicker .smp-head{padding:20px 22px 14px;border-bottom:1px solid #40364f}
 #sceneMusicPicker .smp-head h2{margin:0 0 5px;font-size:19px;color:#fff}
 #sceneMusicPicker .smp-head p{margin:0;color:#bcb2ca;font-size:13px;line-height:1.45}
 #sceneMusicPicker .smp-tools{padding:12px 18px 8px;display:flex;gap:10px;align-items:center}
 #sceneMusicPicker .smp-search{flex:1;min-width:0;background:#171421;color:#fff;border:1px solid #514662;border-radius:8px;padding:10px 12px;font:inherit}
 #sceneMusicPicker .smp-count{white-space:nowrap;color:#c8bdd8;font-size:12px}
 #sceneMusicPicker .smp-list{overflow:auto;padding:4px 14px 14px;min-height:100px}
 #sceneMusicPicker .smp-row{display:flex;align-items:center;gap:10px;padding:9px 10px;border:1px solid transparent;border-radius:8px;min-height:48px}
 #sceneMusicPicker .smp-row:hover{background:#302941}
 #sceneMusicPicker .smp-row.is-selected{background:#382e4b;border-color:#695486}
 #sceneMusicPicker .smp-check{width:17px;height:17px;accent-color:#b99ae7;flex:0 0 auto}
 #sceneMusicPicker .smp-track{flex:1;min-width:0}
 #sceneMusicPicker .smp-track b{display:block;font-size:13px;font-weight:600;overflow-wrap:anywhere}
 #sceneMusicPicker .smp-track small{display:block;color:#a99db9;font-size:11px;margin-top:2px;overflow-wrap:anywhere}
 #sceneMusicPicker .smp-order{font-size:11px;color:#c8b4e8;min-width:54px;text-align:center}
 #sceneMusicPicker .smp-move{width:28px;height:28px;border:1px solid #554967;border-radius:6px;background:#272133;color:#eee;cursor:pointer}
 #sceneMusicPicker .smp-move:disabled{opacity:.25;cursor:default}
 #sceneMusicPicker .smp-empty{padding:24px;text-align:center;color:#bcb2ca}
 #sceneMusicPicker .smp-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 18px;border-top:1px solid #40364f;background:#1c1928}
 #sceneMusicPicker .smp-actions{display:flex;gap:8px}
 #sceneMusicPicker .smp-btn{border:1px solid #65577a;border-radius:8px;padding:9px 13px;background:#30283e;color:#eee;font:inherit;font-size:13px;cursor:pointer}
 #sceneMusicPicker .smp-btn.primary{background:#8062a8;border-color:#9b7dc2;color:#fff;font-weight:700}
 #sceneMusicPicker .smp-btn:disabled{opacity:.35;cursor:default}
 @media(max-width:520px){#sceneMusicPicker{padding:8px}#sceneMusicPicker .smp-foot{align-items:stretch;flex-direction:column}#sceneMusicPicker .smp-actions{justify-content:flex-end}}
 </style><section class="smp-dialog" role="dialog" aria-modal="true" aria-labelledby="smpTitle">
 <header class="smp-head"><h2 id="smpTitle">Música de la escena</h2><p>Selecciona las canciones y ordénalas. Se reproducirán una tras otra y la lista volverá a empezar al terminar.</p></header>
 <div class="smp-tools"><input class="smp-search" type="search" placeholder="Buscar canción…" aria-label="Buscar canción"><span class="smp-count"></span></div>
 <div class="smp-list"></div>
 <footer class="smp-foot"><button type="button" class="smp-btn smp-general">Usar música general</button><div class="smp-actions"><button type="button" class="smp-btn smp-cancel">Cancelar</button><button type="button" class="smp-btn primary smp-save">Guardar lista</button></div></footer>
 </section>`;
 document.body.appendChild(overlay);
 const list=overlay.querySelector('.smp-list'),search=overlay.querySelector('.smp-search'),count=overlay.querySelector('.smp-count');
 const close=()=>{overlay.remove();document.removeEventListener('keydown',onKey)};
 const onKey=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',onKey);
 const render=()=>{
  const query=search.value.trim().toLocaleLowerCase('es');
  count.textContent=selected.length+' seleccionada'+(selected.length===1?'':'s');
  const visible=tracks.filter(t=>(t.displayName||t.fileName||'').toLocaleLowerCase('es').includes(query)||(t.relativePath||'').toLocaleLowerCase('es').includes(query));
  if(!visible.length){list.innerHTML='<div class="smp-empty">No se encontraron canciones.</div>';return}
  list.innerHTML=visible.map(t=>{const pos=selected.indexOf(t.id),name=esc(t.displayName||t.fileName||'Canción'),pathName=esc(t.relativePath||t.fileName||'');return '<div class="smp-row '+(pos>=0?'is-selected':'')+'" data-track="'+esc(t.id)+'"><input class="smp-check" type="checkbox" '+(pos>=0?'checked':'')+' aria-label="Seleccionar '+name+'"><div class="smp-track"><b>'+name+'</b><small>'+pathName+'</small></div><span class="smp-order">'+(pos>=0?'#'+(pos+1):'')+'</span><button class="smp-move" data-move="-1" title="Subir" '+(pos<=0?'disabled':'')+'>↑</button><button class="smp-move" data-move="1" title="Bajar" '+(pos<0||pos===selected.length-1?'disabled':'')+'>↓</button></div>'}).join('');
 };
 list.addEventListener('change',e=>{if(!e.target.classList.contains('smp-check'))return;const id=e.target.closest('[data-track]').dataset.track;if(e.target.checked){if(!selected.includes(id))selected.push(id)}else{const i=selected.indexOf(id);if(i>=0)selected.splice(i,1)}render()});
 list.addEventListener('click',e=>{const button=e.target.closest('[data-move]');if(!button||button.disabled)return;const id=button.closest('[data-track]').dataset.track,i=selected.indexOf(id),j=i+Number(button.dataset.move);if(i<0||j<0||j>=selected.length)return;[selected[i],selected[j]]=[selected[j],selected[i]];render()});
 search.addEventListener('input',render);
 overlay.querySelector('.smp-cancel').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 const apply=()=>{scene.musicTrackIds=[...selected];delete scene.musicTrackId;panelsCore.persist();panelsCore.renderFolderTree();close();if(panelsCore.getScene().id===scene.id){if(selected.length)playSceneMusic(scene.id,false);else activateFolderMusic()}toast(selected.length?'Lista de música guardada para '+scene.name+'.':'La escena usará la música general de la carpeta.')};
 overlay.querySelector('.smp-save').onclick=apply;
 overlay.querySelector('.smp-general').onclick=()=>{selected.length=0;apply()};
 render();search.focus();
}
async function playSceneMusic(sceneId,toggle=true){
 const s=panelsCore.getState().scenes.find(x=>x.id===sceneId);if(!s)return;
 const playlist=sceneMusicTracks(s);
 if(!playlist.length){if(toggle){await selectSceneMusic(sceneId);return}activateFolderMusic();return}
 const a=$('#folderAudio'),scope='scene:'+s.id;
 if(dmMusicPlaylistScope===scope&&playlist.some(t=>t.id===dmMusicCurrentId)){if(toggle){const button=document.querySelector('[data-scene-play="'+sceneId+'"]');if(a.paused){a.play().then(()=>{if(button)button.textContent='Ⅱ'}).catch(()=>toast('No se pudo reproducir la canción.'))}else{a.pause();if(button)button.textContent='▶'}}return}
 try{
  const target=Number($('#musicVolume')?.value??a.volume??.6);
  const fade=async(from,to,duration)=>{const steps=12;for(let i=1;i<=steps;i++){a.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps));await new Promise(resolve=>setTimeout(resolve,duration/steps))}};
  await fade(a.volume,0,220);a.volume=target;
  await playMusic(0,playlist,scope);
  const button=document.querySelector('[data-scene-play="'+sceneId+'"]');if(button)button.textContent='Ⅱ';if($('#rightMusicPlay'))$('#rightMusicPlay').textContent='Ⅱ';
 }catch(e){toast(e.message||'No se pudo reproducir la música.')}
}
function activateFolderMusic(){
 const f=panelsCore.getFolder();if(!f)return;
 const currentScene=panelsCore.getScene();if(!currentScene)return;
 const sceneTracks=sceneMusicTracks(currentScene);if(sceneTracks.length){activeAudioFolder=f.id;if(dmMusicPlaylistScope!=='scene:'+currentScene.id)playSceneMusic(currentScene.id,false);return}
 const folderTracks=f.musicTracks||[];if(folderTracks.length){activeAudioFolder=f.id;if(dmMusicPlaylistScope!=='folder:'+f.id)playMusic(0,folderTracks,'folder:'+f.id);return}
 if(dmMusicPlaylistScope?.startsWith('scene:')||dmMusicPlaylistScope?.startsWith('folder:')){const audio=$('#folderAudio');audio?.pause();dmMusicPlaylist=null;dmMusicPlaylistScope=null;dmMusicCurrentId=null;dmMusicSceneId=null}
 if(activeAudioFolder===f.id)return;
 const audio=$('#folderAudio');if(!audio)return;activeAudioFolder=f.id;
 if(f.musicUrl){if(audio.src!==new URL(f.musicUrl,location.href).href)audio.src=f.musicUrl;audio.play().catch(()=>toast('Pulsa reproducir para iniciar la música de esta carpeta.'))}
}
document.querySelectorAll('[data-module]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-module]').forEach(x=>x.classList.toggle('active',x===b));openModule(b.dataset.module)});
$('#rightMusicPrev').onclick=()=>musicStep(-1);$('#rightMusicNext').onclick=()=>musicStep(1);$('#rightMusicPlay').onclick=async()=>{const a=$('#folderAudio');if(a.paused){if(sceneMusicTracks(panelsCore.getScene()).length)await playSceneMusic(panelsCore.getScene().id,true);else if(!dmMusicCurrentId&&musicList().length)await playMusic(0,musicList(),'folder:'+panelsCore.getFolder().id);else a.play().catch(()=>toast('No se pudo iniciar la música.'));}else a.pause();$('#rightMusicPlay').textContent=a.paused?'▶':'Ⅱ'};$('#rightMusicVolume').oninput=e=>{const value=+e.target.value;$('#folderAudio').volume=value;const slider=$('#musicVolume');if(slider)slider.value=String(value)};
$('#closeModule').onclick=closeModule;$('#settingsBtn').onclick=()=>openModule('Ajustes');$('#campaignName').onclick=()=>{panelsCore.persist();$('.app').classList.add('hidden');$('#campaignScreen').classList.remove('hidden');panelsCore.renderCampaigns()};
function renderSceneCharacterList(characters){
 const box=$('#sceneCharacterList');if(!box)return;
 box.innerHTML=characters.length?characters.map(ch=>'<div class="module-row character-choice"><span><b>'+esc(ch.name)+'</b><small>'+esc(ch.className||'Aventurero')+' · Nivel '+esc(ch.level||1)+' · PG '+esc(ch.hp)+'/'+esc(ch.maxHp)+' · CA '+esc(ch.ac)+'</small></span><span class="character-choice-actions"><button class="module-btn" data-character-token="'+esc(ch.id)+'">Crear token</button><button class="module-btn" data-character-card="'+esc(ch.id)+'">Mini ficha</button><button class="module-btn character-statblock-action" data-character-statblock="'+esc(ch.id)+'">Crear statblock</button></span></div>').join(''):'<p>No hay personajes guardados. Crea uno para poder añadirlo a la escena.</p>';
 box.querySelectorAll('[data-character-token]').forEach(b=>b.onclick=()=>placeCharacterInScene(b.dataset.characterToken,'token'));
 box.querySelectorAll('[data-character-card]').forEach(b=>b.onclick=()=>placeCharacterInScene(b.dataset.characterCard,'card'));
 box.querySelectorAll('[data-character-statblock]').forEach(b=>b.onclick=()=>placeCharacterStatblock(b.dataset.characterStatblock));
}
function placeCharacterInScene(id,mode){
 const ch=sceneCharacters.find(x=>String(x.id)===String(id));if(!ch)return;
 const layer=panelsCore.getScene().layers.find(x=>x.kind==='Tokens')||panelsCore.getScene().layers[panelsCore.getSelectedLayer()]||panelsCore.getScene().layers[0];
 const v=panelsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({...(mode==='card'?JSON.parse(JSON.stringify(ch)):{}),type:mode==='token'?'token':'character-card',characterId:ch.id,name:ch.name,portrait:ch.portrait||'',className:ch.className||'',level:ch.level||1,hp:Number(ch.hp)||0,maxHp:Number(ch.maxHp)||0,tempHp:Number(ch.tempHp)||0,ac:Number(ch.ac)||0,foe:false,x:Math.round((v.x+(Math.random()-.5)*400)/50)*50,y:Math.round((v.y+(Math.random()-.5)*300)/50)*50});
 layer.visible=true;panelsCore.render();panelsCore.persist();toast((mode==='token'?'Token':'Mini ficha')+' de '+ch.name+' añadido a la escena.');
}
function addTokenFromModule(name){let l=panelsCore.getScene().layers.find(x=>x.kind==='Tokens')||panelsCore.getScene().layers[0];l.items.push({type:'token',name,foe:true,x:2000,y:1500});panelsCore.render();panelsCore.persist();toast(name+' añadido a la escena.')}
 function placeCharacterStatblock(id){
  const ch=sceneCharacters.find(x=>String(x.id)===String(id));if(!ch)return;
  const scoreObject=ch.abilityScores||ch.abilities||ch.stats||{};
  const abilityKeys=[['STR','strength'],['DEX','dexterity'],['CON','constitution'],['INT','intelligence'],['WIS','wisdom'],['CHA','charisma']];
  const lines=[];
  const species=ch.speciesName||ch.species||ch.raceName||ch.race||'';
  const className=ch.className||ch.class||'';
  if(species||className)lines.push([species,className,ch.level?'nivel '+ch.level:null].filter(Boolean).join(' · '));
  if(ch.ac!==undefined&&ch.ac!==null&&ch.ac!=='')lines.push('AC '+ch.ac);
  if(ch.hp!==undefined||ch.maxHp!==undefined)lines.push('HP '+(ch.hp??0)+' / '+(ch.maxHp??ch.hp??0));
  if(ch.speed)lines.push('Speed '+ch.speed);
  if(ch.initiative!==undefined&&ch.initiative!==null&&ch.initiative!=='')lines.push('Initiative '+ch.initiative);
  if(ch.proficiencyBonus!==undefined&&ch.proficiencyBonus!==null)lines.push('Proficiency Bonus +'+ch.proficiencyBonus);
  const abilityLines=abilityKeys.map(([abbr,key])=>{
   const raw=scoreObject[key]??scoreObject[abbr]??ch[key]??ch[abbr.toLowerCase()];
   const value=typeof raw==='object'&&raw!==null?(raw.score??raw.value??raw.total):raw;
   if(value===undefined||value===null||value==='')return null;
   const n=Number(value),mod=Number.isFinite(n)?Math.floor((n-10)/2):null;
   return abbr+' '+value+(mod===null?'':' ('+(mod>=0?'+':'')+mod+')');
  }).filter(Boolean);
  if(abilityLines.length)lines.push(...abilityLines);
  const traits=Array.isArray(ch.traits)?ch.traits:[];
  if(traits.length){lines.push('TRAITS');traits.forEach(t=>{const name=t.name||t.title||'Rasgo';const description=t.value||t.description||'';lines.push(name+'.'+(description?' '+description:''))})}
  const attacks=Array.isArray(ch.attacks)?ch.attacks:[];
  if(attacks.length){lines.push('ACTIONS');attacks.forEach(a=>lines.push((a.name||a.label||'Ataque')+'. '+(a.description||a.damage||'')))}
  if(!lines.length)lines.push('Character');
  const layer=panelsCore.getScene().layers.find(x=>x.kind==='Tokens')||panelsCore.getScene().layers[panelsCore.getSelectedLayer()]||panelsCore.getScene().layers[0];
  const v=panelsCore.getScene().viewport||{x:2000,y:1500};
  layer.items.push({type:'statblock',name:ch.name||'Personaje',cr:className||'Personaje',statBlock:lines.join('\n'),characterId:ch.id,x:Math.round((v.x+80)/50)*50,y:Math.round(v.y/50)*50});
  layer.visible=true;panelsCore.render();panelsCore.persist();toast('Statblock de '+(ch.name||'personaje')+' añadido a la escena.');
 }

function filterModule(q){document.querySelectorAll('#moduleResults .module-row').forEach(r=>r.classList.toggle('hidden',!r.textContent.toLowerCase().includes(q.toLowerCase())))}
function roll(d){let max=Number(d.slice(1));let n=Math.floor(Math.random()*max)+1;$('#rollResult').textContent=n+' ('+d+')'}
function toast(msg){let e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.append(e);setTimeout(()=>e.remove(),2200)}
panelsCore.ensureFolders(panelsCore.getState());panelsCore.renderCampaigns();
panelsCore.registerModule('panels',{openModule,closeModule,addSceneNote,editSceneNote,selectSceneMusic,playSceneMusic,activateFolderMusic,getCharacters:()=>sceneCharacters,toast});
})();
