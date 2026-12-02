(function(){
'use strict';
const core=window.DMWorkspaceCore;
if(!core)throw new Error('DM Station: falta el núcleo para iniciar Bitácora.');
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WORDS=/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu;
function wordCount(value){return [...String(value||'').matchAll(WORDS)].length}
function splitPage(value){
 const text=String(value||''),matches=[...text.matchAll(WORDS)];
 if(matches.length<=1000)return [text,''];
 const end=matches[999].index+matches[999][0].length;
 return [text.slice(0,end),text.slice(end).replace(/^\s+/u,'')];
}
function makeId(prefix){return prefix+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)}
function newPage(number){return {id:makeId('journal-page'),title:'Página '+number,createdAt:Date.now(),content:''}}
function newSession(number){return {id:makeId('journal-session'),title:'Sesión '+number,createdAt:Date.now(),pages:[newPage(1)]}}
function journal(){
 const state=core.getState();
 if(!state.journal||!Array.isArray(state.journal.sessions))state.journal={sessions:[],activeSessionId:null,activePageId:null};
 const data=state.journal;
 if(!data.sessions.length)data.sessions.push(newSession(1));
 let session=data.sessions.find(x=>x.id===data.activeSessionId)||data.sessions[0];
 if(!Array.isArray(session.pages))session.pages=[];
 if(!session.pages.length)session.pages.push(newPage(1));
 let page=session.pages.find(x=>x.id===data.activePageId)||session.pages[0];
 data.activeSessionId=session.id;data.activePageId=page.id;
 return {data,session,page};
}
let saveTimer=null;
function saveSoon(){
 const status=$('#journalSaveStatus');if(status)status.textContent='Guardando…';
 clearTimeout(saveTimer);
 saveTimer=setTimeout(async()=>{
  try{await core.persist();const live=$('#journalSaveStatus');if(live)live.textContent='Guardado automáticamente'}
  catch(error){const live=$('#journalSaveStatus');if(live)live.textContent='No se pudo guardar'}
 },350);
}
function updateLinkedNotes(page){
 const state=core.getState();
 (state.scenes||[]).forEach(scene=>(scene.layers||[]).forEach(layer=>(layer.items||[]).forEach(item=>{
  if(item.type==='note'&&item.journalPageId===page.id){item.name=page.title||'Página de bitácora';item.text=page.content||''}
 }))));
 document.querySelectorAll('[data-journal-page="'+page.id+'"]').forEach(node=>{
  const title=node.querySelector('b'),body=node.querySelector('small');
  if(title)title.textContent=page.title||'Página de bitácora';
  if(body)body.textContent=page.content||'';
 });
}
function dateLabel(value){return new Date(value||Date.now()).toLocaleDateString('es-CL',{day:'2-digit',month:'short',year:'numeric'})}
function getContent(){
 const {data,session,page}=journal();
 const sessions=data.sessions.map((s,i)=>'<button type="button" class="journal-session-link'+(s.id===session.id?' active':'')+'" data-journal-session-select="'+esc(s.id)+'"><b>'+esc(s.title||('Sesión '+(i+1)))+'</b><small>'+s.pages.length+' hoja(s) · '+dateLabel(s.createdAt)+'</small></button>').join('');
 const pages=session.pages.map((p,i)=>'<button type="button" class="journal-page-link'+(p.id===page.id?' active':'')+'" data-journal-page-select="'+esc(p.id)+'"><span><b>'+esc(p.title||('Página '+(i+1)))+'</b><small>'+wordCount(p.content)+' / 1.000 palabras</small></span><small>'+dateLabel(p.createdAt)+'</small></button>').join('');
 return '<div class="journal-tool"><header class="journal-toolbar"><div><p class="journal-eyebrow">REGISTRO DE CAMPAÑA</p><h2>Bitácora</h2><p class="journal-intro">Registra los acontecimientos de la aventura. Cada hoja se guarda de forma independiente.</p></div><span id="journalSaveStatus" class="journal-save-status">Guardado local</span></header><div class="journal-session-bar"><label>Nombre de la sesión <input id="journalSessionTitle" class="module-input" maxlength="100" value="'+esc(session.title)+'"></label><button type="button" id="journalNewSession" class="module-btn primary">＋ Nueva sesión</button><button type="button" id="journalDeleteSession" class="module-btn journal-danger">Eliminar sesión</button></div><div class="journal-layout"><aside class="journal-pages"><section class="journal-session-list"><div class="journal-pages-head"><b>Sesiones</b></div><div id="journalSessionList">'+sessions+'</div></section><section class="journal-page-list-section"><div class="journal-pages-head"><b>Hojas de la sesión</b><button type="button" id="journalNewPage" class="module-btn">＋ Hoja</button></div><div id="journalPageList">'+pages+'</div></section></aside><section class="journal-editor"><div class="journal-page-meta"><span>HOJA '+(session.pages.findIndex(p=>p.id===page.id)+1)+' · '+dateLabel(page.createdAt)+'</span><button type="button" id="journalDeletePage" class="module-btn journal-danger">Eliminar hoja</button></div><input id="journalPageTitle" class="journal-title-input" maxlength="120" value="'+esc(page.title||'')+'" placeholder="Título de la hoja" aria-label="Título de la hoja"><textarea id="journalPageContent" class="journal-content-input" spellcheck="true" placeholder="Escribe aquí lo que sucede en la campaña…">'+esc(page.content||'')+'</textarea><footer class="journal-editor-footer"><span id="journalWordCount">'+wordCount(page.content)+' / 1.000 palabras</span><button type="button" id="journalPlaceNote" class="module-btn primary">Colocar esta hoja en la escena</button></footer></section></div><p class="journal-footnote">Al superar las 1.000 palabras, el texto restante pasa automáticamente a una hoja nueva. Las hojas colocadas en escenas permanecen vinculadas a su original.</p></div>';
}
function render(){const box=$('#moduleBody');if(!box)return;box.innerHTML=getContent();bind()}
function bind(){
 const root=$('#moduleBody');if(!root)return;
 root.querySelectorAll('[data-journal-session-select]').forEach(button=>button.onclick=()=>{
  const {data}=journal(),target=data.sessions.find(x=>x.id===button.dataset.journalSessionSelect);if(!target)return;
  data.activeSessionId=target.id;data.activePageId=target.pages[0]?.id||null;render();saveSoon();
 });
 root.querySelectorAll('[data-journal-page-select]').forEach(button=>button.onclick=()=>{
  const {data,session}=journal();data.activeSessionId=session.id;data.activePageId=button.dataset.journalPageSelect;render();
 });
 $('#journalSessionTitle').oninput=e=>{const {session}=journal();session.title=e.target.value;const active=document.querySelector('.journal-session-link.active b');if(active)active.textContent=session.title||'Sesión';saveSoon()};
 $('#journalPageTitle').oninput=e=>{const {page}=journal();page.title=e.target.value;updateLinkedNotes(page);const active=document.querySelector('.journal-page-link.active b');if(active)active.textContent=page.title||'Página';saveSoon()};
 $('#journalPageContent').oninput=e=>{
  const {data,session,page}=journal(),[kept,overflow]=splitPage(e.target.value);
  if(overflow){
   page.content=kept;e.target.value=kept;
   const index=session.pages.findIndex(p=>p.id===page.id);
   let remaining=overflow,last=null,insertAt=index+1,pageNumber=index+2;
   while(remaining){
    const [part,rest]=splitPage(remaining),next=newPage(pageNumber++);
    next.content=part;session.pages.splice(insertAt++,0,next);last=next;remaining=rest;
   }
   data.activePageId=last.id;data.activeSessionId=session.id;updateLinkedNotes(page);saveSoon();render();
   const editor=$('#journalPageContent');if(editor){editor.focus();editor.setSelectionRange(0,0)}
   return;
  }
  page.content=e.target.value;
  const count=wordCount(page.content),counter=$('#journalWordCount');if(counter)counter.textContent=count+' / 1.000 palabras';
  updateLinkedNotes(page);saveSoon();
 };
 $('#journalNewSession').onclick=()=>{
  const {data}=journal(),entry=newSession(data.sessions.length+1);
  data.sessions.push(entry);data.activeSessionId=entry.id;data.activePageId=entry.pages[0].id;saveSoon();render();
 };
 $('#journalNewPage').onclick=()=>{
  const {data,session}=journal(),entry=newPage(session.pages.length+1);
  session.pages.push(entry);data.activeSessionId=session.id;data.activePageId=entry.id;saveSoon();render();
 };
 $('#journalDeletePage').onclick=()=>{
  const {data,session,page}=journal();
  if(!confirm('¿Eliminar «'+(page.title||'esta hoja')+'» y las notas vinculadas que hayas colocado en escenas? Esta acción no se puede deshacer.'))return;
  session.pages=session.pages.filter(x=>x.id!==page.id);removeLinkedNotes([page.id]);
  if(!session.pages.length)session.pages.push(newPage(1));
  data.activePageId=session.pages[0].id;data.activeSessionId=session.id;saveSoon();render();core.render();
 };
 $('#journalDeleteSession').onclick=()=>{
  const {data,session}=journal();
  if(!confirm('¿Eliminar «'+(session.title||'esta sesión')+'», todas sus hojas y las notas vinculadas colocadas en escenas? Esta acción no se puede deshacer.'))return;
  removeLinkedNotes(session.pages.map(p=>p.id));data.sessions=data.sessions.filter(x=>x.id!==session.id);
  if(!data.sessions.length)data.sessions.push(newSession(1));
  data.activeSessionId=data.sessions[0].id;data.activePageId=data.sessions[0].pages[0].id;saveSoon();render();core.render();
 };
 $('#journalPlaceNote').onclick=()=>{
  const {page}=journal(),scene=core.getScene();if(!scene)return;
  let layer=scene.layers.find(x=>x.kind==='Notas');
  if(!layer){layer={name:'Notas y marcadores',kind:'Notas',visible:true,items:[]};scene.layers.push(layer)}
  const view=scene.viewport||{x:2000,y:1500};layer.visible=true;
  layer.items.push({type:'note',name:page.title||'Página de bitácora',text:page.content||'',color:'yellow',journalPageId:page.id,x:Math.round((view.x+120)/50)*50,y:Math.round((view.y+80)/50)*50});
  core.render();core.persist();core.notify('Hoja colocada en la escena y vinculada a la Bitácora.');
 };
}
function removeLinkedNotes(ids){
 const state=core.getState(),set=new Set(ids);
 (state.scenes||[]).forEach(scene=>(scene.layers||[]).forEach(layer=>layer.items=(layer.items||[]).filter(item=>!set.has(item.journalPageId))));
}
core.registerModule('journal',{getContent,init:()=>{render();saveSoon()}});
})();