import {drivers,paints,encodeLook,decodeLook,readLook,showLook} from './styles.mjs';
const $=id=>document.getElementById(id);
const padded=n=>String(n).padStart(2,'0');
export function garage(screen,quiet){
 let saved=readLook(),draft=decodeLook(saved),back,open=false,drag=null;
 let angle=2.28,target=angle;
 const code=()=>encodeLook(draft.driver,draft.paint,draft.number);
 const number=$('race-number'),panel=$('garage');
 const buttons=[];
 function sync(){
  const [first,nick,,parish,line]=drivers[draft.driver];
  $('call-sign').textContent=first+' “'+nick+'”';
  $('clubbio').textContent=parish+' · '+line;
  $('paint-name').textContent=paints[draft.paint][0];
  for(const [b,type,i] of buttons)b.setAttribute('aria-pressed',String(draft[type]===i));
  number.value=padded(draft.number);
  $('cart-number').textContent='#'+padded(draft.number);
 }
 function display(){
  for(const b of [$('customise'),$('room-kit')]){
   b.hidden=false;
   b.lastElementChild.textContent=showLook(saved)
  }
 }
 function edit(from){
  back=from;draft=decodeLook(saved);sync();
  target=angle=2.28;open=true;screen('garage');
  panel.hidden=false;panel.scrollTop=0;
  $('call-sign').focus({preventScroll:true})
 }
 function end(save){
  if(!open)return;
  if(save){
   saved=code();
   try{localStorage.setItem('lj-handcart-look',String(saved))}catch{}
   display()
  }
  drag=null;open=false;panel.hidden=true;
  screen(back==='room-kit'?'room':'start');$(back).focus({preventScroll:true})
 }
 function options(type,items,id){
  items.forEach(([name,a,b],i)=>{
   const btn=document.createElement('button');
   btn.type='button';btn.dataset[type]=i;
   const paint=type==='paint';
   btn.setAttribute('aria-label',paint?name:name+' “'+a+'”');
   const chip=document.createElement('i');
   chip.setAttribute('aria-hidden','true');
   chip.style.setProperty('--base',paint?a:b);
   chip.style.setProperty('--stripe',b);
   btn.append(chip,document.createTextNode(name));
   btn.onclick=()=>{
    draft[type]=i;
    target=paint?.64:2.55;
    sync()
   };
   $(id).append(btn);buttons.push([btn,type,i])
  })
 }
 options('driver',drivers,'driver-choices');options('paint',paints,'paint-choices');
 for(const b of ['customise','room-kit'])$(b).onclick=()=>edit(b);
 $('save-kit').onclick=()=>end(true);
 $('discard-kit').onclick=()=>end(false);
 function turnNumber(delta){draft.number=(draft.number+100+delta)%100;target=.38;sync()}
 $('minus-number').onclick=()=>turnNumber(-1);
 $('plus-number').onclick=()=>turnNumber(1);
 number.onfocus=()=>number.select();
 number.oninput=()=>{
  number.value=number.value.replace(/\D/g,'').slice(0,2);
  draft.number=Number(number.value);$('cart-number').textContent='#'+padded(draft.number);target=.38
 };
 number.onblur=()=>number.value=padded(draft.number);
 number.onkeydown=e=>{if(e.key==='Enter')number.blur()};
 $('spin-cart').onclick=()=>{target+=Math.PI*.5};
 addEventListener('keydown',e=>{
  if(open&&e.code==='Escape'){e.preventDefault();end(false)}
 });
 const field=$('drive');
 field.addEventListener('pointerdown',e=>{
  if(!open||drag!==null)return;
  field.setPointerCapture(e.pointerId);drag={x:e.clientX,id:e.pointerId}
 });
 field.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  target=angle=angle+(e.clientX-drag.x)*.014;drag.x=e.clientX;
 });
 field.addEventListener('lostpointercapture',()=>drag=null);
 display();
 return {
  get look(){return saved},
  preview(dt){
   angle=quiet?target:angle+(target-angle)*(1-Math.exp(-10*dt));
   return {angle,look:code()}
  }
 }
}
