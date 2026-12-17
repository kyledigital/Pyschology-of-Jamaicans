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
  canvas:label=>{
   const board=document.createElement('canvas');board.width=1200;board.height=960;board.tabIndex=0;
   board.setAttribute('aria-label',label+' Keyboard users can press Left or Right, then Space to flick.');
   scene.append(board);const ctx=board.getContext('2d');ctx.scale(2,2);return [board,ctx]
  }
 };
 document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=islandArt.svg(el.dataset.art));
 let dispose;
 function init(){
  window.YardReply?.clear();
  dispose?.();dispose=null;
  const q=new URLSearchParams(location.search).get('game');
  const game=Array.from(pick.options).some(o=>o.value===q)?q:'marbles';
  pick.value=game;scene.dataset.part=game;scene.replaceChildren();control.replaceChildren();shared.say('');
  document.title=pick.selectedOptions[0].textContent+' · Yuh Remember?';
  for(const a of document.querySelectorAll('.games-menu a')){
   if(a.search==='?game='+game)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  if(game==='marbles')dispose=schoolMarbles(shared);
  else if(game==='sail')dispose=bayGame(shared);
  else if(game==='village'&&new URLSearchParams(location.search).get('mode')!=='cards'){
   let stopped=false,close;
   shared.hud('Taíno daily life','3D');
   $('info').replaceChildren();shared.head('Jamaica · Imagined village','Taíno <em>daily life</em>','Walk, turn and work your way through the day.');
   scene.innerHTML='<div class="v-load">Preparing the village…</div>';
   const fallback=()=>{if(stopped)return;dayStories(shared,game);shared.say('The picture game is on. The 3D village needs WebGL 2 and its local assets.')};
   dispose=()=>{stopped=true;close?.()};
   import('./village.js').then(m=>m.begin(shared,()=>stopped)).then(fn=>{if(!fn)fallback();else if(stopped)fn();else close=fn}).catch(e=>{console.error(e);fallback()})
  }else dayStories(shared,game)
 }
 pick.onchange=()=>{history.pushState({},'','?game='+pick.value);init()};
 addEventListener('popstate',init);init()
})();
