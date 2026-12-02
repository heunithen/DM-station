(function(){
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
  if(action==='open'&&ref.kind==='rail'){openModule(ref.name);return}
  if(action==='close'){closeModule();return}
  const node=ref.node;if(!node)return;
  const content=(node.innerText||'').trim();
  if(action==='copy'){try{await navigator.clipboard.writeText(content);toast('Contenido copiado.')}catch(err){toast('No se pudo acceder al portapapeles.')}return}
  if(action==='note'){const title=ref.name||'Referencia';const layer=scene().layers[selectedLayer]||scene().layers[0],v=scene().viewport||{x:2000,y:1500};layer.items.push({type:'note',name:title.slice(0,80),text:content.slice(0,1800),color:'blue',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;render();persist();toast('Referencia añadida como nota a la escena.')}
 });
})();
