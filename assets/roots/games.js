(()=>{
 const $=id=>document.getElementById(id),pick=$('game'),scene=$('scene'),control=$('control');
 const shared={
  $,scene,control,
  quiet:()=>!window.islandMotion?.current()||document.documentElement.classList.contains('iw-still'),
  say:txt=>$('news').textContent=txt,
  stamp:()=>window.dispatchEvent(new CustomEvent('yardstamp',{detail:'yardtime'})),
  head:(eyebrow,title,copy)=>$('prompt').innerHTML=`<span>${eyebrow}</span><h2>${title}</h2><p>${copy}</p>`,
  hud:(context,status)=>{$('where').textContent=context;$('round').textContent=status},
  proof:(list,extra,url,name)=>{
   const links=list.map(id=>ROOTS.sources[id]).map(([label,href])=>`<a href="${href}">${label}</a>`).join('');
   $('info').innerHTML=`<details><summary>${list.length?'Story, rules & sources':'About this scene'}</summary><p>${extra}</p>${links}${list.length?'<small>Source review · '+ROOTS.checked+'</small>':''}</details><a href="${url}">${name}</a><a href="play.html#journeys" data-stamp-link>Passport</a>`
  },
 };
 const picture=new URLSearchParams(location.search).get('mode')==='cards';
 const game='village';
 scene.dataset.part=game;
 pick.value=picture?'cards':'3d';
 addEventListener('pageshow',e=>{if(e.persisted)pick.value=scene.classList.contains('v-live')?'3d':'cards'});
 pick.onchange=()=>location.assign('?game=village'+(pick.value==='cards'?'&mode=cards':''));
 if(picture)dayStories(shared,game);
 else{
   shared.hud('Taíno daily life','3D');
   $('info').replaceChildren();shared.head('Jamaica · Imagined village','Taíno <em>daily life</em>','Walk, turn and work your way through the day.');
   scene.innerHTML='<div class="v-load">Preparing the village…</div>';
   const fallback=()=>{pick.value='cards';dayStories(shared,game);shared.say('The picture game is on. The 3D village needs WebGL 2 and its local assets.')};
   import('./village.js').then(m=>m.begin(shared,()=>false)).then(fn=>{if(!fn)fallback()}).catch(e=>{console.error(e);fallback()})
 }
})();
