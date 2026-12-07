const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_BODY_BYTES = 180_000;
const MAX_CHARACTER_BYTES = 150_000;
const json = (data, status = 200, origin = "*") => new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type,authorization" } });
const hex = bytes => [...new Uint8Array(bytes)].map(v => v.toString(16).padStart(2,"0")).join("");
const digest = async value => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
const randomToken = (bytes=32) => { const data=new Uint8Array(bytes); crypto.getRandomValues(data); return btoa(String.fromCharCode(...data)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); };
const readJson = async request => { const raw=await request.text(); if(new TextEncoder().encode(raw).length>MAX_BODY_BYTES) throw new Error("El envío supera el tamaño permitido."); try{return JSON.parse(raw)}catch{throw new Error("El contenido enviado no es JSON válido.")} };
const authToken = request => (request.headers.get("authorization")||"").replace(/^Bearer\s+/i,"").trim();
const validCharacter = value => value && typeof value==="object" && !Array.isArray(value) && typeof value.name==="string" && value.name.trim().length>0 && value.name.length<=100 && typeof value.characterClass==="string" && value.abilities && typeof value.abilities==="object";
export default {
 async fetch(request, env) {
  const url=new URL(request.url), requestOrigin=request.headers.get("origin")||"", origin=env.ALLOWED_ORIGIN||"https://heunithen.github.io";
  if(requestOrigin && requestOrigin!==origin)return json({error:"Origen no autorizado."},403,origin);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{"access-control-allow-origin":origin,"access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"content-type,authorization","access-control-max-age":"86400"}});
  if(!env.DB) return json({error:"Base de datos no configurada."},503,origin);
  try {
   if(request.method==="POST" && url.pathname==="/api/invites"){
    const body=await readJson(request), campaignName=String(body.campaignName||"Campaña").trim().slice(0,80);
    const inviteId=randomToken(12), inviteToken=randomToken(), ownerToken=randomToken();
    await env.DB.prepare("INSERT INTO invites (id,campaign_name,invite_hash,owner_hash,created_at,active) VALUES (?,?,?,?,?,1)").bind(inviteId,campaignName,await digest(inviteToken),await digest(ownerToken),Date.now()).run();
    return json({inviteId,inviteToken,ownerToken,campaignName},201,origin);
   }
   const publicMatch=url.pathname.match(/^\/api\/invites\/([A-Za-z0-9_-]+)$/);
   const submitMatch=url.pathname.match(/^\/api\/invites\/([A-Za-z0-9_-]+)\/submissions$/);
   if(request.method==="GET" && publicMatch){
    const invite=await env.DB.prepare("SELECT id,campaign_name,active FROM invites WHERE id=?").bind(publicMatch[1]).first();
    if(!invite||!invite.active)return json({error:"Este enlace ya no está disponible."},404,origin);
    return json({id:invite.id,campaignName:invite.campaign_name},200,origin);
   }
   if(request.method==="POST" && submitMatch){
    const invite=await env.DB.prepare("SELECT id,active,invite_hash FROM invites WHERE id=?").bind(submitMatch[1]).first();
    if(!invite||!invite.active||await digest(authToken(request))!==invite.invite_hash)return json({error:"Enlace inválido o desactivado."},403,origin);
    const body=await readJson(request), character=body.character;
    if(!validCharacter(character))return json({error:"La ficha está incompleta o no tiene un formato válido."},400,origin);
    if(new TextEncoder().encode(JSON.stringify(character)).length>MAX_CHARACTER_BYTES)return json({error:"La ficha supera el tamaño permitido."},413,origin);
    const id=randomToken(12);
    await env.DB.prepare("INSERT INTO submissions (id,invite_id,character_json,status,created_at) VALUES (?,?,?,'pending',?)").bind(id,invite.id,JSON.stringify(character),Date.now()).run();
    return json({ok:true,id},201,origin);
   }
   const inboxMatch=url.pathname.match(/^\/api\/invites\/([A-Za-z0-9_-]+)\/submissions$/);
   if(request.method==="GET" && inboxMatch){
    const invite=await env.DB.prepare("SELECT id,owner_hash,active FROM invites WHERE id=?").bind(inboxMatch[1]).first();
    if(!invite||await digest(authToken(request))!==invite.owner_hash)return json({error:"No autorizado."},403,origin);
    const {results=[]}=await env.DB.prepare("SELECT id,character_json,status,created_at FROM submissions WHERE invite_id=? ORDER BY created_at DESC LIMIT 100").bind(invite.id).all();
    return json({active:Boolean(invite.active),submissions:results.map(row=>({id:row.id,character:JSON.parse(row.character_json),status:row.status,createdAt:row.created_at}))},200,origin);
   }
   const statusMatch=url.pathname.match(/^\/api\/invites\/([A-Za-z0-9_-]+)\/submissions\/([A-Za-z0-9_-]+)$/);
   if(request.method==="POST" && statusMatch){
    const invite=await env.DB.prepare("SELECT id,owner_hash FROM invites WHERE id=?").bind(statusMatch[1]).first();
    if(!invite||await digest(authToken(request))!==invite.owner_hash)return json({error:"No autorizado."},403,origin);
    const body=await readJson(request), status=body.status;
    if(!["accepted","rejected"].includes(status))return json({error:"Estado no válido."},400,origin);
    const result=await env.DB.prepare("UPDATE submissions SET status=? WHERE id=? AND invite_id=? AND status='pending'").bind(status,statusMatch[2],invite.id).run();
    if(!result.meta.changes)return json({error:"El envío ya fue procesado o no existe."},404,origin);
    return json({ok:true,status},200,origin);
   }
   const revokeMatch=url.pathname.match(/^\/api\/invites\/([A-Za-z0-9_-]+)\/revoke$/);
   if(request.method==="POST" && revokeMatch){
    const invite=await env.DB.prepare("SELECT id,owner_hash FROM invites WHERE id=?").bind(revokeMatch[1]).first();
    if(!invite||await digest(authToken(request))!==invite.owner_hash)return json({error:"No autorizado."},403,origin);
    await env.DB.prepare("UPDATE invites SET active=0 WHERE id=?").bind(invite.id).run();
    return json({ok:true},200,origin);
   }
   return json({error:"Ruta no encontrada."},404,origin);
  } catch(error){ return json({error:error.message||"Error interno."},400,origin); }
 }
};