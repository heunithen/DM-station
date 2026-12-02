(function(){
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toolsCore = window.DMWorkspaceCore;
if (!toolsCore) throw new Error('DM Station: falta la API del núcleo del workspace.');
const DM_TOOL_DATA={spells:null,monsters:null,rules:null};
async function loadToolJson(path){
 const scriptUrl=[...document.scripts].find(script=>script.src.includes('/src/workspace/workspace-tools.js'))?.src;
 const appRoot=scriptUrl?new URL('../../',scriptUrl):new URL('./',document.baseURI);
 const assetUrl=new URL(String(path).replace(/^\.\//,''),appRoot);
 const response=await fetch(assetUrl.href,{cache:'no-store'});
 if(!response.ok)throw new Error('No se pudo cargar el catálogo ('+response.status+'): '+assetUrl.pathname);
 const data=await response.json();
 if(!Array.isArray(data)&&(!data||typeof data!=='object'))throw new Error('El archivo '+assetUrl.pathname+' no contiene datos JSON válidos.');
 return data;
}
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
  visibleSpells=list;$('#spellCount').textContent=list.length+' de '+DM_TOOL_DATA.spells.length+' conjuros';$('#spellResults').innerHTML=list.slice(0,160).map((sp,i)=>'<details class="spell-entry"><summary><span><b>'+esc(sp.name)+'</b><small>'+(sp.level===0?'TRUCO':'NIVEL '+sp.level)+' · '+esc(sp.school||'')+' · '+esc((sp.classes||[]).join(', '))+'</small></span><span class="spell-summary-meta">'+esc(sp.castingTime||'')+'<br>'+esc(sp.range||'')+'</span></summary><div class="spell-description"><div class="spell-card-ribbon"><span>'+(sp.level===0?'TRUCO':'NIVEL '+sp.level)+'</span><span>'+esc(sp.school||'Sin escuela')+'</span></div><div class="spell-card-stats"><div><small>LANZAMIENTO</small><b>'+esc(sp.castingTime||'—')+'</b></div><div><small>ALCANCE</small><b>'+esc(sp.range||'—')+'</b></div><div><small>COMPONENTES</small><b>'+esc(sp.components||'—')+'</b></div><div><small>DURACIÓN</small><b>'+esc(sp.duration||'—')+'</b></div></div><div class="spell-card-text">'+esc(sp.description||'').split(/\n\s*\n/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')+'</div><div class="spell-card-footer"><span>'+esc((sp.classes||[]).join(' · '))+'</span><button class="module-btn primary" data-spell-card="'+i+'">＋ Crear carta de conjuro</button></div></div></details>').join('')||'<p class="tool-empty">No hay conjuros que coincidan con esos filtros.</p>';
 };
 $('#spellResults').addEventListener('click',ev=>{const b=ev.target.closest('[data-spell-card]');if(!b)return;const sp=visibleSpells[+b.dataset.spellCard];if(!sp)return;const layer=toolsCore.getScene().layers.find(l=>l.kind==='Tokens')||toolsCore.getScene().layers[toolsCore.getSelectedLayer()]||toolsCore.getScene().layers[0],v=toolsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'spell-card',name:sp.name,level:sp.level,school:sp.school,castingTime:sp.castingTime,range:sp.range,components:sp.components,duration:sp.duration,special:sp.special||[],classes:sp.classes||[],description:sp.description||'',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;toolsCore.refreshSceneCanvas();toolsCore.persist();toolsCore.notify('Carta de '+sp.name+' añadida a la escena.')});
 ids.forEach(id=>$('#'+id).addEventListener(id==='spellSearch'||id==='spellRange'||id==='spellDuration'?'input':'change',render));toolsCore.render();
}


async function initRulesModule(){
 const box=$('#moduleBody');
 try{DM_TOOL_DATA.rules ||= await loadToolJson('./src/tools-data/rules.json')}catch(e){box.innerHTML='<p class="tool-count">No se pudo cargar el compendio de reglas.</p>';return}
 const rules=DM_TOOL_DATA.rules;
 const ruleByName=new Map(rules.map(rule=>[String(rule.name).toLocaleLowerCase('es'),rule]));
 const uniqueTraitNames=new Map();
 rules.filter(rule=>rule.category==='Rasgos de clase'||rule.category==='Rasgos de subclase').forEach(rule=>{const shortName=String(rule.name).split(' — ').slice(-1)[0].toLocaleLowerCase('es');if(uniqueTraitNames.has(shortName))uniqueTraitNames.set(shortName,null);else uniqueTraitNames.set(shortName,rule)});
 let migratedRuleNotes=false;
 toolsCore.getState().scenes.forEach(sc=>(sc.layers||[]).forEach(layer=>(layer.items||[]).forEach(item=>{if(item.type!=='note'||item.color!=='blue')return;const rule=ruleByName.get(String(item.name||'').toLocaleLowerCase('es'))||uniqueTraitNames.get(String(item.name||'').toLocaleLowerCase('es'));if(!rule)return;item.type='rule-card';item.name=rule.name;item.category=rule.category;item.source=rule.source||'Manual del Jugador 2024';item.description=item.text||rule.description||'';delete item.text;delete item.color;migratedRuleNotes=true})));
 if(migratedRuleNotes){toolsCore.persist();toolsCore.refreshSceneCanvas()}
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
  $('#rulesList').querySelectorAll('[data-related-rule]').forEach(b=>b.onclick=()=>{$('#rulesSearch').value=b.dataset.relatedRule;$('#rulesCategory').value='';toolsCore.render();setTimeout(()=>document.getElementById('scene-rule-'+encodeURIComponent(b.dataset.relatedRule))?.scrollIntoView({behavior:'smooth',block:'center'}),60)});
  $('#rulesList').querySelectorAll('[data-rule-note]').forEach(b=>b.onclick=e=>{e.preventDefault();e.stopPropagation();const rule=rules.find(r=>r.name===b.dataset.ruleNote);if(!rule)return;const layer=toolsCore.getScene().layers[toolsCore.getSelectedLayer()]||toolsCore.getScene().layers[0],v=toolsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'rule-card',name:rule.name,category:rule.category||'Regla',source:rule.source||'Manual del Jugador 2024',description:rule.description||'',x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50});layer.visible=true;toolsCore.refreshSceneCanvas();toolsCore.persist();toolsCore.notify('Regla colocada en la escena.')});
 };
 ['rulesSearch','rulesCategory','rulesSource','rulesLetter','rulesPageMin','rulesPageMax'].forEach(id=>$('#'+id).addEventListener(id==='rulesSearch'?'input':'change',render));
 $('#rulesOpenAll').onclick=()=>{openAll=!openAll;$('#rulesOpenAll').textContent=openAll?'Cerrar todas':'Abrir todas';toolsCore.render()};
 toolsCore.render();
}


function encounterBudget(level,size,diff){return toolsCore.call('encounterRules','getApi').ENCOUNTER_BUDGETS[level][diff]*size}
function formatMonsterStatBlock(raw,monsterName=''){
 const lines=String(raw||'').replace(/\r/g,'').split('\n').map(line=>line.trim()).filter(Boolean);
 const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 // El nombre ya está en el encabezado de la ficha: no repetirlo dentro del stat block.
 if(lines.length&&monsterName&&lines[0].toLocaleLowerCase('en')===String(monsterName).trim().toLocaleLowerCase('en'))lines.shift();
 const sections=new Set(['TRAITS','ACTIONS','BONUS ACTIONS','REACTIONS','LEGENDARY ACTIONS','MYTHIC ACTIONS']);
 const colorizeStatLine=value=>{const match=String(value).match(/^(AC|Armor Class|HP|Hit Points|STR|Strength|DEX|Dexterity|CON|Constitution|INT|Intelligence|WIS|Wisdom|CHA|Charisma|Weapons|Weaponry|Gear|Armas)(\s*[:：]?\s*)(.*)$/i);if(!match)return escapeHtml(value);const key=({ac:'ac','armor class':'ac',hp:'hp','hit points':'hp',str:'strength',strength:'strength',dex:'dexterity',dexterity:'dexterity',con:'constitution',constitution:'constitution',int:'intelligence',intelligence:'intelligence',wis:'wisdom',wisdom:'wisdom',cha:'charisma',charisma:'charisma',weapons:'weapons',weaponry:'weapons',gear:'weapons',armas:'weapons'})[match[1].toLowerCase()];return '<span class="dm-stat-label dm-color-'+key+'">'+escapeHtml(match[1])+'</span>'+escapeHtml(match[2]||' ')+escapeHtml(match[3]);};
 const statLabels=/^(AC|Armor Class|Initiative|HP|Hit Points|Speed|STR|Strength|DEX|Dexterity|CON|Constitution|INT|Intelligence|WIS|Wisdom|CHA|Charisma|Weapons|Weaponry|Gear|Armas|Saving Throws|Skills|Resistances|Immunities|Condition Immunities|Senses|Passive Perception|Languages|CR|Environment|Treasure)\b/i;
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
   flush();inSection=true;output.push('<h4 class="monster-statblock-section '+(line.toUpperCase()==='TRAITS'?'dm-color-traits':'')+'">'+escapeHtml(line)+'</h4>');continue;
  }
  if(!inSection){
   flush();
   if(index===0)output.push('<div class="monster-statblock-profile">'+escapeHtml(line)+'</div>');
   else output.push('<div class="monster-statblock-line">'+colorizeStatLine(line)+'</div>');
   continue;
  }
  if(statLabels.test(line)){flush();output.push('<div class="monster-statblock-line">'+colorizeStatLine(line)+'</div>');continue;}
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
}function parseMonsterCatalogEntry(monster,R){
 const lines=String(monster.statBlock||'').split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
 const profile=lines.find(line=>/^(Tiny|Small|Medium|Large|Huge|Gargantuan)\s+/i.test(line))||'';
 const profileMatch=profile.match(/^(Tiny|Small|Medium|Large|Huge|Gargantuan)(?:\s+or\s+(Tiny|Small|Medium|Large|Huge|Gargantuan))?\s+(.+?)(?:,\s*(?:Lawful|Neutral|Chaotic|Unaligned).*)?$/i);
 const crLine=String(monster.cr||'').trim()||String(monster.statBlock||'').match(/(?:^|\n)\s*(?:CR\s*|Challenge\s+)([^\n]+)/i)?.[1]||'';
 const normalizedMonster={...monster,cr:crLine};
 const type=profileMatch?.[3]?.trim()||'';
 const size=profileMatch?[profileMatch[1],profileMatch[2]].filter(Boolean).join(' or '):'';
 return {
  monster:normalizedMonster,
  cr:R.crValue(normalizedMonster),
  xp:R.monsterXp(normalizedMonster),
  ac:Number((monster.statBlock||'').match(/\bAC\s+(\d+)/i)?.[1]||0),
  hp:Number((monster.statBlock||'').match(/\bHP\s+(\d+)/i)?.[1]||0),
  size,
  type,
  group:String(monster.group||'').trim()||type
 };
}function initBestiaryModule(){
 return (async()=>{
  try{
   DM_TOOL_DATA.monsters ||= await loadToolJson('./src/tools-data/monsters.json');
   if(!Array.isArray(DM_TOOL_DATA.monsters)||!DM_TOOL_DATA.monsters.length)throw new Error('El archivo del bestiario está vacío o tiene un formato inválido.');
   const R=toolsCore.call('encounterRules','getApi');
   if(!R||typeof R.crValue!=='function'||typeof R.monsterXp!=='function'||typeof R.numericCr!=='function')throw new Error('No se pudo inicializar el módulo de clasificación de criaturas.');
   const monsters=DM_TOOL_DATA.monsters.map(monster=>parseMonsterCatalogEntry(monster,R)).sort((a,b)=>R.numericCr(a.cr)-R.numericCr(b.cr)||a.monster.name.localeCompare(b.monster.name,'es'));
   const unique=(key)=>[...new Set(monsters.map(x=>x[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
   const fill=(id,label,values)=>{const element=$('#'+id);if(!element)throw new Error('Falta el control del filtro '+id+'.');element.innerHTML='<option value="">'+label+'</option>'+values.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join('')};
   fill('bestiaryCr','Todos los VD',[...new Set(monsters.map(x=>x.cr).filter(Boolean))].sort((a,b)=>R.numericCr(a)-R.numericCr(b)));
   fill('bestiaryGroup','Todos los grupos',unique('group'));
   fill('bestiarySize','Todos los tamaños',unique('size'));
   fill('bestiaryType','Todos los tipos',unique('type'));
   let filteredMonsters=[];
   const ids=['bestiarySearch','bestiaryCr','bestiaryGroup','bestiarySize','bestiaryType'];
   const renderBestiary=()=>{
    const val=id=>$('#'+id).value,q=val('bestiarySearch').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es'),cr=val('bestiaryCr'),group=val('bestiaryGroup'),size=val('bestiarySize'),type=val('bestiaryType');
    if(!ids.some(id=>val(id).trim()!=='')){filteredMonsters=[];$('#bestiaryCount').textContent=monsters.length+' criaturas disponibles';$('#bestiaryResults').innerHTML='<p class="tool-empty">Escribe un nombre o aplica un filtro para consultar las criaturas.</p>';return}
    const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es');
    const list=monsters.filter(x=>(!q||normalize([x.monster.name,x.group,x.monster.description,x.type].join(' ')).includes(q))&&(!cr||x.cr===cr)&&(!group||x.group===group)&&(!size||x.size===size)&&(!type||x.type===type));
    filteredMonsters=list;$('#bestiaryCount').textContent=list.length+' de '+monsters.length+' criaturas';
    $('#bestiaryResults').innerHTML=list.slice(0,160).map((x,i)=>'<details class="bestiary-entry"><summary><span><b>'+esc(x.monster.name)+'</b><small>'+esc(x.size+' '+x.type)+' · VD '+esc(x.cr||'—')+' · '+x.xp.toLocaleString('es-CL')+' PX · CA '+(x.ac||'—')+' · PG '+(x.hp||'—')+'</small></span><span class="bestiary-actions"><button class="module-btn bestiary-token" data-bestiary-token="'+i+'" type="button">Crear token</button><button class="module-btn bestiary-statblock" data-bestiary-statblock="'+i+'" type="button">Crear statblock</button></span></summary><div class="bestiary-description">'+(x.monster.description?'<p>'+esc(x.monster.description)+'</p>':'')+formatMonsterStatBlock(x.monster.statBlock||'No stat block available.',x.monster.name)+'</div></details>').join('')||'<p>No hay criaturas que coincidan con esos filtros.</p>';
    $('#bestiaryResults').querySelectorAll('[data-bestiary-token]').forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const item=filteredMonsters[+b.dataset.bestiaryToken];if(!item)return;const layer=toolsCore.getScene().layers.find(x=>x.kind==='Tokens')||toolsCore.getScene().layers[toolsCore.getSelectedLayer()]||toolsCore.getScene().layers[0],v=toolsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'token',name:item.monster.name,hp:item.hp,maxHp:item.hp,ac:item.ac,foe:true,x:Math.round((v.x+(Math.random()-.5)*300)/50)*50,y:Math.round((v.y+(Math.random()-.5)*250)/50)*50});layer.visible=true;toolsCore.render();toolsCore.persist();toolsCore.notify(item.monster.name+' añadido a la escena.')});
   };
   $('#bestiaryResults').addEventListener('click',ev=>{const b=ev.target.closest('[data-bestiary-statblock]');if(!b)return;ev.preventDefault();ev.stopPropagation();const x=filteredMonsters[+b.dataset.bestiaryStatblock];if(!x)return;const layer=toolsCore.getScene().layers.find(l=>l.kind==='Tokens')||toolsCore.getScene().layers[toolsCore.getSelectedLayer()]||toolsCore.getScene().layers[0],v=toolsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'statblock',name:x.monster.name,cr:x.cr,x:Math.round(v.x/50)*50,y:Math.round(v.y/50)*50,statBlock:x.monster.statBlock||x.monster.description||''});layer.visible=true;toolsCore.render();toolsCore.persist();toolsCore.notify('Statblock de '+x.monster.name+' añadido a la escena.')});
   ids.forEach(id=>$('#'+id).addEventListener(id==='bestiarySearch'?'input':'change',renderBestiary));
   renderBestiary();
  }catch(error){
   console.error('DM Station: error al iniciar el bestiario',error);
   const count=$('#bestiaryCount'),results=$('#bestiaryResults');
   if(count)count.textContent='No se pudo cargar el bestiario.';
   if(results)results.innerHTML='<p class="tool-error">Error al cargar las criaturas: '+esc(error?.message||'Error desconocido')+'</p>';
  }
 })();
}

function initInitiativeModule(){
 const data=toolsCore.getScene();data.initiativeParticipants ||= [];data.initiativeRound ||= 1;data.initiativeTurn ||= 0;const activeInitiativeId=data.initiativeParticipants[data.initiativeTurn]?.id;data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=Math.max(0,data.initiativeParticipants.findIndex(p=>p.id===activeInitiativeId));
 const source=$('#initiativeSource'),list=$('#initiativeList');
 const candidates=[];
 (toolsCore.call('panels','getCharacters')||[]).forEach(ch=>candidates.push({key:'character:'+ch.id,label:'Personaje · '+ch.name,participant:{id:'character:'+ch.id,name:ch.name,initiative:readInitiativeNumber(ch.initiative),kind:'character',characterId:ch.id}}));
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
  list.querySelectorAll('[data-initiative-value]').forEach(input=>input.onchange=()=>{const p=participants.find(x=>x.id===input.dataset.initiativeValue);if(p){const activeId=participants[data.initiativeTurn]?.id;p.initiative=Number(input.value)||0;participants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=Math.max(0,participants.findIndex(x=>x.id===activeId));toolsCore.persist();renderInitiative()}});
  list.querySelectorAll('[data-initiative-remove]').forEach(button=>button.onclick=()=>{data.initiativeParticipants=data.initiativeParticipants.filter(p=>p.id!==button.dataset.initiativeRemove);data.initiativeTurn=Math.min(data.initiativeTurn,Math.max(0,data.initiativeParticipants.length-1));toolsCore.persist();renderInitiative();refreshSources()});
 };
 const refreshSources=()=>{
  const current=source.value;
  source.innerHTML='<option value="">Seleccionar participante…</option>'+candidates.map(c=>{const used=data.initiativeParticipants.some(p=>p.id===c.participant.id);return '<option value="'+esc(c.key)+'" '+(used?'disabled':'')+'>'+esc(c.label)+(used?' · En iniciativa':'')+'</option>'}).join('');
  if(candidates.some(c=>c.key===current&&!data.initiativeParticipants.some(p=>p.id===c.participant.id)))source.value=current;
 };
 $('#initiativeAdd').onclick=()=>{
  const candidate=candidates.find(c=>c.key===source.value);if(!candidate)return toolsCore.notify('Selecciona un personaje o token.');
  if(data.initiativeParticipants.some(p=>p.id===candidate.participant.id))return toolsCore.notify('Ese participante ya está en iniciativa.');
  data.initiativeParticipants.push({...candidate.participant});data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=0;toolsCore.persist();refreshSources();renderInitiative();
 };
 $('#initiativeSort').onclick=()=>{data.initiativeParticipants.sort((a,b)=>(Number(b.initiative)||0)-(Number(a.initiative)||0));data.initiativeTurn=0;toolsCore.persist();renderInitiative();toolsCore.notify('Iniciativa ordenada de mayor a menor.')};
 $('#initiativeNext').onclick=()=>{if(!data.initiativeParticipants.length)return;if(data.initiativeTurn>=data.initiativeParticipants.length-1){data.initiativeTurn=0;data.initiativeRound++}else data.initiativeTurn++;toolsCore.persist();renderInitiative()};
 function readInitiativeNumber(value){const m=String(value??'').replace(/−/g,'-').match(/[+-]?\d+/);return m?Number(m[0]):0}
 renderInitiative();refreshSources();
}
function initEncounterModule(){
 const box=$('#moduleBody');
 box.innerHTML='<div class="encounter-tool"><p>Compra monstruos con un presupuesto estricto de PX. El generador utiliza las plantillas del creador original.</p><div class="encounter-config-grid"><label>Nivel del grupo<select id="encLevel" class="module-input">'+Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'" '+(i===2?'selected':'')+'>Nivel '+(i+1)+'</option>').join('')+'</select></label><label>Personajes<input id="encParty" class="module-input" type="number" min="1" max="12" value="4"></label><label>Dificultad<select id="encDifficulty" class="module-input"><option value="easy">Fácil</option><option value="normal" selected>Normal</option><option value="hard">Difícil</option></select></label></div><div id="encBudget" class="encounter-budget"></div><section class="encounter-random"><label>Plantilla<select id="encTemplate" class="module-input"><option value="any">Combinar plantillas</option><option value="solo">Jefe individual</option><option value="boss_minions">Jefe con secuaces</option><option value="duo">Dúo</option><option value="trio">Trío</option><option value="horde">Horda</option></select></label><button class="module-btn primary" id="encGenerate">Generar 3 alternativas</button><div id="encGenerated"></div></section><div class="encounter-catalog-head"><b>Catálogo de monstruos</b><input id="encSearch" class="module-input" placeholder="Buscar monstruo…"><select id="encCr" class="module-input"><option value="">Todos los VD</option></select></div><div id="encMonsterList" class="enc-monster-list"></div><section class="encounter-selection"><div class="encounter-selection-head"><b>Encuentro construido</b><button class="module-btn" id="encClear">Vaciar</button></div><div id="encSelected"></div><div class="encounter-selection-actions"><button class="module-btn primary" id="encSave">Guardar encuentro</button><button class="module-btn" id="encPlace">Colocar tokens en escena</button></div><div id="encSaved"></div></section></div>';
 (async()=>{
  try{DM_TOOL_DATA.monsters ||= await loadToolJson('./src/tools-data/monsters.json')}catch(e){$('#encMonsterList').textContent='No se pudo cargar el bestiario.';return}
  const R=toolsCore.call('encounterRules','getApi'), monsters=DM_TOOL_DATA.monsters.map(monster=>({monster,cr:R.crValue(monster),xp:R.monsterXp(monster)})).filter(x=>x.xp>0).sort((a,b)=>R.numericCr(a.cr)-R.numericCr(b.cr)||a.monster.name.localeCompare(b.monster.name,'es'));
  let selected=[],generated=[],saved=toolsCore.getScene().encounters||[];
  const budget=()=>encounterBudget(+$('#encLevel').value,Math.max(1,+$('#encParty').value||1),$('#encDifficulty').value);
  const spent=()=>selected.reduce((n,x)=>n+R.monsterXp(x.monster)*x.quantity,0);
  const renderBudget=()=>{$('#encBudget').innerHTML='<b>Presupuesto: '+budget().toLocaleString('es-CL')+' PX</b><small>Gastados: '+spent().toLocaleString('es-CL')+' · Restantes: '+(budget()-spent()).toLocaleString('es-CL')+' · Criaturas: '+selected.reduce((n,x)=>n+x.quantity,0)+'</small><div class="enc-budget-track"><i style="width:'+Math.min(100,spent()/budget()*100)+'%"></i></div>'};
  const renderSelected=()=>{$('#encSelected').innerHTML=selected.length?selected.map(x=>'<div class="enc-selected-row"><span><b>'+esc(x.monster.name)+'</b><small>VD '+R.crValue(x.monster)+' · '+R.monsterXp(x.monster).toLocaleString('es-CL')+' PX c/u</small></span><button class="module-btn" data-dec="'+esc(x.monster.name)+'">−</button><b>'+x.quantity+'</b><button class="module-btn" data-inc="'+esc(x.monster.name)+'">＋</button><button class="module-btn" data-remove="'+esc(x.monster.name)+'">×</button></div>').join(''):'<p>Añade monstruos desde el catálogo o genera una composición.</p>';$('#encSelected').querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>changeQty(b.dataset.inc,1));$('#encSelected').querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>changeQty(b.dataset.dec,-1));$('#encSelected').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{selected=selected.filter(x=>x.monster.name!==b.dataset.remove);refresh()});renderBudget()};
  const renderSaved=()=>{$('#encSaved').innerHTML=saved.length?'<h4>Encuentros guardados</h4>'+saved.map((e,i)=>'<div class="module-row"><span><b>'+esc(e.name)+'</b><small>'+e.creatures+' criaturas · '+e.spent.toLocaleString('es-CL')+' PX</small></span><button class="module-btn" data-load-saved="'+i+'">Cargar</button><button class="module-btn" data-use-saved="'+i+'">Escena</button><button class="module-btn" data-del-saved="'+i+'">×</button></div>').join(''):'<p>No hay encuentros guardados en esta campaña.</p>';$('#encSaved').querySelectorAll('[data-load-saved]').forEach(b=>b.onclick=()=>{selected=saved[+b.dataset.loadSaved].items;refresh()});$('#encSaved').querySelectorAll('[data-use-saved]').forEach(b=>b.onclick=()=>placeEncounter(saved[+b.dataset.useSaved]));$('#encSaved').querySelectorAll('[data-del-saved]').forEach(b=>b.onclick=()=>{saved.splice(+b.dataset.delSaved,1);toolsCore.getScene().encounters=saved;toolsCore.persist();renderSaved()})};
  const renderCatalog=()=>{const q=$('#encSearch').value.toLocaleLowerCase('es'),cr=$('#encCr').value,list=monsters.filter(x=>(!q||x.monster.name.toLocaleLowerCase('es').includes(q))&&(!cr||x.cr===cr));$('#encMonsterList').innerHTML=list.slice(0,100).map(x=>'<div class="enc-monster-row"><span><b>'+esc(x.monster.name)+'</b><small>VD '+x.cr+' · '+x.xp.toLocaleString('es-CL')+' PX</small></span><button class="module-btn" data-add-monster="'+esc(x.monster.name)+'">＋</button></div>').join('')||'<p>No hay resultados.</p>';$('#encMonsterList').querySelectorAll('[data-add-monster]').forEach(b=>b.onclick=()=>{const item=monsters.find(x=>x.monster.name===b.dataset.addMonster);if(!item)return;if(!R.canPurchase(spent(),item.xp,budget())){toolsCore.notify('La compra supera el presupuesto disponible.');return}const found=selected.find(x=>x.monster.name===item.monster.name);if(found)found.quantity++;else selected.push({monster:item.monster,quantity:1});refresh()})};
  const changeQty=(name,delta)=>{const x=selected.find(x=>x.monster.name===name);if(!x)return;if(delta>0&&!R.canPurchase(spent(),R.monsterXp(x.monster),budget())){toolsCore.notify('La cantidad supera el presupuesto.');return}x.quantity+=delta;if(x.quantity<=0)selected=selected.filter(y=>y!==x);refresh()};
  const refresh=()=>{renderSelected();renderCatalog()};
  const addGenerated=enc=>{selected=enc.items.map(x=>({...x}));refresh();toolsCore.notify('Composición cargada en el constructor.')};
  const generate=()=>{generated=[];const ids=$('#encTemplate').value==='any'?['solo','boss_minions','duo','trio','horde']:[$('#encTemplate').value];const seen=new Set();for(let attempt=0;generated.length<3&&attempt<100;attempt++){const template=ids[attempt%ids.length],candidate=R.createEncounterFromTemplate(monsters,budget(),template).encounter;if(candidate&&!seen.has(candidate.key)){seen.add(candidate.key);generated.push(candidate)}}$('#encGenerated').innerHTML=generated.map((e,i)=>'<article class="enc-generated-card"><b>Alternativa '+(i+1)+' · '+R.ENCOUNTER_TEMPLATES[e.template].label+'</b><small>'+e.creatures+' criaturas · '+e.spent.toLocaleString('es-CL')+' / '+budget().toLocaleString('es-CL')+' PX ('+(e.spent/budget()*100).toFixed(1)+' %)</small><p>'+e.items.map(x=>esc(x.monster.name)+(x.quantity>1?' × '+x.quantity:'')).join(' · ')+'</p><button class="module-btn primary" data-use-generated="'+i+'">Usar encuentro</button><button class="module-btn" data-place-generated="'+i+'">Colocar tokens en escena</button></article>').join('')||'<p>No se encontraron composiciones válidas para ese presupuesto y plantilla.</p>';$('#encGenerated').querySelectorAll('[data-use-generated]').forEach(b=>b.onclick=()=>addGenerated(generated[+b.dataset.useGenerated]));$('#encGenerated').querySelectorAll('[data-place-generated]').forEach(b=>b.onclick=()=>placeEncounter(generated[+b.dataset.placeGenerated]))};
  const placeEncounter=enc=>{const layer=toolsCore.getScene().layers.find(x=>x.kind==='Tokens')||toolsCore.getScene().layers[toolsCore.getSelectedLayer()]||toolsCore.getScene().layers[0];enc.items.forEach(x=>{for(let i=0;i<x.quantity;i++){const hp=Number((x.monster.statBlock||'').match(/HP\s+(\d+)/i)?.[1]||0),ac=Number((x.monster.statBlock||'').match(/AC\s+(\d+)/i)?.[1]||10);const v=toolsCore.getScene().viewport||{x:2000,y:1500};layer.items.push({type:'token',name:x.monster.name,hp,maxHp:hp,ac,foe:true,x:Math.round((v.x+(Math.random()-.5)*350)/50)*50,y:Math.round((v.y+(Math.random()-.5)*250)/50)*50})}});layer.visible=true;toolsCore.render();toolsCore.persist();toolsCore.notify('Encuentro añadido a la escena.')};
  $('#encSave').onclick=()=>{if(!selected.length)return toolsCore.notify('El encuentro está vacío.');const name=prompt('Nombre del encuentro','Encuentro '+(saved.length+1));if(!name?.trim())return;const entry={id:'enc-'+Date.now(),name:name.trim(),items:selected.map(x=>({...x})),spent:spent(),creatures:selected.reduce((n,x)=>n+x.quantity,0),template:$('#encTemplate').value};saved.push(entry);toolsCore.getScene().encounters=saved;toolsCore.persist();renderSaved();toolsCore.notify('Encuentro guardado en esta escena.')};
  $('#encClear').onclick=()=>{selected=[];refresh()};$('#encPlace').onclick=()=>{if(!selected.length)return toolsCore.notify('El encuentro está vacío.');placeEncounter({items:selected})};$('#encGenerate').onclick=generate;
  ['encLevel','encParty','encDifficulty'].forEach(id=>$('#'+id).addEventListener('change',()=>{renderBudget();renderCatalog()}));$('#encSearch').oninput=renderCatalog;
  const crs=[...new Set(monsters.map(x=>x.cr))].sort((a,b)=>R.numericCr(a)-R.numericCr(b));$('#encCr').innerHTML='<option value="">Todos los VD</option>'+crs.map(x=>'<option>'+x+'</option>').join('');$('#encCr').onchange=renderCatalog;
  renderBudget();renderCatalog();renderSelected();renderSaved();
 })();
}
window.DMWorkspaceCore.registerModule('tools',{formatMonsterStatBlock,initBestiaryModule,initSpellModule,initRulesModule,initInitiativeModule,initEncounterModule});
})();
