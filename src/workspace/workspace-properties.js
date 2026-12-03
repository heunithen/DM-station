(function(){
'use strict';
const $=s=>document.querySelector(s);
const core=window.DMWorkspaceCore;
if(!core)return;
let activeTab='elements';
let pendingChanges={};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=(value,fallback=0)=>Number.isFinite(Number(value))?Number(value):fallback;
function setTab(name){
 activeTab=name;
 const elements=name==='elements';
 $('#elementsTab')?.classList.toggle('active',elements);
 $('#propertiesTab')?.classList.toggle('active',!elements);
 $('#elementsTab')?.setAttribute('aria-selected',String(elements));
 $('#propertiesTab')?.setAttribute('aria-selected',String(!elements));
 const elementsPane=$('#elementsPane'),propertiesPane=$('#propertiesPane');
 if(elementsPane){elementsPane.classList.toggle('hidden',!elements);elementsPane.setAttribute('aria-hidden',String(!elements));}
 if(propertiesPane){propertiesPane.classList.toggle('hidden',elements);propertiesPane.setAttribute('aria-hidden',String(elements));}
 if(!elements){render();requestAnimationFrame(render);}
}
const elementsTab=$('#elementsTab'),propertiesTab=$('#propertiesTab');
if(elementsTab)elementsTab.onclick=()=>setTab('elements');
if(propertiesTab)propertiesTab.onclick=()=>setTab('properties');
document.querySelector('.rail-edit-tools')?.addEventListener('click',()=>{if(activeTab==='properties')render()});
function field(label,key,value,type='text',attrs=''){
 return '<label class="properties-field">'+label+'<input data-property="'+key+'" type="'+type+'" value="'+esc(value??'')+'" '+attrs+'></label>';
}
function check(label,key,value){
 return '<label class="properties-check"><input data-property="'+key+'" type="checkbox" '+(value?'checked':'')+'> '+label+'</label>';
}
function section(title,body){return '<section class="properties-section"><h4>'+title+'</h4>'+body+'</section>';}
function renderToolOptions(selected,item){
 const tool=core.getWorkspaceTool?.()||'select';
 const data={
  select:['Selección','Selecciona un elemento en la escena o desde la lista Elementos para editar sus propiedades.'],
  scale:['Escalar','Ajusta el tamaño del elemento seleccionado. También puedes usar la herramienta Escalar y arrastrar sobre el objeto.'],
  delete:['Eliminar','Elimina el elemento seleccionado de la escena. Esta acción no se puede deshacer.'],
  lock:['Bloquear','Bloquea el elemento seleccionado para evitar que se mueva o desbloquéalo para volver a editarlo.']
 }[tool]||['Herramienta','No hay opciones adicionales para esta herramienta.'];
 let controls='';
 if(tool==='scale'&&item){
  controls=section('Tamaño',field('Escala (%)','toolScale',Math.round(number(item.scale,1)*100),'number','min="10" max="1000" step="5"')+'<p class="properties-hint">100 % corresponde al tamaño original.</p><div class="properties-actions"><button type="button" data-property-action="apply-scale">Aplicar tamaño</button></div>');
 }else if(tool==='delete'&&item){
  controls=section('Elemento seleccionado','<p class="properties-hint">'+esc(item.name||'Elemento')+'</p><div class="properties-actions"><button type="button" class="danger" data-property-action="delete">Eliminar elemento</button></div>');
 }else if(tool==='lock'&&item){
  controls=section('Elemento seleccionado','<p class="properties-hint">'+esc(item.name||'Elemento')+'</p><div class="properties-actions"><button type="button" data-property-action="toggle-lock">'+(item.locked?'Desbloquear elemento':'Bloquear elemento')+'</button></div>');
 }else if(tool==='select'&&item){
  controls=section('Selección','<p class="properties-hint">'+esc(item.name||'Elemento')+' está seleccionado. Cambia a la herramienta Mover para editar sus propiedades.</p>');
 }else if(tool!=='select'&&!item){
  controls='<div class="properties-empty">Selecciona un elemento de la escena para utilizar esta herramienta.</div>';
 }
 return '<div class="properties-heading"><span class="properties-type-icon">⚙</span><div><strong>'+data[0]+'</strong><small>Opciones de herramienta</small></div></div><div class="properties-empty">'+data[1]+'</div>'+controls;
}
function render(){
 const box=$('#propertiesContent');if(!box||activeTab!=='properties')return;
 const selected=core.getSelectedItem?.(),scene=core.getScene?.();
 const item=selected&&scene?.layers?.[selected.layer]?.items?.[selected.item];
 const tool=core.getWorkspaceTool?.()||'select';
 if(!item){box.innerHTML=renderToolOptions(selected,item);return;}
 const type=item.type||'elemento';
 const labels={token:'Token',note:'Nota',map:'Mapa',image:'Imagen', 'character-card':'Mini ficha','spell-card':'Tarjeta de conjuro','rule-card':'Tarjeta de regla',statblock:'Bloque de estadísticas'};
 const icons={token:'♙',note:'▤',map:'▦',image:'▧','character-card':'▣','spell-card':'✧','rule-card':'▤',statblock:'♜'};
 let body='';
 body+=section('Identificación',field('Nombre','name',item.name||''));
 body+=section('Transformación','<div class="properties-grid">'+field('Posición X','x',number(item.x),'number','step="1"')+field('Posición Y','y',number(item.y),'number','step="1"')+field('Escala','scale',number(item.scale,1),'number','min="0.1" max="10" step="0.05"')+'</div>');
 if(type==='token'){
  body+=section('Estadísticas','<div class="properties-grid">'+field('PG actuales','hp',number(item.hp),'number','min="0" step="1"')+field('PG máximos','maxHp',number(item.maxHp),'number','min="0" step="1"')+field('PG temporales','tempHp',number(item.tempHp),'number','min="0" step="1"')+field('Clase de armadura','ac',number(item.ac),'number','min="0" step="1"')+'</div>'+check('Criatura adversaria','foe',item.foe));
 }else if(type==='note'){
  body+=section('Contenido','<label class="properties-field">Texto<textarea data-property="text">'+esc(Object.prototype.hasOwnProperty.call(pendingChanges,'text')?pendingChanges.text:(item.text||''))+'</textarea></label><label class="properties-field">Color<select data-property="color"><option value="yellow" '+((Object.prototype.hasOwnProperty.call(pendingChanges,'color')?pendingChanges.color:item.color||'yellow')==='yellow'?'selected':'')+'>Amarillo</option><option value="blue" '+((Object.prototype.hasOwnProperty.call(pendingChanges,'color')?pendingChanges.color:item.color)==='blue'?'selected':'')+'>Azul</option><option value="green" '+((Object.prototype.hasOwnProperty.call(pendingChanges,'color')?pendingChanges.color:item.color)==='green'?'selected':'')+'>Verde</option><option value="pink" '+((Object.prototype.hasOwnProperty.call(pendingChanges,'color')?pendingChanges.color:item.color)==='pink'?'selected':'')+'>Rosa</option><option value="purple" '+((Object.prototype.hasOwnProperty.call(pendingChanges,'color')?pendingChanges.color:item.color)==='purple'?'selected':'')+'>Violeta</option></select></label>');
 }else if(type==='map'||type==='image'){
  body+=section('Imagen',field('Ancho (px)','width',number(item.width,1000),'number','min="50" step="10"')+(type==='map'?'<p class="properties-hint">La cuadrícula se configura sobre este mapa y no modifica la cuadrícula global de la escena.</p>':''));
  if(type==='map'){
   const g=item.gridSettings||{};
   body+=section('Cuadrícula del mapa',check('Mostrar cuadrícula','gridEnabled',g.enabled!==false)+'<div class="properties-grid">'+field('Tamaño de celda','gridSize',number(g.size,50),'number','min="1" step="1"')+field('Grosor','gridThickness',number(g.thickness,1),'number','min="0.1" step="0.1"')+field('Desplazamiento X','gridOffsetX',number(g.offsetX),'number','step="1"')+field('Desplazamiento Y','gridOffsetY',number(g.offsetY),'number','step="1"')+'</div><label class="properties-field">Color de cuadrícula<input data-property="gridColor" type="color" value="'+esc(g.color||'#ffffff')+'"></label>'+field('Opacidad (%)','gridOpacity',number(g.opacity,55),'number','min="0" max="100" step="1"'));
  }
 }else if(type==='character-card'){
  body+=section('Personaje','<p class="properties-hint">Mini ficha vinculada a '+esc(item.name||'un personaje')+'. Los datos de juego se administran desde la ficha completa.</p>'+field('Puntos de golpe actuales','hp',number(item.hp),'number','min="0" step="1"')+field('Puntos de golpe máximos','maxHp',number(item.maxHp),'number','min="0" step="1"')+field('Clase de armadura','ac',number(item.ac),'number','min="0" step="1"'));
 }else if(type==='spell-card'||type==='rule-card'||type==='statblock'){
  body+=section('Presentación','<p class="properties-hint">El contenido de esta tarjeta procede de la biblioteca de reglas. Aquí puedes cambiar su nombre, posición y tamaño en la escena.</p>');
 }
 body+=section('Comportamiento',check('Bloquear posición','locked',item.locked));
 body+='<div class="properties-actions"><button type="button" data-property-action="duplicate">Duplicar</button><button type="button" class="danger" data-property-action="delete">Eliminar</button></div>';
 box.innerHTML='<div class="properties-heading"><span class="properties-type-icon">'+(icons[type]||'◇')+'</span><div><strong>'+esc(item.name||labels[type]||'Elemento')+'</strong><small>'+esc(labels[type]||'Elemento')+' · '+esc(scene.layers[selected.layer]?.name||'Capa')+'</small></div></div>'+body;
}
function stageItemChange(key,value){
 pendingChanges[key]=value;
 const actions=$('#propertiesContent .properties-edit-actions');
 if(actions)actions.dataset.dirty='true';
}
function applyPendingChanges(){
 const selected=core.getSelectedItem?.(),scene=core.getScene?.(),item=selected&&scene?.layers?.[selected.layer]?.items?.[selected.item];
 if(!item)return;
 Object.entries(pendingChanges).forEach(([key,value])=>{
  if(['x','y','scale','width','hp','maxHp','tempHp','ac','gridSize','gridThickness','gridOffsetX','gridOffsetY','gridOpacity'].includes(key)){
   const n=Number(value);if(!Number.isFinite(n))return;
   if(key==='scale')item.scale=Math.max(.1,Math.min(10,n));
   else if(key==='width')item.width=Math.max(50,n);
   else if(key==='gridSize'){item.gridSettings||={};item.gridSettings.size=Math.max(1,n)}
   else if(key==='gridThickness'){item.gridSettings||={};item.gridSettings.thickness=Math.max(.1,n)}
   else if(key==='gridOffsetX'||key==='gridOffsetY'){item.gridSettings||={};item.gridSettings[key==='gridOffsetX'?'offsetX':'offsetY']=n}
   else if(key==='gridOpacity'){item.gridSettings||={};item.gridSettings.opacity=Math.max(0,Math.min(100,n))}
   else item[key]=Math.max(0,n);
  }else if(key==='gridEnabled'||key==='locked'||key==='foe'){
   if(key==='gridEnabled'){item.gridSettings||={};item.gridSettings.enabled=!!value}
   else item[key]=!!value;
  }else if(key==='gridColor'){item.gridSettings||={};item.gridSettings.color=value}
  else item[key]=value;
 });
 if(item.type==='map'&&item.gridSettings)item.gridSvg=core.buildMapGridSvg(item.imageWidth||1000,item.imageHeight||1000,item.gridSettings);
 pendingChanges={};core.render();core.persist();render();
}
$('#propertiesContent')?.addEventListener('input',e=>{
 const input=e.target.closest('[data-property]');if(!input||input.type==='checkbox')return;
 stageItemChange(input.dataset.property,input.value);
});
$('#propertiesContent')?.addEventListener('change',e=>{
 const input=e.target.closest('[data-property]');if(!input)return;
 stageItemChange(input.dataset.property,input.type==='checkbox'?input.checked:input.value);
});
$('#propertiesContent')?.addEventListener('click',e=>{
 const button=e.target.closest('[data-property-action]');if(!button)return;
 const action=button.dataset.propertyAction;
 if(action==='apply'){applyPendingChanges();return;}
 if(action==='discard'){pendingChanges={};render();return;}
 const selected=core.getSelectedItem?.(),scene=core.getScene?.(),item=selected&&scene?.layers?.[selected.layer]?.items?.[selected.item];
 if(!item)return;
 if(action==='duplicate'){
  const copy=JSON.parse(JSON.stringify(item));copy.x=number(copy.x)+50;copy.y=number(copy.y)+50;delete copy.locked;
  scene.layers[selected.layer].items.push(copy);
  core.setSelectedItem({layer:selected.layer,item:scene.layers[selected.layer].items.length-1});
 }else if(action==='delete'){
  if(item.locked){core.notify('Desbloquea el elemento antes de eliminarlo.');return;}
  if(!confirm('¿Eliminar «'+(item.name||'este elemento')+'» de la escena?'))return;
  scene.layers[selected.layer].items.splice(selected.item,1);pendingChanges={};core.setSelectedItem(null);
 }else return;
 core.render();core.persist();render();
});
document.addEventListener('dm-workspace-tool-change',()=>{if(activeTab==='properties')render();});
document.addEventListener('dm-workspace-selection-change',()=>{if(activeTab==='properties')render();});
core.registerModule('properties',{render});
setTab('elements');
})();
