import {actor} from './silk.js';

export function bookInvitation({motion,ready,root=document.getElementById('answer'),target=()=>root&&!root.hidden?root:null,watchChildren=false,returnFocus=()=>document.getElementById('next')}){
 const answer=root;
 if(!answer)return;
 const key='lj-anansi-book-invite-v1';
 let shown=false;
 try{shown=sessionStorage.getItem(key)==='1'}catch{}
 if(shown)return;

 const note=document.createElement('aside');
 note.className='anansi-book-invite';
 note.setAttribute('aria-label','A book suggestion from Anansi');
 note.innerHTML=`<div class="anansi-book-face">${actor}</div>
 <div><strong>Anansi: Wah learn more?</strong><a href="/book.html#preview">Read a free sample</a></div>
 <button type="button" aria-label="Dismiss Anansi’s book suggestion">×</button>`;
 const style=document.createElement('link');
 style.rel='stylesheet';
 style.href='/assets/finds/book-invitation.css';
 document.head.append(style);
 let observer,armed=false;
 const remove=()=>{note.remove();observer?.disconnect()};
 const quiet=()=>!ready()||!motion()||matchMedia('(prefers-reduced-motion: reduce)').matches;
 function mark(){shown=true;try{sessionStorage.setItem(key,'1')}catch{}}
 function sync(){
  const view=target(); if(!view){if(armed) remove();return}
  if(quiet()||document.querySelector('dialog[open]'))return;
  if(shown)return;
  mark();armed=true;view.append(note);
 }
 note.querySelector('button').addEventListener('click',()=>{
  remove();returnFocus()?.focus({preventScroll:true});
 });
 observer=new MutationObserver(sync);
 observer.observe(answer,watchChildren?{childList:true,subtree:true}:{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('anansi-preference',()=>{if(quiet()&&armed)remove()});
 window.addEventListener('lj-display',()=>{if(quiet()&&armed)remove()});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 reduced.addEventListener('change',()=>{if(reduced.matches&&armed)remove()});
 sync();
}
