// Independent pointer owners let a thumb stay on Boost while the other steers.
window.TaxiInput=({field,keys,driving,begin,command,hint})=>{
 const $=id=>document.getElementById(id);
 const stick=$('stick'),knob=$('knob'),switches=[...document.querySelectorAll('[data-drive]')];
 const contacts=new Map(),holds=new Map();
 let style='tap',pad=null,direction=0,repeat;
 const clamp=x=>Math.max(-1,Math.min(1,x));
 function press(id,key){
  if(!driving())begin();
  if(!driving()||holds.has(id))return;
  holds.set(id,key);
  command(key,true)
 }
 function release(id){
  const key=holds.get(id);
  if(!key)return;
  holds.delete(id);
  if(![...holds.values()].includes(key))command(key,false)
 }
 function pulse(key){
  const id=Symbol();press(id,key);release(id)
 }
 function resetStick(){
  clearTimeout(repeat);pad=null;direction=0;
  stick.classList.remove('moving');
  knob.style.transform='';
  release('joystick')
 }
 function reset(){
  for(const touch of contacts.values())clearTimeout(touch.timer);
  contacts.clear();resetStick();
  for(const id of holds.keys())release(id)
 }
 function setStyle(value,chosen){
  reset();style=value;
  const use=value==='stick';
  for(const b of switches)b.setAttribute('aria-pressed',String(b.dataset.drive===value));
  stick.hidden=!use;
  for(const k of keys)if(['left','right'].includes(k.dataset.key))k.hidden=use;
  $('controls').classList.toggle('using-stick',use);
  if(chosen)try{localStorage.setItem('taxi-steering',value)}catch{}
  hint(use)
 }
 switches.forEach(btn=>{
  btn.onpointerdown=e=>{
   if(e.button===0){e.preventDefault();setStyle(btn.dataset.drive,true)}
  };
  btn.onclick=e=>{if(!e.detail)setStyle(btn.dataset.drive,true)}
 });
 try{if(localStorage.getItem('taxi-steering')==='stick')style='stick'}catch{}
 function observe(el,up){
  el.addEventListener('pointerup',up);
  el.addEventListener('pointercancel',up);
  el.addEventListener('lostpointercapture',up);
  el.addEventListener('contextmenu',e=>e.preventDefault())
 }
 // A browser may only synthesise a click for the first finger. Pause and
 // change view must work while another finger is holding a driving control.
 for(const b of [$('pause'),$('camera')]){
  let owner=null;
  b.addEventListener('pointerdown',e=>{
   if(e.isPrimary||e.pointerType!=='touch'||!driving()||owner!==null)return;
   e.preventDefault();owner=e.pointerId;b.setPointerCapture(owner)
  });
  observe(b,e=>{
   if(e.pointerId!==owner)return;
   owner=null;
   if(e.type==='pointerup'&&driving()&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))b.click()
  })
 }
 for(const b of keys){
  b.onpointerdown=e=>{
   if(e.button!==0)return;
   e.preventDefault();b.setPointerCapture(e.pointerId);
   press(e.pointerId,b.dataset.key)
  };
  observe(b,e=>release(e.pointerId));
  b.onclick=e=>{if(e.detail===0)pulse(b.dataset.key)}
 }
 // Allow the start of a swipe to cross a zone without sending a tap as well.
 field.onpointerdown=e=>{
  if(!driving()||e.button!==0)return;
  e.preventDefault();field.setPointerCapture(e.pointerId);
  const {left,width}=field.getBoundingClientRect(),x=e.clientX-left;
  const key=x<width/3?'left':x>2*width/3?'right':'brake';
  const touch={x:e.clientX,y:e.clientY,key,moved:false,down:false,step:Math.min(90,Math.max(34,width*.12))};
  contacts.set(e.pointerId,touch);
  touch.timer=setTimeout(()=>{
   touch.down=true;press(e.pointerId,key)
  },100)
 };
 field.onpointermove=e=>{
  const touch=contacts.get(e.pointerId);
  if(!touch||!driving())return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  if(Math.abs(dx)>9||Math.abs(dy)>14){clearTimeout(touch.timer);touch.moved=true}
  if(Math.abs(dx)<touch.step||Math.abs(dx)<Math.abs(dy))return;
  const key=dx<0?'left':'right';
  if(!touch.down||key!==touch.key){
   release(e.pointerId);pulse(key)
  }else release(e.pointerId);
  touch.down=false;touch.x=e.clientX;touch.y=e.clientY
 };
 observe(field,e=>{
  const touch=contacts.get(e.pointerId);if(!touch)return;
  clearTimeout(touch.timer);contacts.delete(e.pointerId);
  if(e.type==='pointerup'&&!touch.down&&!touch.moved&&driving())pulse(touch.key);
  release(e.pointerId)
 });
 function steer(dir){
  if(dir===direction)return;
  clearTimeout(repeat);release('joystick');direction=dir;
  if(!dir)return;
  const key=dir<0?'left':'right';
  press('joystick',key);
  repeat=setTimeout(function again(){
   if(pad===null||!driving()||direction!==dir)return;
   release('joystick');press('joystick',key);repeat=setTimeout(again,340)
  },430)
 }
 function move(e){
  if(pad!==e.pointerId)return;
  const rect=stick.getBoundingClientRect();
  const distance=Math.min(rect.width*.32,68);
  const x=clamp((e.clientX-rect.left-rect.width/2)/distance);
  const y=clamp((e.clientY-rect.top-rect.height/2)/24);
  knob.style.transform='translate('+Math.round(x*distance)+'px,'+Math.round(y*6)+'px)';
  steer(Math.abs(x)>.32?Math.sign(x):Math.abs(x)<.17?0:direction)
 }
 stick.onpointerdown=e=>{
  if(pad!==null||e.button!==0||stick.hidden)return;
  e.preventDefault();
  if(!driving())begin();
  if(!driving())return;
  pad=e.pointerId;stick.setPointerCapture(pad);stick.classList.add('moving');move(e)
 };
 stick.onpointermove=move;
 observe(stick,e=>{if(e.pointerId===pad)resetStick()});
 stick.onclick=e=>{if(!e.detail&&e.target.dataset.pad)pulse(e.target.dataset.pad)};
 window.addEventListener('resize',reset);
 window.addEventListener('pagehide',reset);
 field.addEventListener('dragstart',e=>e.preventDefault());
 return {reset,press,release,init:()=>setStyle(style,false),stick:()=>style==='stick'}
};
