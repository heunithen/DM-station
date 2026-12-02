(function(){
 const core=window.DMWorkspaceCore;
 if(!core)return;
 const previous=document.getElementById('previousScene');
 const next=document.getElementById('nextScene');
 function scenesInCurrentFolder(){
  const state=core.getState(),active=core.getScene();
  return state.scenes.map((scene,index)=>({scene,index})).filter(entry=>entry.scene.folderId===active?.folderId);
 }
 function refresh(){
  const entries=scenesInCurrentFolder(),active=core.getState().activeScene;
  const position=entries.findIndex(entry=>entry.index===active);
  if(previous)previous.disabled=position<=0;
  if(next)next.disabled=position<0||position>=entries.length-1;
 }
 function move(direction){
  const entries=scenesInCurrentFolder(),active=core.getState().activeScene;
  const position=entries.findIndex(entry=>entry.index===active),target=entries[position+direction];
  if(!target)return;
  const state=core.getState();
  state.activeScene=target.index;
  state.activeFolderId=target.scene.folderId;
  core.setSelectedLayer(0);
  core.setSelectedItem(null);
  core.render();
  core.persist();
  core.call('panels','activateFolderMusic');
  refresh();
 }
 previous?.addEventListener('click',()=>move(-1));
 next?.addEventListener('click',()=>move(1));
 const title=document.getElementById('sceneName');
 if(title&&typeof MutationObserver!=='undefined')new MutationObserver(refresh).observe(title,{childList:true,characterData:true,subtree:true});
 refresh();
})();