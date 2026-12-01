import { CharacterStorageHTML } from './storage.js';
import { loadCatalog, catalogName, catalogDescription } from './data-catalog.js';

const views = ['library','builder','compendium','progress'];
const list = document.querySelector('#character-list');
const form = document.querySelector('#character-form');
const message = document.querySelector('#form-message');
const catalogList = document.querySelector('#catalog-list');
const catalogSearch = document.querySelector('#catalog-search');
const catalogType = document.querySelector('#catalog-type');
let catalogRows = [];

async function readCharacters() { return CharacterStorageHTML.list(); }
async function renderLibrary() {
  list.replaceChildren();
  try {
    const characters = await readCharacters();
    if (!characters.length) {
      const empty = document.createElement('div');
      empty.className='empty-state';
      empty.textContent='Todavía no hay personajes de prueba. Crea uno para comprobar el guardado local.';
      list.append(empty); return;
    }
    for (const character of characters) {
      const card=document.createElement('article'); card.className='character-card';
      const title=document.createElement('h3'); title.textContent=character.name;
      const details=document.createElement('p'); details.textContent=[character.species||'Especie pendiente',character.characterClass||'Clase pendiente','Nivel '+character.level].join(' · ');
      const concept=document.createElement('p'); concept.textContent=character.concept||'Sin concepto registrado.';
      const actions=document.createElement('div'); actions.className='card-actions';
      const remove=document.createElement('button'); remove.type='button'; remove.className='delete-button'; remove.textContent='Eliminar borrador';
      remove.addEventListener('click',async()=>{if(!confirm('¿Eliminar este borrador experimental?'))return;await CharacterStorageHTML.remove(character.id);await renderLibrary();});
      actions.append(remove);card.append(title,details,concept,actions);list.append(card);
    }
  } catch(error) { showLibraryError(error); }
}
function showLibraryError(error) {
  const box=document.createElement('div');box.className='empty-state';box.textContent='Error al abrir la biblioteca: '+error.message;list.replaceChildren(box);
}
function showView(name) {
  for(const view of views) document.querySelector('#'+view).classList.toggle('active',view===name);
  document.querySelectorAll('[data-view]').forEach(button=>button.classList.toggle('active',button.dataset.view===name));
  if(name==='compendium') loadAndRenderCatalog();
}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.go)));

form.addEventListener('submit',async event=>{
  event.preventDefault();
  const data=new FormData(form),name=String(data.get('name')||'').trim();
  if(!name){message.textContent='Escribe un nombre para el personaje.';return;}
  const character={name,species:String(data.get('species')||'').trim(),characterClass:String(data.get('characterClass')||'').trim(),level:Math.max(1,Math.min(20,Number(data.get('level'))||1)),concept:String(data.get('concept')||'').trim()};
  try {
    await CharacterStorageHTML.save(character);
    form.reset();form.elements.level.value='1';
    message.textContent='Borrador guardado en IndexedDB experimental.';
    await renderLibrary();showView('library');
  } catch(error) { message.textContent='No se pudo guardar: '+error.message; }
});

function renderCatalog() {
  const term=catalogSearch.value.trim().toLocaleLowerCase('es');
  const filtered=catalogRows.filter(item=>{
    const name=catalogName(item),description=catalogDescription(item);
    return !term || (name+' '+description).toLocaleLowerCase('es').includes(term);
  }).slice(0,100);
  catalogList.replaceChildren();
  if(!filtered.length){const empty=document.createElement('div');empty.className='catalog-empty';empty.textContent='No hay resultados para esta búsqueda.';catalogList.append(empty);}
  for(const item of filtered){
    const entry=document.createElement('details');entry.className='catalog-entry';
    const summary=document.createElement('summary');summary.textContent=catalogName(item);
    const meta=document.createElement('span');meta.textContent=item.className ? item.className+' · Nivel '+(item.level||1) : item.level===0?'Truco':item.level?'Nivel '+item.level:item.type||item.school||item.cr||'';
    summary.append(meta);entry.append(summary);
    const description=document.createElement('p');description.textContent=catalogDescription(item)||'Sin descripción disponible.';
    entry.append(description);catalogList.append(entry);
  }
  document.querySelector('#catalog-count').textContent=filtered.length+' / '+catalogRows.length+' entradas';
}
async function loadAndRenderCatalog() {
  catalogList.replaceChildren();
  const loading=document.createElement('div');loading.className='catalog-empty';loading.textContent='Cargando catálogo…';catalogList.append(loading);
  try { catalogRows=await loadCatalog(catalogType.value);renderCatalog(); }
  catch(error){catalogList.textContent='No se pudo cargar el catálogo: '+error.message;}
}
catalogSearch.addEventListener('input',renderCatalog);
catalogType.addEventListener('change',loadAndRenderCatalog);
renderLibrary();
