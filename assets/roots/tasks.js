// Self-contained paper puzzles. No clock, microphone or network.
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
let audio;
function tone(n){
 try{
  audio??=new AudioContext();audio.resume().catch(()=>{});
  const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime([262,330,392,523][n],t);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.105,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.35);
  osc.connect(g);g.connect(audio.destination);osc.start(t);osc.stop(t+.36);
 }catch{}
}
export function challenge(s,quiet,finish){
 const [kind,items]=s.slice(5,7), area=document.getElementById('puzzle'),msg=document.getElementById('feedback');
 const make=(tag,cl,text,parent=area)=>{const e=document.createElement(tag);e.className=cl;e.textContent=text;parent.append(e);return e};
 const btn=(text,action,parent=area,cl='')=>{const b=make('button',cl,text,parent);b.type='button';b.onclick=()=>action(b);return b};
 const group=()=>make('div','answers','');
 const state=()=>{const out=make('div','proof','');out.setAttribute('aria-live','polite');return out};
 const warn=t=>{msg.textContent=t;if(!t)window.YardReply?.clear();else if(!/^(Pick two|Take one)/.test(t))window.YardReply?.show(msg,false,'roots',{still:quiet})};
 const miss=(b,text)=>{b.classList.add('miss');warn(text);setTimeout(()=>b.classList.remove('miss'),700)};
 const commit=fn=>btn('Check',fn,area,'check');
 if(kind==='tally'||kind==='divide'){
  const divide=kind==='divide',out=state(),row=make('div','count','');
  let value=divide?6:items[0];
  function adjust(delta){
   const limit=divide?12:9;value=Math.min(limit,Math.max(0,value+delta));
   out.innerHTML='<span class="counters" aria-hidden="true">'+Array.from({length:divide?12:9},(_,i)=>'<i class="'+(i<value?'on':divide?'other':'')+'"></i>').join('')+'</span>'+(divide?'First '+value+' · Second '+(12-value):'Total · '+value);
   warn('');
  }
  btn('−',()=>adjust(-1),row).setAttribute('aria-label','Subtract one');
  btn('+',()=>adjust(1),row).setAttribute('aria-label','Add one');adjust(0);
  commit(()=>{if(value===items[1])finish();else warn(divide?'Each basket earned two. How much for two baskets?':value>items[1]?'That’s too many. Count again.':'A little short. Count again.')});return
 }
 if(kind==='sort'){
   const out=state(),row=group(),deck=shuffle(items);let i=0;
   function draw(){out.textContent='Slip '+(i+1)+' of 5 · '+deck[i]}draw();
   for(const v of ['Remain','Leave'])btn(v,b=>{
     if(v!==deck[i])return miss(b,'That slip belongs in the other pile.');
     i++;warn('');if(i===deck.length){out.textContent='Five slips sorted';finish()}else draw()
   },row);return
 }
 if(kind==='echo'){
   const names=['Low','Middle','High'];
   make('p','notes',items.map(n=>names[n]).join('  ·  '));
   const out=state(),row=group();let pos=0,sample=0;
   function draw(){out.textContent=items.map((n,i)=>i<pos?['◒','◐','●'][n]:'○').join('   ');out.setAttribute('aria-label',pos+' of '+items.length+' beats')}
   draw();
   const pads=names.map((name,i)=>btn(name,b=>{
     sample++;tone(i);
     if(i!==items[pos]){pos=0;draw();return miss(b,'Try again from the first beat.')}
     warn('');pos++;draw();if(pos===items.length)finish();
   },row,'pad'));
   btn('Hear the pattern',async()=>{
     const token=++sample;pos=0;draw();warn('');
     for(const n of items){
       if(token!==sample||!area.isConnected||area.inert)return;
       tone(n);if(!quiet)pads[n].classList.add('beat');
       await new Promise(resolve=>setTimeout(resolve,320));pads[n].classList.remove('beat');
       await new Promise(resolve=>setTimeout(resolve,160))
     }
   },area,'inline');return
 }
 if(kind==='order'||kind==='type'){
   const type=kind==='type',out=state(),row=group(),placed=[];
   if(type)row.classList.add('type');
   function show(){
     const picked=placed.map(b=>b.textContent);
     if(type){out.textContent='Proof · '+[...picked].reverse().join('').padStart(items.length,'_');out.classList.add('typeset')}
     else out.textContent=picked.length?picked.join(' '):'Choose the first piece';
   }
   function undo(){if(placed.length)placed.pop().disabled=false;warn('');show()}
   show();
   let mix=shuffle(items);if(mix.join()===items.join())mix.reverse();
   mix.forEach(v=>btn(v,b=>{placed.push(b);b.disabled=true;warn('');show();if(placed.length===items.length){
     if(placed.every((a,i)=>a.textContent===items[i]))finish();
     else{warn(type?'Check your proof. Place E first, then work backwards.':'The order is off. Undo a piece or clear the line.');undoBtn.focus()}
   }else{const first=row.querySelector('button:enabled');if(first)first.focus({preventScroll:true})}},row));
   const undoBtn=btn('Undo',undo,area,'inline');btn('Clear',()=>{while(placed.length)undo()},area,'inline');return
 }
 const choose=kind!=='choice',picked=new Set(),row=group();
 const letter=kind==='letter'?state():null;
 shuffle(items).forEach(v=>{
   const b=btn(v,b=>{
     if(!choose){if(items[0]===v){b.classList.add('marked');finish()}else miss(b,'Listen to the request again. Try the other option.');return}
     if(picked.has(v))picked.delete(v);else if(picked.size<2)picked.add(v);else return warn('Take one off before adding another.');
     b.setAttribute('aria-pressed',String(picked.has(v)));warn('');
     if(letter)letter.textContent=picked.size?'Dear Editor, we ask the wharf to '+[...picked].map(s=>s.toLowerCase()).join(' and ')+'.':'Choose two requests.';
   },row);if(choose)b.setAttribute('aria-pressed','false')
 });
 if(choose)btn(letter?'Send in story':'Carry both',()=>{
   if(picked.size!==2)warn('Pick two first.');
   else if(items.slice(0,2).every(v=>picked.has(v)))finish();else warn('Check what you heard. Tap a choice to change it.');
 },area,'check')
}
