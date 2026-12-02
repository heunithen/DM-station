(function(){
 const $=s=>document.querySelector(s);
 const grid=typeof gridMenu!=='undefined'?gridMenu:null;
 if(grid){
  // La grilla global fue retirada; cada objeto Map conserva su propia cuadrícula.
 }
 // El escalado se controla directamente desde el puntero; no requiere tiradores flotantes.
  window.exitObjectScaleMode=()=>{};
  // Realce semántico para modificadores y valores mecánicos en texto de herramientas.
 const important=/\b(Fuerza|Destreza|Constitución|Inteligencia|Sabiduría|Carisma|CA|CD|PG|Puntos de golpe|Velocidad|Competencia|Iniciativa)\s*:\s*[+−-]?\d+(?:\s*\/\s*\d+)?/gi;
 function emphasize(root){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];let n;
  while(n=walker.nextNode()){if(!n.nodeValue.trim()||n.parentElement?.closest('script,style,textarea,input,button,strong,b,code,pre,.object-resize-handle'))continue;if(important.test(n.nodeValue)){nodes.push(n);important.lastIndex=0}}
  nodes.forEach(node=>{const value=node.nodeValue,frag=document.createDocumentFragment();let last=0;important.lastIndex=0;value.replace(important,(match,offset)=>{if(offset>last)frag.append(document.createTextNode(value.slice(last,offset)));const strong=document.createElement('strong');strong.className='mechanic-emphasis';strong.textContent=match;frag.append(strong);last=offset+match.length;return match});if(last<value.length)frag.append(document.createTextNode(value.slice(last)));node.parentNode?.replaceChild(frag,node)});
 }
 const observeRoot=$('#moduleBody')||document.body;
 if(observeRoot){const run=()=>emphasize(observeRoot);run();new MutationObserver(run).observe(observeRoot,{childList:true,subtree:true});}
})();
