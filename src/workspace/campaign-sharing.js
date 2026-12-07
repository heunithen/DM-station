(() => {
 const API=()=>String(window.DMSTATION_TRANSFER_API||"").replace(/\/$/,"");
 const $=s=>document.querySelector(s);
 const key=id=>"dmstation-campaign-invite:"+id;
 const request=async(path,{method="GET",token,body}={})=>{
  if(!API())throw new Error("El servicio de recepción todavía no está desplegado y configurado.");
  const response=await fetch(API()+path,{method,headers:{"content-type":"application/json",...(token?{authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"No se pudo completar la operación.");
  return data;
 };
 const styles=`.dm-share-overlay{position:fixed;inset:0;z-index:3000;display:grid;place-items:center;padding:20px;background:#080810cc;color:#eeeaf7}.dm-share-dialog{width:min(620px,100%);max-height:min(82vh,780px);overflow:auto;background:#20212d;border:1px solid #65567e;border-radius:12px;padding:22px;box-shadow:0 22px 70px #000b}.dm-share-dialog h2{font:500 24px Georgia,serif;margin:0 0 7px}.dm-share-muted{color:#aaa8ba;font-size:13px;line-height:1.5}.dm-share-link{display:flex;gap:8px;margin:16px 0}.dm-share-link input{min-width:0;flex:1;background:#151621;border:1px solid #514765;border-radius:6px;color:#eee;padding:10px}.dm-share-actions,.dm-share-row-actions{display:flex;gap:8px;flex-wrap:wrap}.dm-share-dialog button{border:1px solid #695783;border-radius:6px;padding:9px 12px;background:#343044;color:#f2edf9;cursor:pointer}.dm-share-dialog button.primary{background:#7251a8;border-color:#9274bd}.dm-share-dialog button:disabled{opacity:.55;cursor:wait}.dm-share-list{display:grid;gap:9px;margin:18px 0}.dm-share-item{padding:12px;border:1px solid #464151;border-radius:8px;background:#191a25}.dm-share-item strong{display:block;margin-bottom:5px}.dm-share-item small{display:block;color:#b8b3c5;margin-bottom:10px}.dm-share-status{margin-top:12px;color:#e4cf9c;min-height:20px;font-size:13px}.dm-share-divider{border:0;border-top:1px solid #454050;margin:20px 0}`;
 function ensureStyles(){if($("#dm-share-styles"))return;const s=document.createElement("style");s.id="dm-share-styles";s.textContent=styles;document.head.append(s)}
 function close(){ $("#dmShareOverlay")?.remove(); }
 function open(){
  const campaign=window.DMWorkspaceCore?.getActiveCampaign?.();
  if(!campaign?.id){window.DMWorkspaceCore?.notify("Abre una campaña antes de compartir su creador.");return;}
  ensureStyles();close();
  const overlay=document.createElement("div");overlay.id="dmShareOverlay";overlay.className="dm-share-overlay";
  overlay.innerHTML='<section class="dm-share-dialog" role="dialog" aria-modal="true" aria-labelledby="dmShareTitle"><h2 id="dmShareTitle">Creación de personajes</h2><p class="dm-share-muted"></p><div id="dmShareLinkArea"></div><hr class="dm-share-divider"><h3>Personajes recibidos</h3><p class="dm-share-muted">Los envíos quedan pendientes hasta que los aceptes. Solo se guardan en esta biblioteca al aprobarlos.</p><div id="dmShareInbox" class="dm-share-list"></div><div class="dm-share-actions"><button type="button" id="dmShareRefresh">Actualizar bandeja</button><button type="button" id="dmShareRevoke">Revocar enlace</button><button type="button" id="dmShareClose">Cerrar</button></div><div id="dmShareStatus" class="dm-share-status" role="status"></div></section>';
  document.body.append(overlay);overlay.querySelector(".dm-share-muted").textContent="Campaña: "+campaign.name;
  const status=overlay.querySelector("#dmShareStatus"),linkArea=overlay.querySelector("#dmShareLinkArea"),inbox=overlay.querySelector("#dmShareInbox");
  let credentials=null;try{credentials=JSON.parse(localStorage.getItem(key(campaign.id))||"null")}catch{}
  const setStatus=t=>{status.textContent=t||""};
  const showLink=()=>{
   if(credentials?.active===false){linkArea.innerHTML='<p class="dm-share-muted">El enlace anterior está revocado. Puedes generar uno nuevo; la bandeja de envíos anteriores seguirá disponible.</p><button type="button" class="primary" id="dmShareCreate">Generar nuevo enlace</button>';linkArea.querySelector("#dmShareCreate").onclick=create;return}
   if(!credentials){linkArea.innerHTML='<p class="dm-share-muted">Genera un enlace exclusivo para esta campaña. Cualquier persona que lo reciba podrá enviar una ficha hasta que revoques el enlace.</p><button type="button" class="primary" id="dmShareCreate">Generar enlace de creación</button>';linkArea.querySelector("#dmShareCreate").onclick=create;return}
   const link=new URL("./characters-html/",location.href);link.searchParams.set("invite",credentials.inviteId);link.hash=new URLSearchParams({token:credentials.inviteToken}).toString();
   linkArea.innerHTML='<p class="dm-share-muted">Enlace activo para esta campaña. Compártelo con los jugadores.</p><div class="dm-share-link"><input readonly aria-label="Enlace de creación"><button type="button" class="primary" id="dmShareCopy">Copiar enlace</button></div>';
   linkArea.querySelector("input").value=link.href;linkArea.querySelector("#dmShareCopy").onclick=async()=>{try{await navigator.clipboard.writeText(link.href);setStatus("Enlace copiado.")}catch{linkArea.querySelector("input").select();setStatus("Copia el enlace seleccionado.")}};
  };
  async function create(){const button=linkArea.querySelector("button");button.disabled=true;try{credentials=await request("/api/invites",{method:"POST",body:{campaignName:campaign.name}});localStorage.setItem(key(campaign.id),JSON.stringify(credentials));showLink();await refresh()}catch(e){setStatus(e.message)}finally{button.disabled=false}}
  async function refresh(){
   if(!credentials){inbox.innerHTML='<p class="dm-share-muted">Primero genera el enlace de esta campaña.</p>';return}
   inbox.innerHTML='<p class="dm-share-muted">Consultando envíos…</p>';
   try{
    const data=await request("/api/invites/"+encodeURIComponent(credentials.inviteId)+"/submissions",{token:credentials.ownerToken});
    const pending=data.submissions.filter(x=>x.status==="pending");
    if(!pending.length){inbox.innerHTML='<p class="dm-share-muted">No hay personajes pendientes de revisión.</p>';return}
    inbox.replaceChildren();
    for(const entry of pending){
     const card=document.createElement("article");card.className="dm-share-item";
     const title=document.createElement("strong");title.textContent=entry.character.name||"Personaje sin nombre";
     const detail=document.createElement("small");detail.textContent=[entry.character.species,entry.character.characterClass,entry.character.background,"Nivel "+(entry.character.level||1)].filter(Boolean).join(" · ");
     const actions=document.createElement("div");actions.className="dm-share-row-actions";
     const accept=document.createElement("button");accept.className="primary";accept.textContent="Aceptar";
     const reject=document.createElement("button");reject.textContent="Rechazar";
     const process=async decision=>{
      accept.disabled=reject.disabled=true;
      try{
       if(decision==="accepted"){
        const {CharacterStorageHTML}=await import("../../characters-html/js/storage.js");
        const existing=await CharacterStorageHTML.list({campaignId:campaign.id});
        if(!existing.some(character=>character.receivedSubmissionId===entry.id))await CharacterStorageHTML.save({...entry.character,id:undefined,campaignId:campaign.id,receivedFromInvite:credentials.inviteId,receivedSubmissionId:entry.id});
       }
       await request("/api/invites/"+encodeURIComponent(credentials.inviteId)+"/submissions/"+encodeURIComponent(entry.id),{method:"POST",token:credentials.ownerToken,body:{status:decision}});
       setStatus(decision==="accepted"?"Personaje añadido a la biblioteca de esta campaña.":"Personaje rechazado.");
       await refresh();
      }catch(e){accept.disabled=reject.disabled=false;setStatus(e.message)}
     };
     accept.onclick=()=>process("accepted");reject.onclick=()=>process("rejected");actions.append(accept,reject);card.append(title,detail,actions);inbox.append(card);
    }
   }catch(e){inbox.innerHTML='<p class="dm-share-muted"></p>';inbox.querySelector("p").textContent=e.message}
  }
  async function revoke(){if(!credentials)return; if(!confirm("¿Revocar el enlace de creación de esta campaña? Los jugadores ya no podrán enviar personajes."))return;try{await request("/api/invites/"+encodeURIComponent(credentials.inviteId)+"/revoke",{method:"POST",token:credentials.ownerToken});credentials.active=false;localStorage.setItem(key(campaign.id),JSON.stringify(credentials));showLink();await refresh();setStatus("Enlace revocado. Los envíos anteriores siguen disponibles para revisión.")}catch(e){setStatus(e.message)}}
  overlay.querySelector("#dmShareClose").onclick=close;overlay.querySelector("#dmShareRefresh").onclick=refresh;overlay.querySelector("#dmShareRevoke").onclick=revoke;overlay.addEventListener("click",e=>{if(e.target===overlay)close()});showLink();refresh();
 }
 document.addEventListener("DOMContentLoaded",()=>{
  const button=$("#campaignShareBtn");if(button)button.addEventListener("click",open);
 });
})();