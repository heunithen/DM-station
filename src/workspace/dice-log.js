(function(){const diceCore=window.DMWorkspaceCore;let dice3DEngine=null;const key='dmstation-dice-log-v1';let last=null,frames=[];const E=id=>document.getElementById(id);
function parse(raw){const t=String(raw||'').replace(/\s+/g,'').toLowerCase();if(!t)throw Error('Escribe una fórmula.');const parts=t.match(/[+-]?[^+-]+/g);if(!parts)throw Error('Fórmula no válida.');let ds=[],mod=0;for(const p of parts){const sign=p[0]==='-'?-1:1,term=p.replace(/^[+-]/,'');const m=term.match(/^(\d*)d(4|6|8|10|12|20|100)$/);if(m){const n=Number(m[1]||1),v=Number(m[2]);if(n<1||n>20)throw Error('Cada término admite 1–20 dados.');for(let i=0;i<n;i++)ds.push({sides:v,sign});}else if(/^\d+$/.test(term)){mod+=sign*Number(term);if(Math.abs(mod)>9999)throw Error('Modificador demasiado grande.');}else throw Error('Usa fórmulas como 2d6+3 o 1d20-1.');}if(!ds.length||ds.length>20)throw Error('La tirada debe contener 1–20 dados.');return {dice:ds,modifier:mod,formula:t};}
function mode(){return document.querySelector('input[name="diceMode"]:checked')?.value||'normal'}
function roll(){const p=parse(E('diceFormula').value),m=mode(),kind=E('diceKind')?.value||'generic',criticalDamage=E('diceCritical')?.checked===true,rawCD=E('diceCD').value.trim(),parsedCD=rawCD===''?0:Number(rawCD),cd=parsedCD===0?null:parsedCD;if(cd!==null&&(!Number.isInteger(cd)||cd<1||cd>999))throw Error('La CD debe ser un número entero entre 1 y 999.');const d20Count=p.dice.filter(d=>d.sides===20&&d.sign===1).length;if(m!=='normal'&&d20Count!==1)throw Error('Ventaja y desventaja requieren una tirada con un único d20.');if(['check','save','attack','initiative','death-save'].includes(kind)&&d20Count!==1)throw Error('Este tipo de tirada requiere un d20.');if(criticalDamage&&(kind!=='damage'||m!=='normal'||p.dice.some(d=>d.sides===20)))throw Error('El daño crítico solo duplica dados de daño y no admite ventaja o desventaja.');const sourceDice=criticalDamage?p.dice.concat(p.dice):p.dice;const vals=sourceDice.map(d=>({sides:d.sides,value:1+Math.floor(Math.random()*d.sides),sign:d.sign,kept:true}));if(m!=='normal'){const a=vals.find(v=>v.sides===20&&v.sign===1),b={sides:20,value:1+Math.floor(Math.random()*20),sign:1,kept:false};vals.push(b);a.kept=m==='advantage'?a.value>=b.value:a.value<=b.value;b.kept=!a.kept;}const kept=vals.filter(v=>v.kept),score=kept.reduce((n,v)=>n+v.value*v.sign,0)+p.modifier,total=score,naturalD20=kept.find(v=>v.sides===20)?.value,deathOutcome=kind==='death-save'?(naturalD20===20?'regain':naturalD20===1?'two-fail':naturalD20>=10?'success':'failure'):null,success=kind==='death-save'?deathOutcome==='regain'||deathOutcome==='success':cd===null?null:score>=cd;return {formula:p.formula,mode:m,kind,criticalDamage,deathOutcome,naturalD20,values:vals,modifier:p.modifier,total,score,cd,success,at:new Date().toLocaleTimeString('es-CL',{hour:'2-digit',minute:'2-digit'})};}
function hist(){try{const parsed=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(parsed))return [];return parsed.filter(x=>x&&typeof x==='object'&&!Array.isArray(x)&&Number.isFinite(Number(x.total))&&Array.isArray(x.values)&&x.values.every(v=>v&&typeof v==='object'&&Number.isFinite(Number(v.value))&&Number.isFinite(Number(v.sides)))).slice(0,60)}catch(e){return []}}
function save(x){const a=hist();a.unshift(x);localStorage.setItem(key,JSON.stringify(a.slice(0,60)));log()}
function log(){
 const box=E('diceLog');if(!box)return;
 const entries=hist();
 box.replaceChildren();
 if(!entries.length){const empty=document.createElement('div');empty.className='dice-empty';empty.textContent='Todavía no hay tiradas registradas.';box.append(empty);return;}
 const labels={generic:'Tirada',check:'Prueba',save:'Salvación',attack:'Ataque',initiative:'Iniciativa',damage:'Daño',healing:'Curación','hit-dice':'Dados de golpe','death-save':'Salvación contra muerte',percentile:'Percentil'};
 for(const x of entries){
  const entry=document.createElement('div');entry.className='dice-log-entry';
  const heading=document.createElement('strong');heading.append(document.createTextNode(String(x.total)));
  if(x.cd!==null&&x.cd!==undefined&&Number.isFinite(Number(x.cd))){
   const verdict=document.createElement('span');verdict.style.cssText='float:right;color:'+(x.success?'#9ce0b1':'#f0a0a0');
   verdict.textContent=(x.success?'ÉXITO':'FRACASO')+' · CD '+String(x.cd);heading.append(verdict);
  }
  const time=document.createElement('span');time.style.cssText='float:right;color:#9994ac;font-weight:400';time.textContent=typeof x.at==='string'?x.at:'';heading.append(time);
  const detail=document.createElement('small');
  const kind=Object.hasOwn(labels,x.kind)?labels[x.kind]:'Tirada';
  const modeLabel=x.mode==='advantage'?'Ventaja':x.mode==='disadvantage'?'Desventaja':'';
  const diceValues=x.values.map(v=>String(v.value)+(v.kept?'':' (descartado)')).join(', ');
  const modifier=Number(x.modifier)||0;
  detail.textContent=[typeof x.formula==='string'?x.formula:'',kind,x.criticalDamage===true?'Daño crítico':'',modeLabel,diceValues,modifier?(modifier>0?' + ':' − ')+Math.abs(modifier):''].filter(Boolean).join(' · ');
  entry.append(heading,detail);box.append(entry);
 }
}
function build(){E('diceFormula').value=E('diceCount').value+'d'+E('diceType').value+(Number(E('diceMod').value)>=0?'+':'')+E('diceMod').value}
function stopFrames(){frames.forEach(cancelAnimationFrame);frames=[]}
let diceBannerTimer=null,pendingRollLabel='',diceShowSequence=0;function close(){diceShowSequence++;E('diceOverlay').classList.add('hidden');stopFrames();dice3DEngine?.clear();if(diceBannerTimer){clearTimeout(diceBannerTimer);diceBannerTimer=null}}
function norm(v){const l=Math.hypot(v[0],v[1],v[2])||1;return v.map(n=>n/l)}
function geometry(n){if(n===4)return {v:[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]],f:[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]};if(n===6)return {v:[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],f:[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[4,0,3,7]]};if(n===8)return {v:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],f:[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]};if(n===10||n===100){const radius=1.15,waist=.12,tip=waist*9.472135955,v=[[0,tip,0]],lower=[],upper=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5;upper.push(v.length);v.push([radius*Math.cos(a),waist,radius*Math.sin(a)])}for(let i=0;i<5;i++){const a=(i+.5)*Math.PI*2/5;lower.push(v.length);v.push([radius*Math.cos(a),-waist,radius*Math.sin(a)])}const bottom=v.length;v.push([0,-tip,0]);const f=[];for(let i=0;i<5;i++){const j=(i+1)%5,k=(i+1)%5;f.push([0,upper[i],lower[i],upper[j]],[bottom,lower[i],upper[j],lower[k]])}return {v,f}}const t=(1+Math.sqrt(5))/2,base=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm),f=[];for(let a=0;a<12;a++)for(let b=a+1;b<12;b++)for(let c=b+1;c<12;c++){const A=base[a],B=base[b],C=base[c],u=B.map((q,k)=>q-A[k]),v=C.map((q,k)=>q-A[k]),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dots=base.map(P=>(P[0]-A[0])*N[0]+(P[1]-A[1])*N[1]+(P[2]-A[2])*N[2]);if(dots.every(d=>d<=1e-6)||dots.every(d=>d>=-1e-6))f.push([a,b,c]);}if(n===20)return {v:base,f};const dv=f.map(face=>norm([face.reduce((q,i)=>q+base[i][0],0),face.reduce((q,i)=>q+base[i][1],0),face.reduce((q,i)=>q+base[i][2],0)])),df=[];for(let i=0;i<12;i++){const ids=f.map((face,j)=>face.includes(i)?j:-1).filter(j=>j>=0),c=base[i],ref=norm(Math.abs(c[1])<.9?[-c[1],c[0],0]:[1,0,0]),cross=[c[1]*ref[2]-c[2]*ref[1],c[2]*ref[0]-c[0]*ref[2],c[0]*ref[1]-c[1]*ref[0]],ang=j=>Math.atan2(dv[j][0]*cross[0]+dv[j][1]*cross[1]+dv[j][2]*cross[2],dv[j][0]*ref[0]+dv[j][1]*ref[1]+dv[j][2]*ref[2]);ids.sort((a,b)=>ang(a)-ang(b));df.push(ids)}return {v:dv,f:df};}
function norm3(v){const l=Math.hypot(...v)||1;return v.map(x=>x/l)}
function qm(a,b){return [a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]]}
function qn(q){const l=Math.hypot(...q)||1;return q.map(x=>x/l)}
function qa(axis,a){const h=a/2,s=Math.sin(h);return [Math.cos(h),axis[0]*s,axis[1]*s,axis[2]*s]}
function qr(q,p){const r=qm(qm(q,[0,...p]),[q[0],-q[1],-q[2],-q[3]]);return r.slice(1)}
function qs(a,b,t){let d=a.reduce((v,x,i)=>v+x*b[i],0),bb=b;if(d<0){bb=b.map(x=>-x);d=-d}if(d>.9995)return qn(a.map((x,i)=>x+(bb[i]-x)*t));const th=Math.acos(Math.max(-1,Math.min(1,d))),sn=Math.sin(th);return a.map((x,i)=>(Math.sin((1-t)*th)*x+Math.sin(t*th)*bb[i])/sn)}
function faceEnd(g,index,spin){const f=g.f[index%g.f.length],a=g.v[f[0]],b=g.v[f[1]],c=g.v[f[2]],u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),cross=norm3([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),center=norm3(f.reduce((p,j)=>p.map((x,k)=>x+g.v[j][k]),[0,0,0])),n=cross.reduce((p,x,i)=>p+x*center[i],0)<0?cross.map(x=>-x):cross,dot=Math.max(-1,Math.min(1,n[2])),axis=norm3([n[1],-n[0],0]);let align;if(dot>.999999)align=[1,0,0,0];else if(dot<-.999999)align=qa([1,0,0],Math.PI);else align=qa(axis,Math.acos(dot));let up=norm3([ -n[0]*n[1],1-n[1]*n[1],-n[2]*n[1] ]);if(Math.hypot(...up)<1e-5)up=norm3([1-n[0]*n[0],-n[0]*n[1],-n[0]*n[2]]);const turned=qr(align,up),twist=Math.atan2(turned[0],turned[1]);return qn(qm(qa([0,0,1],spin+twist),align))}
function paint(canvas,sides,value,q,settled,discarded,labelValues=null){const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=Math.min(w,h)*.385,g=geometry(sides===100?10:sides),light=norm3([-.48,.72,1]);ctx.clearRect(0,0,w,h);const pts=g.v.map(p=>{const v=qr(q,p),k=4.6/(4.6-v[2]);return [cx+v[0]*scale*k,cy-v[1]*scale*k,v[2]]}),faces=g.f.map((face,i)=>{const a=g.v[face[0]],b=g.v[face[1]],c=g.v[face[2]],u=b.map((x,k)=>x-a[k]),v=c.map((x,k)=>x-a[k]),raw=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],center=norm3(face.reduce((p,j)=>p.map((x,k)=>x+g.v[j][k]),[0,0,0])),normal=norm3(raw);if(normal[0]*center[0]+normal[1]*center[1]+normal[2]*center[2]<0)normal.forEach((x,k)=>normal[k]=-x);const rn=qr(q,normal),brightness=.48+Math.max(0,rn[0]*light[0]+rn[1]*light[1]+rn[2]*light[2])*.52;return {face,i,z:face.reduce((a,j)=>a+pts[j][2],0)/face.length,brightness}}).sort((a,b)=>a.z-b.z);faces.forEach(({face,z,i,brightness})=>{const p=face.map(j=>pts[j]),x=p.reduce((a,v)=>a+v[0],0)/p.length,y=p.reduce((a,v)=>a+v[1],0)/p.length,base=discarded?[35,35,38]:[9,11,14],shade=k=>Math.max(0,Math.min(255,Math.round(k*brightness))),rgb=(r,g,b)=>'rgb('+shade(r)+','+shade(g)+','+shade(b)+')';ctx.save();ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);p.slice(1).forEach(v=>ctx.lineTo(v[0],v[1]));ctx.closePath();ctx.shadowColor='#05040b';ctx.shadowBlur=12;ctx.shadowOffsetX=2;ctx.shadowOffsetY=6;ctx.fillStyle='#211a2b';ctx.fill();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0;ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#c99b3b';ctx.stroke();const grad=ctx.createLinearGradient(x-scale*.72,y-scale*.72,x+scale*.72,y+scale*.72);grad.addColorStop(0,rgb(base[0]+65,base[1]+65,base[2]+65));grad.addColorStop(.32,rgb(...base));grad.addColorStop(1,rgb(base[0]*.48,base[1]*.48,base[2]*.48));ctx.fillStyle=grad;ctx.fill();const inset=p.map(v=>[x+(v[0]-x)*.89,y+(v[1]-y)*.89]);ctx.beginPath();ctx.moveTo(inset[0][0],inset[0][1]);inset.slice(1).forEach(v=>ctx.lineTo(v[0],v[1]));ctx.closePath();const bevel=ctx.createLinearGradient(x-scale*.6,y-scale*.6,x+scale*.6,y+scale*.6);bevel.addColorStop(0,'#ffffff66');bevel.addColorStop(.35,'#ffffff10');bevel.addColorStop(1,'#09071199');ctx.fillStyle=bevel;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#d9ad5080';ctx.stroke();const center3=face.reduce((sum,j)=>sum.map((v,k)=>v+g.v[j][k]/face.length),[0,0,0]),edge=norm3(g.v[face[1]].map((v,k)=>v-g.v[face[0]][k])),edge2=g.v[face[2]].map((v,k)=>v-g.v[face[0]][k]),normal=norm3([edge[1]*edge2[2]-edge[2]*edge2[1],edge[2]*edge2[0]-edge[0]*edge2[2],edge[0]*edge2[1]-edge[1]*edge2[0]]),axisU=edge,axisV=norm3([normal[1]*axisU[2]-normal[2]*axisU[1],normal[2]*axisU[0]-normal[0]*axisU[2],normal[0]*axisU[1]-normal[1]*axisU[0]]),projectLocal=point=>{const v=qr(q,point),k=4.6/(4.6-v[2]);return [cx+v[0]*scale*k,cy-v[1]*scale*k]},origin=projectLocal(center3),pu=projectLocal(center3.map((v,k)=>v+axisU[k]*.24)),pv=projectLocal(center3.map((v,k)=>v+axisV[k]*.24)),unit=.24;ctx.save();ctx.translate(origin[0],origin[1]);ctx.transform((pu[0]-origin[0])/unit,(pu[1]-origin[1])/unit,(pv[0]-origin[0])/unit,(pv[1]-origin[1])/unit,0,0);ctx.shadowColor='#090711';ctx.shadowBlur=.035;ctx.fillStyle='#d9ad50';ctx.font='bold .43px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(labelValues?.[i]??(sides===100?String((i*10)%100).padStart(2,'0'):sides===10?String((i+1)%10):String(i+1)),0,0);ctx.restore();const shine=ctx.createRadialGradient(x-scale*.24,y-scale*.32,1,x,y,scale*.82);shine.addColorStop(0,'#ffffff'+(z>.05?'38':'20'));shine.addColorStop(.55,'#ffffff08');shine.addColorStop(1,'#ffffff00');ctx.fillStyle=shine;ctx.fill();ctx.restore()})}
const animationLibrary=new Map();let animationUse=0;
function prepareAnimations(){[4,6,8,10,12,20].forEach(sides=>{const g=geometry(sides);for(let face=0;face<g.f.length;face++){const variants=[];for(let variant=0;variant<3;variant++){const seed=(sides*7919+face*104729+variant*15485863)>>>0;let z=seed;const rnd=()=>{z=(z*1664525+1013904223)>>>0;return z/4294967296};const begin=qn(qm(qa([0,1,0],rnd()*Math.PI*2),qa([1,0,0],rnd()*Math.PI*2))),end=faceEnd(g,face,0),spinX=(2.5+rnd()*1.4)*Math.PI*2,spinY=(3+rnd()*1.5)*Math.PI*2,spinZ=(3.5+rnd()*1.5)*Math.PI*2,frameset=[];for(let k=0;k<=48;k++){const t=k/48,ease=1-Math.pow(1-t,3),q=qs(begin,end,ease),remaining=1-ease,rx=qa([1,0,0],spinX*remaining),ry=qa([0,1,0],spinY*remaining),rz=qa([0,0,1],spinZ*remaining),tumble=qm(rz,qm(ry,rx));frameset.push(qn(qm(tumble,q)))}variants.push(frameset)}animationLibrary.set(sides+':'+face,variants)}})}
const DICE_ANIMATION_DB='dmstation-dice-animations-v1';let diceAnimationDbPromise;function openDiceAnimationDb(){if(!('indexedDB'in window))return Promise.resolve(null);if(!diceAnimationDbPromise)diceAnimationDbPromise=new Promise(resolve=>{const req=indexedDB.open(DICE_ANIMATION_DB,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('sprites'))req.result.createObjectStore('sprites',{keyPath:'key'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null)});return diceAnimationDbPromise}async function getSavedDiceAnimation(sides,value,frameset){const key=sides+'-'+value;let db=await openDiceAnimationDb(),blob=null;if(db)blob=await new Promise(resolve=>{const req=db.transaction('sprites','readonly').objectStore('sprites').get(key);req.onsuccess=()=>resolve(req.result?.blob||null);req.onerror=()=>resolve(null)});if(!blob){const cell=192,atlas=document.createElement('canvas');atlas.width=cell*7;atlas.height=cell*7;const ctx=atlas.getContext('2d'),frameCanvas=document.createElement('canvas');frameCanvas.width=cell;frameCanvas.height=cell;for(let i=0;i<49;i++){paint(frameCanvas,sides,value,frameset[i],i===48,false);ctx.drawImage(frameCanvas,(i%7)*cell,Math.floor(i/7)*cell)}blob=await new Promise(resolve=>atlas.toBlob(resolve,'image/webp',.88));if(db&&blob){await new Promise(resolve=>{const tx=db.transaction('sprites','readwrite');tx.objectStore('sprites').put({key,blob,usedAt:Date.now()});tx.oncomplete=resolve;tx.onerror=resolve});const keys=await new Promise(resolve=>{const req=db.transaction('sprites','readonly').objectStore('sprites').getAll();req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>resolve([])});if(keys.length>24){keys.sort((a,b)=>a.usedAt-b.usedAt);await new Promise(resolve=>{const tx=db.transaction('sprites','readwrite'),store=tx.objectStore('sprites');keys.slice(0,keys.length-24).forEach(item=>store.delete(item.key));tx.oncomplete=resolve;tx.onerror=resolve})}}}if(!blob)return null;try{return {bitmap:await createImageBitmap(blob)}}catch(e){return null}}const dice3DReady=import('../../assets/dice3d.js').then(mod=>{dice3DEngine=mod;return mod}).catch(error=>{console.error('No se pudo cargar el motor 3D de dados:',error);return null});
async function show(x){
 const showSequence=++diceShowSequence;
  if(E('diceAnimation')?.checked===false){close();return;}
 // A previous result's auto-close must never clear a newer roll's renderer.
 if(diceBannerTimer){clearTimeout(diceBannerTimer);diceBannerTimer=null}
 const stage=E('diceStage'),overlay=E('diceOverlay'),sceneEl=document.querySelector('.stage'),sceneRect=sceneEl?.getBoundingClientRect();
 overlay.style.top=sceneRect?Math.round(sceneRect.top+sceneRect.height/2)+'px':'50%';
 overlay.classList.remove('dice-natural-critical');overlay.classList.remove('hidden');
 E('diceOverlaySubtitle').textContent=(pendingRollLabel?pendingRollLabel+' · ':'')+({generic:'Tirada',check:'Prueba de característica',save:'Tirada de salvación',attack:'Ataque',initiative:'Iniciativa',damage:'Daño',healing:'Curación','hit-dice':'Dados de golpe','death-save':'Salvación contra muerte',percentile:'Percentil'}[x.kind]||'Tirada')+' · '+x.formula+(x.criticalDamage?' · CRÍTICO':x.mode==='advantage'?' · Ventaja':x.mode==='disadvantage'?' · Desventaja':'')+(x.cd!==null?' · CD '+x.cd:'');
 E('diceTotal').textContent='…';E('diceVerdict').textContent='';E('diceVerdict').className='dice-verdict';E('diceBreakdown').textContent='';E('diceTotal').className='dice-total';stopFrames();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const D20_CALIBRATED_QUATERNIONS=[[0.64604989,-0.76307070,-0.01567740,-0.00984234],[0.40143107,0.77060018,0.22911942,0.43878554],[0.59208197,0.10143917,0.7041317,-0.3786127],[0.38545489,0.31401466,0.11384383,0.86015051],[0.57548353,0.08961137,-0.71417991,0.38824678],[0.37649063,0.34702527,-0.11032414,-0.85185495],[0.00575424,0.00997339,0.8915855,-0.45270598],[0.40601925,0.77216427,-0.24382069,-0.42362977],[0.9096137,-0.28749794,0.13315149,0.26873507],[0.26877082,0.91466386,0.27316747,-0.12857602],[0.91715583,-0.23431028,-0.16005684,-0.27983153],[0.25842286,0.91384242,-0.28166332,0.13702347],[0.77858851,-0.3810985,-0.44650654,0.22180121],[0.00416849,-0.02446061,0.47530045,0.87947358],[0.30167726,-0.37997668,-0.86957312,0.09193005],[0.12577519,-0.60074962,0.36141497,0.70189722],[0.36406595,-0.3670349,0.85047135,-0.0971589],[0.10072728,-0.55864405,-0.36258737,-0.73912194],[0.77766805,-0.39011012,0.43454335,-0.23284883],[0.74489636,0.6666522,-0.01420436,0.02241656]];
 const makeMotion=(sides,target,value,kept,labelValues)=>{const g=geometry(sides);if(sides===20){const end=qn(D20_CALIBRATED_QUATERNIONS[Math.max(0,Math.min(19,value-1))]);const begin=qn(qm(qa([0,1,0],Math.random()*Math.PI*2),qa([1,0,0],Math.random()*Math.PI*2))),spinX=(3.1+Math.random()*1.1)*Math.PI*2,spinY=(3.6+Math.random()*1.2)*Math.PI*2,spinZ=(4.0+Math.random()*1.4)*Math.PI*2,frameset=[];for(let k=0;k<=48;k++){const t=k/48,ease=1-Math.pow(1-t,3),q=qs(begin,end,ease),remaining=1-ease,rx=qa([1,0,0],spinX*remaining),ry=qa([0,1,0],spinY*remaining),rz=qa([0,0,1],spinZ*remaining),tumble=qm(rz,qm(ry,rx));frameset.push(qn(qm(tumble,q)))}return {sides,value,kept,geometry:g,labelValues,frames:frameset}}const variants=animationLibrary.get(sides+':'+target)||[],variant=variants[animationUse++%Math.max(1,variants.length)];return {sides,value,kept,geometry:g,labelValues,frames:variant||[faceEnd(g,target,0)]}};
 const motions=x.values.flatMap(v=>{if(v.sides!==100){const g=geometry(v.sides),target=Math.max(0,Math.min(g.f.length-1,v.value-1));return [makeMotion(v.sides,target,v.value,v.kept)]}const tens=v.value===100?0:Math.floor(v.value/10)*10,units=v.value%10,tensDigit=tens/10,faceForDigit=d=>d===0?9:d-1,tensLabels=Array.from({length:10},(_,i)=>i===9?'00':String((i+1)*10)),unitLabels=Array.from({length:10},(_,i)=>String((i+1)%10));return [makeMotion(10,faceForDigit(tensDigit),tens,v.kept,tensLabels),makeMotion(10,faceForDigit(units),units,v.kept,unitLabels)]});
 function finish(){
  const base=x.score-x.modifier;
  const total=x.total;
  const breakdown=x.values.map(v=>'d'+v.sides+': '+v.value+(v.kept?'':' (descartado)')).join(' · ');
  const verdict=E('diceVerdict'),totalNode=E('diceTotal'),breakdownNode=E('diceBreakdown');
  totalNode.textContent=String(base);
  breakdownNode.textContent=breakdown;
  if(x.naturalD20===20){totalNode.classList.add('dice-crit');overlay.classList.add('dice-natural-critical');}
  if(x.naturalD20===1)totalNode.classList.add('dice-fail');
  const revealVerdict=()=>{
   if(showSequence!==diceShowSequence)return;
   verdict.className='dice-verdict dice-verdict-reveal';
   if(x.kind==='death-save'){verdict.textContent=x.deathOutcome==='regain'?'RECUPERAS 1 PG':x.deathOutcome==='two-fail'?'2 FALLOS':x.deathOutcome==='success'?'ÉXITO':'FALLO';verdict.classList.add(x.success?'success':'failure')}
   else if(x.naturalD20===20){verdict.textContent='CRÍTICO';verdict.classList.add('success')}
   else if(x.naturalD20===1){verdict.textContent='PIFIA';verdict.classList.add('failure')}
   else if(x.cd!==null){verdict.textContent=x.success?'ÉXITO':'FRACASO';verdict.classList.add(x.success?'success':'failure')}
   if(diceBannerTimer)clearTimeout(diceBannerTimer);
   diceBannerTimer=setTimeout(close,4200);
  };
  const showDifficulty=()=>{
   if(showSequence!==diceShowSequence)return;
   if(x.cd!==null){verdict.textContent='CD '+x.cd;verdict.className='dice-verdict dice-verdict-pending';}
   setTimeout(revealVerdict,reduced?0:x.cd!==null?1150:650);
  };
  const applyBonus=()=>{
   if(showSequence!==diceShowSequence)return;
   if(!x.modifier){showDifficulty();return}
   const start=performance.now(),duration=1350,from=base,to=total;
   const countFrame=now=>{
    if(showSequence!==diceShowSequence)return;
    const t=Math.min(1,(now-start)/duration),ease=1-Math.pow(1-t,3);
    totalNode.textContent=String(Math.round(from+(to-from)*ease));
    if(t<1)requestAnimationFrame(countFrame);
    else{totalNode.textContent=String(total);breakdownNode.textContent=breakdown+'  '+(x.modifier>0?'+ ':'− ')+Math.abs(x.modifier)+'  =  '+total;totalNode.classList.remove('dice-total-pop');void totalNode.offsetWidth;totalNode.classList.add('dice-total-pop');showDifficulty()}
   };
   requestAnimationFrame(countFrame);
  };
  setTimeout(applyBonus,reduced?0:420);
 }
 let rendered=false;const engine=await Promise.race([dice3DReady,new Promise(resolve=>setTimeout(()=>resolve(null),1800))]);
 if(engine){try{rendered=await new Promise(resolve=>{let settled=false;const done=value=>{if(settled)return;settled=true;clearTimeout(watchdog);resolve(value)};const watchdog=setTimeout(()=>{console.warn('La animación 3D excedió el tiempo esperado; se activa el modo alternativo.');done(false);engine.cancelRender?.()},4200);Promise.resolve(engine.render(stage,motions,()=>done(true),error=>{console.error('Falló el render 3D de dados:',error);done(false)})).catch(error=>{console.error('La promesa del render 3D falló:',error);done(false)})})}catch(error){console.error('No se pudo iniciar el render 3D:',error)}}
 if(showSequence!==diceShowSequence)return;
 if(rendered){finish();return}
 const fallbackMotions=motions.filter(motion=>motion.sides!==20);
  // Never draw a procedural d20: d20 visuals must come exclusively from the gold GLB renderer.
  stage.innerHTML=fallbackMotions.map(()=>'<div class="dice-canvas-wrap"><canvas width="480" height="480"></canvas></div>').join('');
  const canvases=[...stage.querySelectorAll('canvas')],start=performance.now(),duration=reduced?0:2300;
  function frame(now){const t=duration?Math.min(1,(now-start)/duration):1,idx=Math.min(48,Math.round(t*48));canvases.forEach((canvas,i)=>paint(canvas,fallbackMotions[i].sides,fallbackMotions[i].value,fallbackMotions[i].frames[Math.min(idx,fallbackMotions[i].frames.length-1)],t===1,!fallbackMotions[i].kept,fallbackMotions[i].labelValues));if(t<1)frames.push(requestAnimationFrame(frame));else finish()}
  if(canvases.length)frames.push(requestAnimationFrame(frame));else finish();
}
prepareAnimations();
function execute(){try{last=roll();save(last);show(last);pendingRollLabel=''}catch(e){diceCore.notify(e.message)}}function rollDiceFromExternal(notation,label){try{E('diceFormula').value=notation;E('diceFormula').dispatchEvent(new Event('input',{bubbles:true}));pendingRollLabel=String(label||'');document.querySelector('input[name="diceMode"][value="normal"]').checked=true;if(E('diceKind'))E('diceKind').value='generic';if(E('diceCritical'))E('diceCritical').checked=false;E('diceCD').value='';execute()}catch(e){pendingRollLabel='';diceCore.notify(e.message)}};
function confirmClearHistory(){return new Promise(resolve=>{const host=document.fullscreenElement||document.body,dialog=document.createElement('div');dialog.setAttribute('role','presentation');dialog.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:18px;background:#080711c9;backdrop-filter:blur(4px)';dialog.innerHTML='<section role="alertdialog" aria-modal="true" aria-labelledby="diceClearTitle" aria-describedby="diceClearDescription" style="width:min(360px,100%);box-sizing:border-box;padding:22px;background:#211d30;border:1px solid #75618e;border-radius:12px;box-shadow:0 22px 70px #000c;color:#f4effa;font:14px/1.5 system-ui,sans-serif"><h2 id="diceClearTitle" style="margin:0 0 9px;font-size:17px;color:#fff">Limpiar historial de dados</h2><p id="diceClearDescription" style="margin:0 0 20px;color:#c9c2d4">Se eliminarán todas las tiradas guardadas. Esta acción no se puede deshacer.</p><div style="display:flex;justify-content:flex-end;gap:9px"><button type="button" data-cancel style="padding:9px 13px;border:1px solid #665b76;border-radius:6px;background:#302a3d;color:#eee8f5;cursor:pointer">Cancelar</button><button type="button" data-confirm style="padding:9px 13px;border:1px solid #a47a42;border-radius:6px;background:#8b612d;color:#fff;font-weight:700;cursor:pointer">Limpiar historial</button></div></section>';const finish=value=>{dialog.remove();document.removeEventListener('keydown',onKey,true);resolve(value)};const onKey=e=>{if(e.key==='Escape'){e.preventDefault();finish(false)}if(e.key==='Tab'){const buttons=[...dialog.querySelectorAll('button')],first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};dialog.addEventListener('click',e=>{if(e.target===dialog)finish(false)});dialog.querySelector('[data-cancel]').onclick=()=>finish(false);dialog.querySelector('[data-confirm]').onclick=()=>finish(true);document.addEventListener('keydown',onKey,true);host.appendChild(dialog);dialog.querySelector('[data-cancel]').focus()})}function initDiceTool(){log();E('diceCount').onchange=build;E('diceType').onchange=build;E('diceMod').oninput=build;E('diceRoll').onclick=execute;E('diceClear').onclick=async()=>{if(await confirmClearHistory()){localStorage.removeItem(key);log()}};initQuickDiceDock();};
function initQuickDiceDock(){const dock=E('quickDiceDock');if(!dock||dock.dataset.ready)return;dock.dataset.ready='1';let quickMode='normal',quickBonus=0;const button=dock.querySelector('[data-quick-roll="20"]'),bonus=E('quickDiceBonus'),cdInput=E('quickDiceCD');if(!button)return;const updateBonus=()=>{if(bonus)bonus.textContent='+'+quickBonus;dock.querySelectorAll('[data-quick-bonus]').forEach(b=>{const delta=Number(b.dataset.quickBonus);b.disabled=(delta<0&&quickBonus===0)||(delta>0&&quickBonus===20)})};dock.querySelectorAll('[data-quick-mode]').forEach(b=>b.addEventListener('click',()=>{quickMode=b.dataset.quickMode;dock.querySelectorAll('[data-quick-mode]').forEach(x=>{const active=x===b;x.classList.toggle('active',active);x.setAttribute('aria-pressed',String(active))})}));dock.querySelectorAll('[data-quick-bonus]').forEach(b=>b.addEventListener('click',()=>{quickBonus=Math.max(0,Math.min(20,quickBonus+Number(b.dataset.quickBonus)));updateBonus()}));button.onclick=()=>{if(!E('diceFormula')){diceCore.call('panels','openModule','Dados');E('module').classList.add('hidden')}E('diceFormula').value='1d20'+(quickBonus?'+'+quickBonus:'');E('diceMod').value=String(quickBonus);const quickCD=Number(cdInput?.value||0);E('diceCD').value=quickCD>0?String(quickCD):'';if(cdInput)cdInput.value='0';if(E('diceKind'))E('diceKind').value='generic';if(E('diceCritical'))E('diceCritical').checked=false;const selected=document.querySelector('input[name="diceMode"][value="'+quickMode+'"]');if(selected)selected.checked=true;execute()};updateBonus()}
initQuickDiceDock();
function mountQuickDiceIcons(){const dock=E('quickDiceDock');if(!dock||dock.dataset.icon3d)return;dock.dataset.icon3d='pending';dice3DReady.then(async engine=>{if(!engine?.mountDieIcons){dock.dataset.icon3d='fallback';return}const specs=[{id:20,sides:20}];await engine.mountDieIcons(dock,specs);}).catch(error=>{console.error(error);dock.dataset.icon3d='fallback'})}
mountQuickDiceIcons();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&E('diceOverlay')&&!E('diceOverlay').classList.contains('hidden'))close()});
diceCore.registerModule('dice',{rollFromExternal:rollDiceFromExternal,initDiceTool});
})();
// Pantalla del DM: referencia rápida D&D 2024 en formato panorámico.
(()=>{
 const trigger=document.getElementById('dmScreenBtn');
 if(!trigger)return;
 const screen=document.createElement('section');
 screen.id='dmReferenceScreen';
 screen.className='dm-reference-screen hidden';
 screen.setAttribute('role','dialog');
 screen.setAttribute('aria-modal','true');
 screen.setAttribute('aria-label','Pantalla del DM');
 screen.innerHTML=`
  <header class="dm-screen-header">
   <div class="dm-screen-brand"><img class="dm-screen-logo" src="./assets/DMstation%20logo.png" alt="DM Station" title="Volver a campañas" role="button" tabindex="0" style="width:112px;height:30px;object-fit:contain;cursor:pointer"><div><b>PANTALLA DEL DM</b><small>REFERENCIA RÁPIDA · D&D 2024</small></div></div>
   <div class="dm-screen-hint">Pulsa <kbd>ESC</kbd> para cerrar</div>
   <button class="dm-screen-close" type="button" aria-label="Cerrar pantalla del DM">✕</button>
  </header>
  <main class="dm-screen-columns">
   <article class="dm-column">
    <h2>01 <span>PRUEBAS</span></h2>
    <section class="dm-card"><h3>Clases de dificultad</h3><div class="dm-dc-list"><div><span>Muy fácil</span><b>5</b></div><div><span>Fácil</span><b>10</b></div><div><span>Moderada</span><b>15</b></div><div><span>Difícil</span><b>20</b></div><div><span>Muy difícil</span><b>25</b></div><div><span>Casi imposible</span><b>30</b></div></div></section>
    <section class="dm-card"><h3>Resolución</h3><p><b>Prueba de característica:</b> d20 + modificador de característica + competencia (si corresponde).</p><p><b>Tirada de salvación:</b> d20 + modificador; añade competencia si el personaje es competente en esa salvación.</p><p><b>Ventaja:</b> tira 2d20 y conserva el mayor. <b>Desventaja:</b> conserva el menor.</p><p>Varias fuentes de ventaja o desventaja no acumulan dados adicionales. Si coinciden ambas, se cancelan.</p></section>
    <section class="dm-card"><h3>Competencia</h3><p>Se añade el bonificador por competencia cuando una regla indica que el personaje es competente en la prueba, salvación o ataque.</p><p><b>CD de conjuro:</b> 8 + bonificador por competencia + modificador de característica mágica.</p><p><b>Modificador:</b> (puntuación − 10) ÷ 2, redondeado hacia abajo.</p></section>
   </article>
   <article class="dm-column">
    <h2>02 <span>COMBATE</span></h2>
    <section class="dm-card"><h3>Orden del combate</h3><ol><li>Determina sorpresa, si corresponde.</li><li>Establece iniciativa para participantes.</li><li>Los participantes actúan en orden descendente de iniciativa.</li><li>Al terminar los turnos, comienza una nueva ronda.</li></ol></section>
    <section class="dm-card"><h3>En tu turno</h3><ul><li>Muévete hasta tu velocidad, repartiendo el movimiento antes y después de acciones.</li><li>Realiza tu acción.</li><li>Usa una acción adicional si una regla o capacidad te la concede.</li><li>Interactúa con un objeto; una interacción adicional puede requerir la acción Utilizar.</li></ul><p><b>Reacción:</b> respuesta a un desencadenante. Se recupera al inicio de tu siguiente turno.</p></section>
    <section class="dm-card"><h3>Acciones habituales</h3><div class="dm-tags"><span>Atacar</span><span>Magia</span><span>Correr</span><span>Destrabarse</span><span>Esquivar</span><span>Ayudar</span><span>Esconderse</span><span>Preparar</span><span>Buscar</span><span>Estudiar</span><span>Influir</span><span>Utilizar</span></div></section>
    <section class="dm-card"><h3>Cobertura</h3><p><b>Media:</b> +2 a CA y salvaciones de Destreza.</p><p><b>Tres cuartos:</b> +5 a CA y salvaciones de Destreza.</p><p><b>Total:</b> no puede ser objetivo directo de ataques o conjuros, aunque algunos efectos pueden alcanzarlo.</p></section>
   </article>
   <article class="dm-column">
    <h2>03 <span>CONDICIONES</span></h2>
    <div class="dm-condition-list">
     <section><b>Cegado</b><p>No puede ver; falla pruebas que requieran vista. Sus ataques tienen desventaja y los ataques contra él tienen ventaja.</p></section>
     <section><b>Hechizado</b><p>No puede atacar al hechizador ni elegirlo como objetivo de efectos dañinos. El hechizador tiene ventaja en pruebas sociales contra él.</p></section>
     <section><b>Ensordecido</b><p>No puede oír y falla pruebas que requieran oído.</p></section>
     <section><b>Asustado</b><p>Desventaja en pruebas y ataques mientras la fuente del miedo esté a la vista; no puede acercarse voluntariamente a ella.</p></section>
     <section><b>Agarrado</b><p>Velocidad 0. Termina si quien agarra queda incapacitado o si un efecto aleja al objetivo.</p></section>
     <section><b>Incapacitado</b><p>No puede realizar acciones ni reacciones.</p></section>
     <section><b>Invisible</b><p>No puede ser visto sin ayuda especial; tiene ventaja en sus ataques y en iniciativa. Los ataques contra él tienen desventaja.</p></section>
     <section><b>Paralizado</b><p>Incapacitado, velocidad 0 y no puede hablar. Falla salvaciones de Fuerza y Destreza; los ataques contra él tienen ventaja y los impactos desde 5 pies son críticos.</p></section>
     <section><b>Petrificado</b><p>Se transforma en sustancia inanimada; queda incapacitado, no puede moverse ni hablar y no percibe su entorno.</p></section>
     <section><b>Envenenado</b><p>Desventaja en tiradas de ataque y pruebas de característica.</p></section>
     <section><b>Derribado</b><p>Solo puede arrastrarse o levantarse; ataques cercanos contra él tienen ventaja y los ataques a distancia, desventaja.</p></section>
     <section><b>Restringido</b><p>Velocidad 0; desventaja en ataques y salvaciones de Destreza. Ataques contra él tienen ventaja.</p></section>
     <section><b>Aturdido</b><p>Incapacitado, no puede moverse y solo puede hablar con dificultad. Falla salvaciones de Fuerza y Destreza; los ataques contra él tienen ventaja.</p></section>
     <section><b>Inconsciente</b><p>Incapacitado, no puede moverse ni hablar y no percibe; cae derribado. Falla salvaciones de Fuerza y Destreza. Ataques cercanos que lo impacten son críticos.</p></section>
     <section><b>Agotamiento</b><p>Cada nivel impone −2 a pruebas d20 y reduce la velocidad en 5 pies. A nivel 6, la criatura muere.</p></section>
    </div>
   </article>
   <article class="dm-column">
    <h2>04 <span>EXPLORACIÓN</span></h2>
    <section class="dm-card"><h3>Ritmo de viaje</h3><p><b>Rápido:</b> permite avanzar más deprisa, con penalizaciones a la percepción pasiva y al sigilo según las reglas de viaje.</p><p><b>Normal:</b> ritmo estándar de desplazamiento.</p><p><b>Lento:</b> permite avanzar con mayor cautela y facilita ciertas tareas de exploración.</p><p>El terreno, el clima, la visibilidad y el tipo de desplazamiento pueden modificar el ritmo.</p></section>
    <section class="dm-card"><h3>Percepción y visibilidad</h3><p><b>Luz brillante:</b> visión normal.</p><p><b>Luz tenue:</b> área ligeramente oscurecida; impone desventaja en pruebas de Sabiduría (Percepción) que dependan de la vista.</p><p><b>Oscuridad:</b> área muy oscurecida; una criatura sin visión especial queda efectivamente cegada respecto a lo que intenta ver allí.</p><p><b>Cobertura y línea de visión:</b> determina si el objetivo puede ser visto y si existe una ruta despejada hasta él.</p></section>
    <section class="dm-card"><h3>Terreno y entorno</h3><p><b>Terreno difícil:</b> cada pie de movimiento cuesta un pie adicional.</p><p>Considera obstáculos, superficies resbaladizas, escalada, natación, saltos, clima extremo y peligros ambientales.</p><p>Aplica las reglas específicas cuando una situación esté cubierta por ellas; en los demás casos, establece una CD apropiada.</p></section>
    <section class="dm-card"><h3>Descansos</h3><p><b>Corto:</b> al menos 1 hora; permite gastar Dados de Golpe para recuperar puntos de golpe y recuperar recursos que indiquen descanso corto.</p><p><b>Largo:</b> al menos 8 horas; recupera puntos de golpe y parte de los recursos según las reglas de descanso largo.</p><p>Un descanso largo tiene límites de frecuencia y puede interrumpirse por actividad extenuante.</p></section>
   </article>

  </main>
  <footer class="dm-screen-footer"><span>REGLAS 2024 · CONSULTA RÁPIDA</span></footer>`;
 document.body.appendChild(screen);
 // Ajusta la escala del tablero al alto disponible para que toda la referencia
 // quede visible de una vez, sin desplazamiento vertical u horizontal.
 const fitDMReference=()=>{
  const main=screen.querySelector('.dm-screen-columns');
  if(screen.classList.contains('hidden')||!main)return;
  screen.style.setProperty('--dm-fit','1');
  const columns=[...main.querySelectorAll('.dm-column')];
  const rows=Math.max(1,getComputedStyle(main).gridTemplateRows.split(' ').length);
  const available=Math.max(1,window.innerHeight-main.getBoundingClientRect().top-18);
  const tallest=Math.max(...columns.map(column=>column.scrollHeight),1);
  const fit=Math.min(1,available/(tallest*rows));
  screen.style.setProperty('--dm-fit',String(Math.max(.35,fit)));
 };
 const scheduleDMFit=()=>{
  requestAnimationFrame(()=>requestAnimationFrame(fitDMReference));
 };
 const dmScreenObserver=new ResizeObserver(scheduleDMFit);
 dmScreenObserver.observe(screen);
 window.addEventListener('resize',scheduleDMFit);
 // La Pantalla del DM se muestra dentro de la ventana, sin activar fullscreen.
 const close=()=>{screen.classList.add('hidden');trigger.focus();};
 trigger.addEventListener('click',()=>{screen.classList.remove('hidden');scheduleDMFit();screen.querySelector('.dm-screen-close').focus();});
 const goCampaigns=()=>{screen.classList.add('hidden');document.getElementById('characterAppOverlay')?.classList.add('hidden');document.querySelector('.app')?.classList.add('hidden');document.getElementById('campaignScreen')?.classList.remove('hidden');window.DMWorkspaceCore?.renderCampaigns?.();};
 const logo=screen.querySelector('.dm-screen-logo');
 logo.addEventListener('click',goCampaigns);
 logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();goCampaigns();}});
 screen.querySelector('.dm-screen-close').addEventListener('click',close);
 screen.addEventListener('click',e=>{if(e.target===screen)close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!screen.classList.contains('hidden')){e.preventDefault();close();}});
})();
