(function(){
 const contextCore=window.DMWorkspaceCore;
 if(!contextCore)throw new Error('DM Station: falta la API del núcleo del workspace.');
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const menu=document.getElementById('sceneContextMenu');
 if(!menu)return;
 let target=null;
 function place(e,html){menu.innerHTML=html;menu.style.display='block';menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-6,e.clientX))+'px';menu.style.top=Math.max(6,Math.min(innerHeight-menu.offsetHeight-6,e.clientY))+'px'}
 document.addEventListener('contextmenu',e=>{
  const module=e.target.closest('.module');
  const rail=e.target.closest('[data-module]');
  if(!module&&!rail)return;
  e.preventDefault();e.stopPropagation();
  if(rail){target={kind:'rail',name:rail.dataset.module};place(e,'<div class="menu-caption">'+esc(target.name)+'</div><button data-extra-action="open">Abrir herramienta</button>');return}
  const block=e.target.closest('.spell-entry,.bestiary-entry,.rule-card,.module-row,.dm-card,.character-choice')||e.target.closest('.module-body');
  target={kind:'module',node:block||module.querySelector('.module-body')||module,name:block?.querySelector('b,h2,h3,h4')?.textContent||'Contenido'};
  place(e,'<div class="menu-caption">'+esc(target.name)+'</div><button data-extra-action="copy">Copiar contenido</button><button data-extra-action="note">Crear nota con este contenido</button><div class="menu-separator"></div><button data-extra-action="close">Cerrar herramienta</button>');
 },true);
 menu.addEventListener('click',async e=>{
  const b=e.target.closest('[data-extra-action]');if(!b||!target)return;
  const action=b.dataset.extraAction,ref=target;menu.style.display='none';
  if(action==='open'&&ref.kind==='rail'){contextCore.call('panels','openModule',ref.name);return}
  if(action==='close'){contextCore.call('panels','closeModule');return}
  const node=ref.node;if(!node)return;
  const content=(node.innerText||'').trim();
  if(action==='copy'){try{await navigator.clipboard.writeText(content);contextCore.notify('Contenido copiado.')}catch(err){contextCore.notify('No se pudo acceder al portapapeles.')}return}
  if(action==='note'){const title=ref.name||'Referencia';const layer=contextCore.getScene().layers[contextCore.getSelectedLayer()]||contextCore.getScene().layers[0],v=contextCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'note',name:title.slice(0,80),text:content.slice(0,1800),color:'blue',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;contextCore.render();contextCore.persist();contextCore.notify('Referencia añadida como nota a la escena.')}
 });
})();
