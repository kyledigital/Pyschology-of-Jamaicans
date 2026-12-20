import {actor} from './silk.js';
import {alreadyOwn,canVisit,takeBreak,onOtherVisit,hasBook} from './occasions.js';

// Used by the existing Culture suggestion and the answer/review panels.
export function readingVisit(edge,{after=false,motion=()=>true,returnFocus}={}){
 if(!canVisit('book',edge))return;
 if(!document.querySelector('link[data-reading-style]')){
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='/assets/finds/book-invitation.css';css.dataset.readingStyle='';document.head.append(css)
 }
 const note=document.createElement('aside');
 note.className='anansi-book-invite';
 note.setAttribute('aria-label','A book suggestion from Nansi');
 note.innerHTML=`<div class="naci-reading" aria-hidden="true">
   <div class="naci-peek">${actor}
    <svg viewBox="0 0 164 156" class="naci-glasses"><g transform="translate(82 76) rotate(-9)" stroke-linecap="round" stroke-width="3.5" stroke="#d27619" fill="#b4eeec44">
     <path d="M-32 -2L-24 3M24 3L32 -2M-3 2Q0 -2 3 2" fill="none"/>
     <rect x="-25" y="-7" width="22" height="20" rx="9"/><rect x="3" y="-7" width="22" height="20" rx="9"/>
     <path d="M-21 2L-17 -3M7 2L11 -3" stroke="white" stroke-width="2.5"/></g></svg>
   </div>
   <div class="naci-pages"><i></i><img src="/assets/images/volume-1.jpg" width="46" height="66" alt=""><b></b></div>
  </div>
  <div class="naci-text"><span>Nansi</span><strong aria-live="polite">Boy, wah a book sweet! You nah buy?</strong>
  <div class="naci-actions"><a href="/book.html#buy">Get the book</a><button type="button" data-own>I have it already</button><button type="button" data-later>Not now</button></div></div>`;
 const own=note.querySelector('[data-own]'),later=note.querySelector('[data-later]'),action=note.querySelector('a');
 const quiet=()=>!motion()||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.hasAttribute('data-steady');
 if(!quiet())note.classList.add('naci-animated');
 const previous=document.activeElement;
 let off;
 function close(){
  off?.();note.remove();removeEventListener('pagehide',close);document.removeEventListener('anansi-preference',close);
  removeEventListener('lj-display',calm);removeEventListener('arcademotion',calm)
 }
 function calm(){if(quiet())note.classList.remove('naci-animated')}
 function dismiss(){
  if(!hasBook())takeBreak();
  const back=returnFocus?.()||previous;
  const focused=note.matches(':focus-within');close();
  if(focused&&back?.isConnected)back.focus({preventScroll:true})
 }
 own.onclick=()=>{
  const focused=own===document.activeElement;
  const saved=alreadyOwn();
  note.classList.remove('naci-animated');
  note.querySelector('strong').textContent='Yuh have it already? Big up yuhself!';
  if(!saved)note.querySelector('span').textContent='Storage unavailable · This page only';
  action.textContent='Explore Jamaican culture';action.href='/culture.html';
  own.remove();later.textContent='Close';
  if(focused)action.focus({preventScroll:true})
 };
 later.onclick=dismiss;
 note.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();dismiss()}};
 if(!takeBreak())return;
 off=onOtherVisit(close);
 if(after)edge.after(note);else edge.append(note);
 document.addEventListener('anansi-preference',close);
 addEventListener('pagehide',close,{once:true});addEventListener('lj-display',calm);addEventListener('arcademotion',calm);
 return close
}
export function bookInvitation({motion,ready,root=document.getElementById('answer'),target=()=>root&&!root.hidden?root:null,watchChildren=false,returnFocus=()=>document.getElementById('next')}){
 if(!root||hasBook())return;
 let cancel,timer;
 function sync(){
  clearTimeout(timer);
  const view=target();
  if(!view){if(cancel){observer.disconnect();cancel()}return}
  if(cancel||!ready()||!canVisit('book',view))return;
  // Let the answer settle. A replay or a new question cancels this cue.
  timer=setTimeout(()=>{
   if(view===target()&&ready())cancel=readingVisit(view,{motion,returnFocus})
  },1800)
 }
 const observer=new MutationObserver(sync);
 observer.observe(root,watchChildren?{childList:true,subtree:true}:{attributes:true,attributeFilter:['hidden']});
 addEventListener('pagehide',()=>{observer.disconnect();clearTimeout(timer);cancel?.()},{once:true});
 sync()
}
